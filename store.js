// A workspace has a random data key. Each authorized account wraps that same key
// with its own password-derived key. Only ciphertext is written to IndexedDB.
const utf8 = new TextEncoder(),
  decode = new TextDecoder();
const iterations = 600000;
export const random = (length) =>
  crypto.getRandomValues(new Uint8Array(length));
export function b64(bytes) {
  const array = new Uint8Array(bytes);
  let s = "";
  for (let i = 0; i < array.length; i += 32768)
    s += String.fromCharCode(...array.subarray(i, i + 32768));
  return btoa(s);
}
export const bytes = (value) =>
  Uint8Array.from(atob(value), (x) => x.charCodeAt(0));
export const dataKey = (raw) =>
  crypto.subtle.importKey("raw", raw, "AES-GCM", true, ["encrypt", "decrypt"]);
async function passwordKey(password, salt) {
  const base = await crypto.subtle.importKey(
    "raw",
    utf8.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function seal(key, value) {
  const iv = random(12);
  return {
    iv: b64(iv),
    cipher: b64(
      await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        utf8.encode(JSON.stringify(value)),
      ),
    ),
  };
}
export async function openSeal(key, packet) {
  return JSON.parse(
    decode.decode(
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: bytes(packet.iv) },
        key,
        bytes(packet.cipher),
      ),
    ),
  );
}
export async function protect(password, value) {
  const salt = random(16);
  return {
    format: "eGrama-1",
    salt: b64(salt),
    ...(await seal(await passwordKey(password, salt), value)),
  };
}
export async function unprotect(password, packet) {
  if (packet.format !== "eGrama-1")
    throw Error("Invalid file|වලංගු ගොනුවක් තෝරන්න");
  return openSeal(await passwordKey(password, bytes(packet.salt)), packet);
}
export const defaults = () => ({
  profile: {},
  stats: {},
  people: [],
  requests: [],
  tasks: [],
  contacts: [],
  docs: [],
  institutions: [],
  registry: [],
  history: [],
  prefs: {
    theme: "light",
    size: "medium",
    density: "standard",
    timeout: "15",
    frequency: "manual",
    backupFrequency: "manual",
    reminder: "09:00",
    vibrate: true,
    alerts: true,
  },
});
export const fresh = defaults;
const dbPromise = new Promise((resolve, reject) => {
  const request = indexedDB.open("eGrama-workspace-v1", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("vault");
  request.onerror = () => reject(request.error);
  request.onsuccess = () => resolve(request.result);
});
export let envelope,
  key,
  user,
  state = defaults();
export async function inspect() {
  const db = await dbPromise;
  return new Promise((ok, no) => {
    const req = db.transaction("vault").objectStore("vault").get("current");
    req.onsuccess = () => ok(req.result);
    req.onerror = () => no(req.error);
  });
}
export async function readPDF(record) {
  if (record.file) return record.file;
  if (!key || !record.asset)
    throw Error("PDF file unavailable|PDF ගොනුව ලබාගත නොහැක");
  const db = await dbPromise;
  const packet = await new Promise((ok, no) => {
    const req = db
      .transaction("vault")
      .objectStore("vault")
      .get("pdf:" + record.asset);
    req.onsuccess = () => ok(req.result);
    req.onerror = () => no(req.error);
  });
  if (!packet) throw Error("Stored PDF is missing|සුරැකි PDF ගොනුව හමු නොවීය");
  return openSeal(key, packet);
}
async function write(next, expected, added = [], removed = []) {
  const db = await dbPromise;
  await new Promise((resolve, reject) => {
    const tx = db.transaction("vault", "readwrite"),
      store = tx.objectStore("vault");
    const req = store.get("current");
    let conflict = false;
    req.onsuccess = () => {
      if ((req.result?.revision || 0) !== expected) {
        conflict = true;
        tx.abort();
      } else {
        for (const [id, value] of added) store.put(value, "pdf:" + id);
        for (const id of removed) store.delete("pdf:" + id);
        store.put(next, "current");
      }
    };
    tx.oncomplete = resolve;
    tx.onabort = () =>
      reject(
        conflict
          ? Error(
              "Another session changed this workspace. Lock and reopen it.|වෙනත් සැසියක දත්ත වෙනස් වී ඇත. අගුළු දමා නැවත විවෘත කරන්න.",
            )
          : tx.error,
      );
    tx.onerror = () => reject(tx.error);
  });
}
export async function setup(name, password, profile) {
  const raw = random(32),
    newKey = await dataKey(raw),
    initial = defaults();
  initial.profile = profile;
  const account = {
    id: crypto.randomUUID(),
    name,
    role: "admin",
    wrap: await protect(password, b64(raw)),
  };
  const next = {
    revision: 1,
    accounts: [account],
    packet: await seal(newKey, initial),
  };
  await write(next, 0);
  envelope = next;
  state = initial;
  key = newKey;
  user = account;
}
export async function unlock(name, password, method = "wrap") {
  const next = await inspect(),
    account = next?.accounts.find((a) => a.name === name);
  if (!account?.[method]) throw Error("Invalid login|පිවිසුම් තොරතුරු වැරදියි");
  const raw = await unprotect(password, account[method]);
  await unlockRaw(next, account, raw);
}
export async function unlockRaw(next, account, raw) {
  const newKey = await dataKey(bytes(raw)),
    value = await openSeal(newKey, next.packet);
  envelope = next;
  user = account;
  key = newKey;
  // Earlier encrypted workspaces predate the service register.
  value.requests ??= [];
  state = value;
}
export function lock() {
  key = null;
  user = null;
  envelope = null;
  state = defaults();
}
// Long-running reads and form actions must finish in the session that started them.
export function guardSession() {
  const initialKey = key;
  return () => {
    if (!initialKey || key !== initialKey)
      throw Error("Workspace locked|වැඩබිම අගුළු දමා ඇත");
  };
}
let queue = Promise.resolve();
export function change(edit, accountsEdit) {
  const checkSession = guardSession();
  const run = async () => {
    checkSession();
    const old = envelope,
      active = user,
      oldKey = key,
      value = structuredClone(state),
      accounts = structuredClone(old.accounts);
    await edit(value);
    if (accountsEdit) await accountsEdit(accounts);
    const added = [];
    for (const doc of value.docs) {
      if (doc.file) {
        doc.asset = crypto.randomUUID();
        doc.byteLength = Math.floor(
          (doc.file.length - doc.file.indexOf(",") - 1) * 0.75,
        );
        added.push([doc.asset, await seal(oldKey, doc.file)]);
        delete doc.file;
      }
    }
    const used = new Set(value.docs.map((d) => d.asset));
    const removed = state.docs
      .map((d) => d.asset)
      .filter((id) => id && !used.has(id));
    const next = {
      revision: old.revision + 1,
      accounts,
      packet: await seal(oldKey, value),
    };
    if (key !== oldKey) throw Error("Workspace locked|වැඩබිම අගුළු දමා ඇත");
    await write(next, old.revision, added, removed);
    if (key === oldKey) {
      state = value;
      envelope = next;
      user = accounts.find((a) => a.id === active.id);
    }
  };
  const result = queue.then(run);
  queue = result.catch(() => {});
  return result;
}
export const rawKey = async () =>
  b64(await crypto.subtle.exportKey("raw", key));
// A tab may retain an unlock capability across reloads if the user opts in.
// An inactivity expiry and the explicit Lock action both invalidate the token.
const sessionName = "eGrama-tab-session";
function tabSession() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionName));
    if (
      saved &&
      typeof saved.token === "string" &&
      Number.isFinite(saved.until)
    )
      return saved;
  } catch {
    /* A partial or outdated tab entry cannot resume a session. */
  }
  sessionStorage.removeItem(sessionName);
  return null;
}
let sessionGeneration = 0;
export async function rememberSession() {
  const activeKey = key,
    account = user,
    generation = ++sessionGeneration;
  if (!key || !state.prefs.remember) {
    await forgetSession();
    return;
  }
  const sessionKey = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"],
  );
  const encrypted = await seal(
    sessionKey,
    b64(await crypto.subtle.exportKey("raw", activeKey)),
  );
  const db = await dbPromise,
    token = crypto.randomUUID(),
    accountId = account.id;
  const nonextractable = await crypto.subtle.importKey(
    "raw",
    await crypto.subtle.exportKey("raw", sessionKey),
    "AES-GCM",
    false,
    ["decrypt"],
  );
  if (key !== activeKey || generation !== sessionGeneration) return;
  const tx = db.transaction("vault", "readwrite"),
    store = tx.objectStore("vault");
  store.put(
    { key: nonextractable, accountId, version: account.sessionVersion || 0 },
    "session:" + token,
  );
  const old = sessionStorage.getItem(sessionName);
  if (old) {
    try {
      store.delete("session:" + JSON.parse(old).token);
    } catch {}
  }
  await new Promise((ok, no) => {
    tx.oncomplete = ok;
    tx.onabort = () => no(tx.error);
  });
  if (key !== activeKey || generation !== sessionGeneration) {
    db.transaction("vault", "readwrite")
      .objectStore("vault")
      .delete("session:" + token);
    return;
  }
  sessionStorage.setItem(
    sessionName,
    JSON.stringify({
      token,
      encrypted,
      until:
        Date.now() +
        (state.prefs.autoLock === false
          ? 86400000
          : Number(state.prefs.timeout) * 60000),
    }),
  );
}
export function touchSession() {
  if (!user) return;
  const s = tabSession();
  if (s) {
    s.until =
      Date.now() +
      (state.prefs.autoLock === false
        ? 86400000
        : Number(state.prefs.timeout) * 60000);
    sessionStorage.setItem(sessionName, JSON.stringify(s));
  }
}
export async function forgetSession() {
  ++sessionGeneration;
  const stored = tabSession();
  sessionStorage.removeItem(sessionName);
  if (stored) {
    const db = await dbPromise;
    db.transaction("vault", "readwrite")
      .objectStore("vault")
      .delete("session:" + stored.token);
  }
}
export async function resumeSession() {
  const s = tabSession();
  if (!s) return;
  try {
    if (s.until <= Date.now()) return await forgetSession();
    const db = await dbPromise,
      entry = await new Promise((ok, no) => {
        const r = db
          .transaction("vault")
          .objectStore("vault")
          .get("session:" + s.token);
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error);
      });
    const env = await inspect(),
      account = env.accounts.find((a) => a.id === entry?.accountId);
    if (!account || entry.version !== (account.sessionVersion || 0))
      return await forgetSession();
    await unlockRaw(env, account, await openSeal(entry.key, s.encrypted));
    if (!state.prefs.remember) {
      await forgetSession();
      lock();
    }
  } catch {
    await forgetSession();
  }
}
