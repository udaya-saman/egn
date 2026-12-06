import { parseRows } from "./registry.js";
export { parseRows };
import { state, change } from "./store.js";
let generation = 0;
let token = "",
  expires = 0,
  script;
export const connected = () => !!token && Date.now() < expires;
export function disconnect() {
  generation++;
  const previous = token;
  token = "";
  expires = 0;
  if (previous && window.google)
    google.accounts.oauth2.revoke(previous, () => {});
}
export async function connect() {
  const loginGeneration = generation,
    client_id = state.prefs.clientId;
  if (!client_id)
    throw Error(
      "Enter a Google OAuth web client ID in Settings first.|මුලින් සැකසුම් තුළ Google OAuth වෙබ් සේවාලාභී ID ඇතුළත් කරන්න.",
    );
  if (!navigator.onLine)
    throw Error("Internet connection required|අන්තර්ජාල සබඳතාවක් අවශ්‍යයි");
  if (!window.google?.accounts?.oauth2) {
    script ??= new Promise((yes, no) => {
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.onload = yes;
      s.onerror = () => {
        script = null;
        no(Error("Google sign-in unavailable|Google පිවිසුම ලබාගත නොහැක"));
      };
      document.head.append(s);
    });
    await script;
  }
  return new Promise((ok, no) =>
    google.accounts.oauth2
      .initTokenClient({
        client_id,
        scope:
          "https://www.googleapis.com/auth/spreadsheets.readonly https://www.googleapis.com/auth/drive.appdata",
        callback: (r) => {
          if (loginGeneration !== generation) {
            no(Error("Session expired|සැසිය අවසන් වී ඇත"));
            return;
          }
          if (r.error) {
            no(Error(r.error));
            return;
          }
          token = r.access_token;
          expires = Date.now() + (Number(r.expires_in) - 60) * 1000;
          ok();
        },
        error_callback: (e) => no(Error(e.type)),
      })
      .requestAccessToken(),
  );
}
async function api(path, init = {}) {
  if (!connected())
    throw Error(
      "Sign in to Google to continue.|ඉදිරියට යාමට Google වෙත පිවිසෙන්න.",
    );
  const r = await fetch(path, {
    ...init,
    headers: { Authorization: "Bearer " + token, ...init.headers },
  });
  if (!r.ok) {
    if (r.status === 401) {
      token = "";
      expires = 0;
    }
    throw Error(
      "Google service returned HTTP " +
        r.status +
        "|Google සේවාවේ දෝෂ අංකය " +
        r.status,
    );
  }
  return r.json();
}
export async function fetchRegistry() {
  const { sheetId, range } = state.prefs;
  if (!/^[\w-]+$/.test(sheetId || ""))
    throw Error(
      "Set the private spreadsheet ID in Settings|සැකසුම් තුළ පෞද්ගලික පත්‍ර ID එක ඇතුළත් කරන්න",
    );
  const r = await api(
    "https://sheets.googleapis.com/v4/spreadsheets/" +
      sheetId +
      "/values/" +
      encodeURIComponent(range || "Electors!A:Z"),
  );
  return parseRows(r.values, state.profile.number, state.profile.pcode);
}
export async function driveSave(packet) {
  const name = "eGrama-" + new Date().toISOString() + ".json";
  const boundary = "eGrama_" + crypto.randomUUID();
  const metadata = JSON.stringify({ name, parents: ["appDataFolder"] });
  const body = new Blob([
    "--" +
      boundary +
      "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n",
    metadata,
    "\r\n--" + boundary + "\r\nContent-Type: application/json\r\n\r\n",
    JSON.stringify(packet),
    "\r\n--" + boundary + "--\r\n",
  ]);
  return api(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name",
    {
      method: "POST",
      headers: { "Content-Type": "multipart/related; boundary=" + boundary },
      body,
    },
  );
}
export async function driveList() {
  let next = "",
    files = [];
  do {
    const r = await api(
      "https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=trashed%3Dfalse&fields=nextPageToken,files(id,name,createdTime)&orderBy=createdTime%20desc&pageSize=100&pageToken=" +
        encodeURIComponent(next),
    );
    files.push(...r.files);
    next = r.nextPageToken;
  } while (next);
  return files.filter((f) => f.name.startsWith("eGrama-"));
}
export const driveRead = (id) =>
  api(
    "https://www.googleapis.com/drive/v3/files/" +
      encodeURIComponent(id) +
      "?alt=media",
  );
export function scheduled(last, freq) {
  const days = { daily: 1, weekly: 7, monthly: 30 }[freq];
  return (
    days && (!last || Date.now() - new Date(last).getTime() >= days * 86400000)
  );
}
export function saveRows(rows, source = "Google Sheets") {
  return change((s) => {
    s.registry = rows;
    s.prefs.registrySource = source;
    s.prefs.lastSync = new Date().toISOString();
  });
}
