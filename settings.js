import * as db from "./store.js";
import { collections, storageName, labels, statGroups } from "./schema.js";
import {
  lang,
  t,
  title,
  esc,
  icon,
  btn,
  field,
  modal,
  show,
  close,
  toast,
  download,
  dateText,
  localDay,
  readFields,
} from "./ui.js";
import * as google from "./google.js";
import { parseCSV } from "./registry.js";
import { validRequest } from "./requests.js";
import { exportReport } from "./reports.js";
const choices = {
  theme: ["light|දීප්තිමත්", "dark|අඳුරු", "contrast|ඉහළ වෙනස"],
  size: ["small|කුඩා", "medium|මධ්‍යම", "large|විශාල", "extra large|ඉතා විශාල"],
  density: ["compact|සංක්ෂිප්ත", "standard|සම්මත", "detailed|විස්තරාත්මක"],
  freq: ["manual|අතින්", "daily|දිනපතා", "weekly|සතිපතා", "monthly|මාසිකව"],
};
const ctl = (k, l, i, desc) =>
  `<button class="setting-row" data-action="${esc(k)}"><span class="tile sage">${icon(i, 20)}</span><span><b>${title(l)}</b><small>${title(desc)}</small></span>${icon("chevron-right", 16)}</button>`;
const heading = (l) => `<div class="page-heading"><h1>${title(l)}</h1></div>`;
const box = (l, body) =>
  `<section class="panel setbox"><h3>${title(l)}</h3>${body}</section>`;
const link = (u, l) =>
  `<a href="${u}" target="_blank" rel="noopener" class="text-link">${title(l)} ${icon("external-link", 14)}</a>`;
const repo = "https://github.com/udaya-saman/egn";
export function settingsPage() {
  return (
    heading("Settings|සැකසුම්") +
    `<div class="settings-grid">${box(
      "Workspace|වැඩබිම",
      ctl(
        "profile",
        labels.profile,
        "user-round",
        "Officer and division details|නිලධාරියා සහ වසමේ විස්තර",
      ) +
        ctl("lang", "Language|භාෂාව", "globe", "English / සිංහල") +
        ctl(
          "appearance",
          "Appearance|පෙනුම",
          "layers-3",
          "Theme, text size and list density|තේමාව, අකුරු ප්‍රමාණය සහ ලැයිස්තු පෙනුම",
        ) +
        ctl(
          "reminders",
          "Notifications|දැනුම්දීම්",
          "bell",
          "Fieldwork and important dates|රාජකාරි සහ වැදගත් දිනයන්",
        ),
    )}
 ${box("Data management|දත්ත කළමනාකරණය", ctl("editmenu", "Edit division data|වසම් දත්ත සංස්කරණය", "pencil", "Profile, human, land and social statistics|පැතිකඩ, ජනගහන, ඉඩම් හා සමාජ දත්ත") + ctl("google-config", "Google services|Google සේවා", "refresh-cw", "Private Sheets and Drive connection|පෞද්ගලික Sheets සහ Drive සම්බන්ධතාව") + ctl("backupmenu", "Backup & restore|උපස්ථ හා ප්‍රතිසාධනය", "cloud-upload", "Encrypted local and Drive copies|සංකේතනය කළ දේශීය සහ Drive පිටපත්") + ctl("export", "Export report|වාර්තා අපනයනය", "download", "PDF, CSV and Excel|PDF, CSV සහ Excel"))}
 ${box("Device|උපාංගය", ctl("security", "Security & accounts|ආරක්ෂාව හා ගිණුම්", "shield-check", "App lock, PIN and session settings|අගුළුව, PIN සහ සැසි සැකසුම්") + ctl("storage", "Storage|ගබඩාව", "hard-drive", "Offline files and device usage|නොබැඳි ගොනු සහ උපාංග භාවිතය") + ctl("install", "Install eGrama|eGrama ස්ථාපනය", "download", "Add to your home screen|මුල් තිරයට එක් කරන්න"))}</div>`
  );
}
export function helpPage() {
  return (
    heading("Help & about|උදවු සහ විස්තර") +
    `<div class="settings-grid">${box("eGrama 1.2|eGrama 1.2", `<img width="56" height="56" class="app-icon" src="./assets/icon-192.png" alt=""><p>${title("An offline field workspace for Sri Lankan Grama Niladharis. Maintained at udaya-saman/egn.|ශ්‍රී ලංකාවේ ග්‍රාම නිලධාරීන් සඳහා නොබැඳි වැඩබිමකි. ව්‍යාපෘතිය udaya-saman/egn හි පවත්වාගෙන යයි.")}</p>${link(repo, "Project & maintainer|ව්‍යාපෘතිය සහ නඩත්තුකරු")} · ${link(repo + "/issues", "Feedback|අදහස් සහ යෝජනා")}<div class="actions">${btn("connect", "Google sign-in|Google වෙත පිවිසෙන්න", "globe")}${btn("drivebackup", "Drive backup|Drive උපස්ථය", "cloud-upload")}</div>`)}
 ${box("Duty guide|රාජකාරි මාර්ගෝපදේශය", btn("dutyguide", "Browse duties and official guidance|රාජකාරි හා නිල උපදෙස් බලන්න", "book-open"))}
 ${box("User guide|භාවිත මාර්ගෝපදේශය", `<ol><li>${title("Set up your division and create a local administrator password.|වසම සකසා දේශීය පරිපාලක මුරපදයක් සාදන්න.")}</li><li>${title("Open a module to enter local records, find people, attach PDFs or plan field visits.|දත්ත ඇතුළත් කිරීමට, පදිංචිකරුවන් සෙවීමට, PDF එක් කිරීමට හෝ චාරිකා සැලසුම් කිරීමට අදාළ අංශය විවෘත කරන්න.")}</li><li>${title("Use Settings to make encrypted backups and export reports.|සංකේතනය කළ උපස්ථ සහ වාර්තා සඳහා සැකසුම් භාවිත කරන්න.")}</li></ol>${btn("install", "Install eGrama|eGrama ස්ථාපනය", "download")}`)}
 ${box("Privacy & terms of use|පෞද්ගලිකත්වය හා භාවිත නියම", `<p>${title("Use records only within your official authority. Device records are encrypted. Clearing browser data removes your workspace. Keep an encrypted backup and its password separately.|ඔබට බලය ඇති නිල කටයුතු සඳහා පමණක් වාර්තා භාවිත කරන්න. උපාංගයේ වාර්තා සංකේතනය කර ඇත. බ්‍රවුසර දත්ත මැකීමෙන් වැඩබිම ඉවත් වේ. උපස්ථය සහ එහි මුරපදය වෙන වෙනම තබා ගන්න.")}</p><p>${title("Signing in to Google enables private Sheet reads and encrypted Drive backups. Exported reports contain readable personal data.|Google පිවිසුමෙන් පෞද්ගලික පත්‍ර කියවීම හා Drive උපස්ථ ලබා ගත හැක. අපනයනය කළ වාර්තාවල කියවිය හැකි පෞද්ගලික තොරතුරු අඩංගු වේ.")}</p>`)}
 ${box("Frequently asked questions|නිතර අසන ප්‍රශ්න", `<details><summary>${title("When do reminders run?|මතක් කිරීම් ක්‍රියාත්මක වන්නේ කවදාද?")}</summary><p>${title("Keep eGrama open and unlocked. A mobile browser can suspend background work. Missed reminders appear when you return.|eGrama විවෘතව තබන්න. ජංගම බ්‍රවුසරය පසුබිම් කටයුතු නවතා දැමිය හැක. අතපසු වූ මතක් කිරීම් නැවත පිවිසීමේදී පෙන්වයි.")}</p></details><details><summary>${title("Where do electoral records come from?|ඡන්ද හිමි දත්ත ලැබෙන්නේ කොහෙන්ද?")}</summary><p>${title("The division’s authorized private Sheet. Configure its ID, range and Google OAuth web client in Settings.|වසමට බලයලත් පෞද්ගලික Google පත්‍රයෙනි. සැකසුම් තුළ ID, පරාසය සහ OAuth වෙබ් සේවාලාභියා ඇතුළත් කරන්න.")}</p></details>`)}
 ${box("Sources & licenses|මූලාශ්‍ර හා බලපත්‍ර", `<p>Survey Department of Sri Lanka · OCHA / HDX, COD-AB v03. ${title("Directory adapted from the 2022 administrative boundaries.|නාමාවලිය 2022 පරිපාලන සීමා ඇසුරින් සකසා ඇත.")}</p>${link("https://data.humdata.org/dataset/cod-ab-lka", "Division directory")} · ${link("https://creativecommons.org/licenses/by/3.0/igo/", "CC BY 3.0 IGO")}<p>${link("./assets/Lucide-LICENSE.txt", "Lucide")} · ${link("./assets/NotoSansSinhala-LICENSE.txt", "Noto Sans Sinhala")} · ${link("./assets/AbhayaLibre-LICENSE.txt", "Abhaya Libre")} · ${link("./assets/DMSans-LICENSE.txt", "DM Sans")}</p>`)}</div>`
  );
}
const admin = () => {
  if (db.user?.role !== "admin")
    throw Error("Administrator access required|පරිපාලක ප්‍රවේශය අවශ්‍යයි");
};
const tick = (name, l, on) =>
  `<label class="check"><input type="checkbox" name="${name}" ${on ? "checked" : ""}> ${title(l)}</label>`;
const pwField = (name, l) =>
  field(name, l, "", "password", 'required minlength="10" autocomplete="off"');
const selectedFields = () =>
  `<fieldset><legend>${title("Include sections|ඇතුළත් අංශ")}</legend>${collections.map((k) => tick(k, labels[k], true)).join("")}</fieldset>`;
const slice = (keys) =>
  Object.fromEntries(keys.map((k) => [k, db.state[storageName(k)]]));
const getKeys = (f) => collections.filter((k) => f.has(k));
async function packetData(keys) {
  const data = slice(keys);
  if (data.documents)
    data.documents = await Promise.all(
      data.documents.map(async (r) => {
        const { asset, ...doc } = r;
        return { ...doc, file: await db.readPDF(r) };
      }),
    );
  return {
    version: 1,
    pcode: db.state.profile.pcode || "",
    division: db.state.profile.number,
    divisionName: db.state.profile.division,
    created: new Date().toISOString(),
    data,
  };
}
async function recordHistory(method) {
  await db.change((s) => {
    s.history.unshift({ date: new Date().toISOString(), method });
    s.history = s.history.slice(0, 50);
  });
}
function backup(isDrive) {
  admin();
  const checkSession = db.guardSession();
  if (isDrive && !google.connected())
    throw Error(
      "Sign in to Google before backing up to Drive.|data backup කිරීම සඳහා ඔබගේ Google Drive එකට ප්‍රවේශ විය යුතුයි. ඒ සඳහා පළමුව ඔබගේ gmail එකට Sign In වීම අත්‍යවශ්‍යයි",
    );
  show(
    isDrive
      ? "Drive backup|Drive උපස්ථය"
      : "Encrypted backup|සංකේතනය කළ උපස්ථය",
    selectedFields() +
      tick(
        "incremental",
        "Only sections changed since the previous backup|පෙර උපස්ථයෙන් පසු වෙනස් වූ අංශ පමණි",
        false,
      ) +
      pwField("password", "Backup password|උපස්ථ මුරපදය") +
      pwField("confirm", "Confirm backup password|උපස්ථ මුරපදය තහවුරු කරන්න"),
    async (f) => {
      const keys = getKeys(f);
      if (!keys.length) throw Error("Select a section|අංශයක් තෝරන්න");
      if (f.get("password") !== f.get("confirm"))
        throw Error("Passwords do not match|මුරපද නොගැළපේ");
      const payload = await packetData(keys),
        baselineKey = isDrive ? "driveBaseline" : "fileBaseline",
        baseline = db.state.prefs[baselineKey] || {},
        hashes = { ...baseline };
      for (const k of keys) {
        const hash = db.b64(
          await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(JSON.stringify(payload.data[k])),
          ),
        );
        if (f.has("incremental") && baseline[k] === hash)
          delete payload.data[k];
        hashes[k] = hash;
      }
      if (!Object.keys(payload.data).length)
        throw Error(
          "No sections changed since the previous backup.|පෙර උපස්ථයෙන් පසු කිසිදු අංශයක් වෙනස් වී නැත.",
        );
      payload.incremental = f.has("incremental");
      const packet = await db.protect(f.get("password"), payload);
      checkSession();
      if (isDrive) await google.driveSave(packet);
      else
        download(
          new Blob([JSON.stringify(packet)], { type: "application/json" }),
          "eGrama-backup-" + localDay() + ".json",
        );
      checkSession();
      await db.change((s) => {
        s.prefs[baselineKey] = hashes;
      });
      await recordHistory(isDrive ? "Drive" : "Local");
      toast("Backup created|උපස්ථය සාදන ලදී");
    },
    "Create backup|උපස්ථය සාදන්න",
  );
}
function previewRestore(packet, render) {
  const p = packet || {},
    keys = collections.filter((k) => Object.hasOwn(p.data || {}, k));
  if (
    p.version !== 1 ||
    !keys.length ||
    !p.division ||
    !p.divisionName ||
    typeof p.created !== "string" ||
    !Number.isFinite(Date.parse(p.created))
  )
    throw Error("Invalid backup|වලංගු නොවන උපස්ථයකි");
  if (
    p.division !== db.state.profile.number ||
    (p.pcode && db.state.profile.pcode
      ? p.pcode !== db.state.profile.pcode
      : p.divisionName !== db.state.profile.division)
  )
    throw Error(
      "This backup belongs to a different division|මෙම උපස්ථය වෙනත් වසමකට අයත් වේ",
    );
  if (
    p.data.profile &&
    (p.data.profile.number !== p.division ||
      p.data.profile.division !== p.divisionName ||
      (p.data.profile.pcode || "") !== (p.pcode || ""))
  )
    throw Error("Inconsistent backup division|උපස්ථ වසම් තොරතුරු නොගැළපේ");
  for (const k of keys) {
    const v = p.data[k];
    if (
      !v ||
      typeof v !== "object" ||
      Array.isArray(v) !== Array.isArray(db.fresh()[storageName(k)])
    )
      throw Error("Invalid section: " + k);
    if (
      k === "profile" &&
      Object.values(v).some((val) => typeof val !== "string")
    )
      throw Error("Invalid profile|පැතිකඩ වලංගු නැත");
    if (
      k === "stats" &&
      Object.values(v).some((n) => !Number.isFinite(n) || n < 0)
    )
      throw Error("Invalid statistics|සංඛ්‍යාලේඛන වැරදියි");
    if (
      k === "documents" &&
      v.some(
        (d) =>
          typeof d?.file !== "string" ||
          !d.file.startsWith("data:application/pdf;base64,JVBERi0"),
      )
    )
      throw Error("Invalid PDF in backup|උපස්ථයේ PDF ගොනුව වැරදියි");
    if (
      Array.isArray(v) &&
      new Set(v.map((r) => (k === "registry" ? r?.electorid : r?.id))).size !==
        v.length
    )
      throw Error(
        "Duplicate identifiers in backup|උපස්ථයේ හැඳුනුම් අංක නැවත යෙදී ඇත",
      );
    if (k === "requests" && v.some((r) => !validRequest(r)))
      throw Error(
        "Invalid service request in backup|උපස්ථයේ සේවා ඉල්ලීම වලංගු නොවේ",
      );
    const photos = k === "profile" ? [v] : Array.isArray(v) ? v : [];
    if (
      photos.some(
        (r) =>
          r?.photo &&
          !(
            typeof r.photo === "string" &&
            r.photo.startsWith("data:image/jpeg;base64,")
          ),
      )
    )
      throw Error("Invalid photo in backup|උපස්ථයේ ඡායාරූපය වැරදියි");
    if (
      Array.isArray(v) &&
      v.some(
        (r) =>
          !r ||
          Array.isArray(r) ||
          typeof r !== "object" ||
          (k === "registry" ? [r.electorid, r.fullname] : [r.name, r.id]).some(
            (value) => typeof value !== "string" || !value.trim(),
          ) ||
          (k !== "requests" &&
            Object.entries(r).some(([field, value]) => {
              if (k !== "registry" && field === "subsidies")
                return (
                  !Array.isArray(value) ||
                  value.some((item) => typeof item !== "string")
                );
              if (k === "tasks" && field === "notified")
                return typeof value !== "boolean";
              if (k === "documents" && field === "byteLength")
                return !Number.isFinite(value) || value < 0;
              if (
                k === "institutions" &&
                field === "count" &&
                typeof value === "number"
              )
                return !Number.isFinite(value) || value < 0;
              return typeof value !== "string";
            })) ||
          (k === "registry" &&
            (r.divisionnumber !== p.division ||
              (p.pcode && r.pcode && r.pcode !== p.pcode))),
      )
    )
      throw Error("Invalid records: " + k);
  }
  show(
    "Preview restore|ප්‍රතිසාධන පෙරදසුන",
    `<p>${p.incremental ? title("Changed sections only. Restore the earlier full backup first.|වෙනස් වූ අංශ පමණි. පළමුව පෙර සම්පූර්ණ උපස්ථය ප්‍රතිසාධනය කරන්න.") : ""}</p><p>${esc(p.divisionName)} · ${esc(dateText(p.created))}</p><p>${title("Selected sections will replace the corresponding local records.|තෝරාගත් අංශ මඟින් අදාළ දේශීය වාර්තා ප්‍රතිස්ථාපනය වේ.")}</p>${keys.map((k) => tick(k, t(labels[k]) + " (" + Object.keys(p.data[k]).length + ")", true)).join("")}`,
    async (f) => {
      const selected = getKeys(f);
      if (!selected.length) throw Error("Select a section|අංශයක් තෝරන්න");
      await db.change((s) => {
        for (const k of selected) s[storageName(k)] = p.data[k];
        if (selected.includes("registry")) delete s.prefs.lastSync;
      });
      render();
      toast("Restore complete|ප්‍රතිසාධනය සම්පූර්ණයි");
    },
    "Restore selected sections|තෝරාගත් අංශ ප්‍රතිසාධනය",
  );
}
const scope = new TextEncoder().encode("eGrama workspace unlock v1");
async function credential(id) {
  return navigator.credentials.get({
    publicKey: {
      challenge: db.random(32),
      userVerification: "required",
      allowCredentials: [{ type: "public-key", id: db.bytes(id) }],
      extensions: { prf: { eval: { first: scope } } },
      timeout: 60000,
    },
  });
}
async function prfKey(id) {
  const cred = await credential(id),
    raw = cred?.getClientExtensionResults()?.prf?.results?.first;
  if (!raw)
    throw Error(
      "This authenticator does not support encrypted workspace unlock.|මෙම සත්‍යාපකය සංකේතනය කළ වැඩබිම විවෘත කිරීමට සහාය නොදක්වයි.",
    );
  return db.dataKey(raw);
}
export async function biometricLogin(name) {
  const env = await db.inspect(),
    a = env.accounts.find((a) => a.name === name);
  if (!a?.biometric)
    throw Error(
      "Device unlock is not configured for this account|මෙම ගිණුම සඳහා උපාංග සත්‍යාපනය සකසා නැත",
    );
  await db.unlockRaw(
    env,
    a,
    await db.openSeal(await prfKey(a.biometric.id), a.biometric),
  );
}
export async function manage(action, render) {
  const checkSession = db.guardSession();
  const p = db.state.prefs,
    cmd = action.split(":")[0];
  const update = async (values) => {
    checkSession();
    await db.change((s) => Object.assign(s.prefs, values));
    render();
  };
  if (cmd === "editmenu")
    return show(
      "Edit division data|වසම් දත්ත සංස්කරණය",
      btn("editprofile", labels.profile, "user-round") +
        Object.entries(statGroups)
          .map(([k, [l]]) => btn("editstats:" + k, l, "pencil"))
          .join(""),
    );
  if (cmd === "appearance")
    return show(
      "Appearance|පෙනුම",
      field("theme", "Theme|තේමාව", p.theme, choices.theme) +
        field("size", "Text size|අකුරු ප්‍රමාණය", p.size, choices.size) +
        field(
          "density",
          "List view|ලැයිස්තු පෙනුම",
          p.density,
          choices.density,
        ),
      (f) => update(readFields(f)),
    );
  if (cmd === "reminders")
    return show(
      "Notifications|දැනුම්දීම්",
      field(
        "reminder",
        "Default reminder time|සාමාන්‍ය මතක් කිරීමේ වේලාව",
        p.reminder,
        "time",
        "required",
      ) +
        tick("alerts", "Task reminders|කාර්ය මතක් කිරීම්", p.alerts) +
        tick("dates", "Due-date reminders|නියමිත දින මතක් කිරීම්", p.dates) +
        tick("vibrate", "Vibration|කම්පනය", p.vibrate) +
        field(
          "sound",
          "Reminder sound|මතක් කිරීමේ ශබ්දය",
          p.sound || "Silent",
          ["Silent|නිහඬ", "Chime|සීනු නාදය", "Tone|නාදය"],
        ) +
        btn(
          "notify",
          "Enable device notifications|උපාංග දැනුම්දීම් සක්‍රිය කරන්න",
          "bell",
        ) +
        `<p class="muted">${title("Reminders run while the workspace is open and unlocked.|වැඩබිම විවෘතව තිබියදී මතක් කිරීම් ක්‍රියාත්මක වේ.")}</p>`,
      (f) =>
        update({
          reminder: f.get("reminder"),
          sound: f.get("sound"),
          vibrate: f.has("vibrate"),
          dates: f.has("dates"),
          alerts: f.has("alerts"),
        }),
    );
  if (cmd === "notify") {
    if (!("Notification" in window))
      throw Error(
        "Device notifications unavailable|උපාංග දැනුම්දීම් ලබාගත නොහැක",
      );
    toast(
      (await Notification.requestPermission()) === "granted"
        ? "Notifications enabled|දැනුම්දීම් සක්‍රියයි"
        : "Device permission was not granted|උපාංග අවසරය ලැබී නැත",
    );
    return;
  }
  if (cmd === "security")
    return show(
      "Security & accounts|ආරක්ෂාව හා ගිණුම්",
      tick(
        "autoLock",
        "Enable automatic app lock|ස්වයංක්‍රීය අගුළුව සක්‍රිය කරන්න",
        p.autoLock !== false,
      ) +
        tick(
          "remember",
          "Keep unlocked on reload in this tab|මෙම ටැබය යළි පූරණයේදී සැසිය රඳවා ගන්න",
          p.remember,
        ) +
        field(
          "timeout",
          "Lock after inactivity (minutes)|අක්‍රියව සිටියදී අගුළු දැමීම (මිනිත්තු)",
          p.timeout,
          ["1", "5", "15", "30", "60"],
        ) +
        tick(
          "lockHidden",
          "Lock when the app is hidden|යෙදුම සඟවන විට අගුළු දමන්න",
          p.lockHidden,
        ) +
        `<div class="actions">${btn("pin", "Set PIN|PIN සකසන්න", "key-round")}${db.user.pin ? btn("unpin", "Remove PIN|PIN ඉවත් කරන්න") : ""}${window.PublicKeyCredential ? btn("bio", "Set up device unlock|උපාංග සත්‍යාපනය සකසන්න", "shield-check") : ""}${db.user.biometric ? btn("unbio", "Remove device unlock|උපාංග සත්‍යාපනය ඉවත් කරන්න") : ""}${btn("password", "Change password|මුරපදය වෙනස් කරන්න", "key-round")}${db.user.role === "admin" ? btn("account", "Add user|පරිශීලකයකු එක් කරන්න", "user-round-plus") : ""}${btn("lock", "Lock now|දැන් අගුළු දමන්න", "lock-keyhole")}</div>`,
      async (f) => {
        await update({
          timeout: f.get("timeout"),
          autoLock: f.has("autoLock"),
          remember: f.has("remember"),
          lockHidden: f.has("lockHidden"),
        });
        if (f.has("remember")) await db.rememberSession();
        else await db.forgetSession();
      },
    );
  if (cmd === "pin")
    return show(
      "Set PIN|PIN සකසන්න",
      field(
        "password",
        "Confirm account password|ගිණුම් මුරපදය තහවුරු කරන්න",
        "",
        "password",
        "required",
      ) +
        field(
          "pin",
          "PIN (6–12 digits)|PIN (ඉලක්කම් 6–12)",
          "",
          "password",
          'required inputmode="numeric" pattern="[0-9]{6,12}"',
        ),
      async (f) => {
        const raw = await db.unprotect(f.get("password"), db.user.wrap),
          pin = await db.protect(f.get("pin"), raw);
        checkSession();
        await db.change(
          () => {},
          (a) => {
            a.find((x) => x.id === db.user.id).pin = pin;
          },
        );
      },
    );
  if (cmd === "unpin" || cmd === "unbio") {
    checkSession();
    await db.change(
      () => {},
      (a) => {
        delete a.find((x) => x.id === db.user.id)[
          cmd === "unpin" ? "pin" : "biometric"
        ];
      },
    );
    return manage("security", render);
  }
  if (cmd === "bio") {
    const make = await navigator.credentials.create({
      publicKey: {
        challenge: db.random(32),
        rp: { name: "eGrama" },
        user: {
          id: new TextEncoder().encode(db.user.id),
          name: db.user.name,
          displayName: db.user.name,
        },
        pubKeyCredParams: [
          { type: "public-key", alg: -7 },
          { type: "public-key", alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required",
        },
        extensions: { prf: {} },
        timeout: 60000,
      },
    });
    const id = db.b64(make.rawId),
      bio = { id, ...(await db.seal(await prfKey(id), await db.rawKey())) };
    checkSession();
    await db.change(
      () => {},
      (arr) => {
        arr.find((r) => r.id === db.user.id).biometric = bio;
      },
    );
    return manage("security", render);
  }
  if (cmd === "password") {
    const accounts =
      db.user.role === "admin" ? db.envelope.accounts : [db.user];
    return show(
      "Change account password|ගිණුම් මුරපදය වෙනස් කරන්න",
      `<label class="field">${title("Account|ගිණුම")}<select name="account">${accounts.map((a) => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join("")}</select></label>` +
        field(
          "current",
          "Your current password|ඔබගේ වත්මන් මුරපදය",
          "",
          "password",
          "required",
        ) +
        pwField("password", "New password|නව මුරපදය") +
        pwField("confirm", "Confirm new password|නව මුරපදය තහවුරු කරන්න"),
      async (f) => {
        if (f.get("password") !== f.get("confirm"))
          throw Error("Passwords do not match|මුරපද නොගැළපේ");
        const raw = await db.unprotect(f.get("current"), db.user.wrap),
          wrapped = await db.protect(f.get("password"), raw);
        checkSession();
        await db.change(
          () => {},
          (accounts) => {
            const a = accounts.find((a) => a.id === f.get("account"));
            if (!a || (a.id !== db.user.id && db.user.role !== "admin"))
              throw Error("Access denied");
            a.wrap = wrapped;
            delete a.pin;
            delete a.biometric;
            a.sessionVersion = (a.sessionVersion || 0) + 1;
          },
        );
        await db.forgetSession();
        toast("Password updated|මුරපදය වෙනස් කරන ලදී");
      },
    );
  }
  if (cmd === "account") {
    admin();
    return show(
      "Add local user|දේශීය පරිශීලකයකු එක් කරන්න",
      field("name", "Username|පරිශීලක නාමය", "", "required") +
        pwField("password", "Password|මුරපදය") +
        field("role", "Role|භූමිකාව", "user", [
          "user|පරිශීලක",
          "admin|පරිපාලක",
        ]),
      async (f) => {
        const name = f.get("name").trim();
        if (!name) throw Error("Enter a username|නම ඇතුළත් කරන්න");
        const wrap = await db.protect(f.get("password"), await db.rawKey());
        checkSession();
        await db.change(
          () => {},
          (a) => {
            if (a.some((x) => x.name === name))
              throw Error("Username already exists|පරිශීලක නාමය දැනටමත් ඇත");
            a.push({
              id: crypto.randomUUID(),
              name,
              role: f.get("role"),
              wrap,
            });
          },
        );
      },
    );
  }
  if (cmd === "google-config") {
    admin();
    return show(
      "Google services|Google සේවා",
      `<p>${title("Use your office’s Google OAuth web client and authorized private Sheet. Keep the sheet restricted.|ඔබගේ කාර්යාලයේ Google OAuth වෙබ් සේවාලාභියා හා අවසර ලත් පෞද්ගලික පත්‍රය භාවිත කරන්න. පත්‍රයට ප්‍රවේශය සීමා කරන්න.")}</p>` +
        field(
          "clientId",
          "Google OAuth web client ID|Google OAuth වෙබ් සේවාලාභී ID",
          p.clientId,
          "text",
          'placeholder="….apps.googleusercontent.com"',
        ) +
        field("sheetId", "Spreadsheet ID|පත්‍ර ID", p.sheetId) +
        field(
          "range",
          "Worksheet and range|පත්‍ර නම සහ පරාසය",
          p.range || "Electors!A:Z",
        ) +
        field(
          "frequency",
          "Sync while connected|සබැඳිව සමමුහුර්ත කිරීම",
          p.frequency,
          choices.freq,
        ) +
        `<small>electorID · fullName · divisionNumber</small><div class="actions">${btn(google.connected() ? "disconnect" : "connect", google.connected() ? "Sign out of Google|Google වෙතින් ඉවත් වන්න" : "Sign in with saved settings|සුරැකි සැකසුම් සමඟ Google වෙත පිවිසෙන්න", "globe")}</div>`,
      async (f) => {
        const v = readFields(f);
        if (
          v.clientId &&
          !/^[\w.-]+\.apps\.googleusercontent\.com$/.test(v.clientId)
        )
          throw Error("Invalid OAuth web client ID|OAuth සේවාලාභී ID වැරදියි");
        if (v.sheetId && !/^[\w-]+$/.test(v.sheetId))
          throw Error(
            "Enter the spreadsheet ID only|පත්‍ර ID පමණක් ඇතුළත් කරන්න",
          );
        if (v.clientId !== p.clientId) google.disconnect();
        await update(v);
      },
    );
  }
  if (cmd === "connect") {
    admin();
    await google.connect();
    toast("Google connected|Google සම්බන්ධ විය");
    if (modal.open) close();
    render();
    return;
  }
  if (cmd === "disconnect") {
    google.disconnect();
    return manage("google-config", render);
  }
  if (cmd === "importregistry") {
    admin();
    return show(
      "Import authorized CSV|අවසර ලත් CSV ආයාත කරන්න",
      field(
        "file",
        "Electoral file (UTF-8 CSV)|ඡන්ද හිමි ගොනුව (UTF-8 CSV)",
        "",
        "file",
        'required accept=".csv,text/csv"',
      ) +
        `<p>${title("Use an authorized extract for this secretariat. Only matching division numbers are included.|මෙම ලේකම් කොට්ඨාසයට බලයලත් දත්ත පමණක් භාවිත කරන්න. ගැළපෙන වසම් අංක පමණක් ඇතුළත් වේ.")}</p>`,
      async (f) => {
        const file = f.get("file");
        if (file.size > 20 * 1024 * 1024)
          throw Error("File is too large|ගොනුව ඉතා විශාලයි");
        const prepare = google.registryImport("CSV");
        const snapshot = prepare(parseCSV(await file.text()));
        if (!snapshot.count)
          throw Error(
            "No matching electors. Check the division number.|ගැළපෙන ඡන්ද හිමියන් නැත. වසම් අංකය පරීක්ෂා කරන්න.",
          );
        show(
          "Preview electoral register|ඡන්ද නාම ලේඛනයේ පෙරදසුන",
          `<p>${esc(db.state.profile.division)} · ${snapshot.count} ${title("matching electors|ගැළපෙන ඡන්ද හිමියන්")}</p><p>${title("Replace the current register with these entries?|වත්මන් ලේඛනය මෙම වාර්තාවලින් ප්‍රතිස්ථාපනය කරන්නද?")}</p>`,
          async () => {
            await snapshot.save();
            render();
          },
          "Replace register|ලේඛනය ප්‍රතිස්ථාපනය",
        );
      },
      "Preview import|ආයාත පෙරදසුන",
    );
  }
  if (cmd === "sync") {
    admin();
    if (!p.clientId || !p.sheetId) return manage("google-config", render);
    if (!google.connected()) await google.connect();
    const snapshot = await google.fetchRegistry();
    show(
      "Update electoral register|ඡන්ද නාම ලේඛනය යාවත්කාලීන කරන්න",
      `<p>${esc(db.state.profile.division)} · ${snapshot.count} ${title("matching electors|ගැළපෙන ඡන්ද හිමියන්")}</p><p>${title("Replace the current register with this Sheet snapshot?|මෙම පත්‍රයේ දත්ත මඟින් වත්මන් ලේඛනය ප්‍රතිස්ථාපනය කරන්නද?")}</p>`,
      async () => {
        await snapshot.save();
        render();
      },
      "Update data|දත්ත යාවත්කාලීන කරන්න",
    );
    return;
  }
  if (cmd === "backupmenu") {
    admin();
    return show(
      "Backup & restore|උපස්ථ හා ප්‍රතිසාධනය",
      `<div class="actions">${btn("backup", "Download backup|උපස්ථය බාගන්න", "download")}${btn("restore", "Restore local file|දේශීය ගොනුවෙන් ප්‍රතිසාධනය", "upload")}${btn("drivebackup", "Drive backup|Drive උපස්ථය", "cloud-upload")}${btn("driverestore", "Restore from Drive|Drive වෙතින් ප්‍රතිසාධනය", "refresh-cw")}${btn("schedule", "Backup schedule|උපස්ථ කාලසටහන", "calendar-days")}</div><h3>${title("Backup history|උපස්ථ ඉතිහාසය")}</h3>${db.state.history.map((r) => `<p>${esc(dateText(r.date))} · ${esc(r.method)}</p>`).join("") || title("No backups recorded|තවම උපස්ථ වාර්තා කර නොමැත")}`,
    );
  }
  if (cmd === "backup" || cmd === "drivebackup")
    return backup(cmd === "drivebackup");
  if (cmd === "schedule") {
    admin();
    return show(
      "Drive backup schedule|Drive උපස්ථ කාලසටහන",
      field(
        "frequency",
        "Back up while signed in|පිවිසී සිටින විට උපස්ථ කරන්න",
        p.backupFrequency,
        choices.freq,
      ) +
        field(
          "password",
          "Backup password for scheduled copies|කාලසටහන්ගත පිටපත් සඳහා මුරපදය",
          "",
          "password",
          'minlength="10"',
        ) +
        collections
          .map((k) =>
            tick(k, labels[k], (p.backupKeys || collections).includes(k)),
          )
          .join(""),
      async (f) => {
        const freq = f.get("frequency"),
          password = f.get("password") || p.backupPassword,
          keys = getKeys(f);
        if (freq !== "manual" && (!password || !keys.length))
          throw Error(
            "Choose sections and a backup password|අංශ සහ උපස්ථ මුරපදයක් තෝරන්න",
          );
        await update({
          backupFrequency: freq,
          backupPassword: freq === "manual" ? "" : password,
          backupKeys: keys,
        });
      },
    );
  }
  if (cmd === "restore" || cmd === "driverestore") {
    admin();
    const drive = cmd === "driverestore",
      files = drive ? await google.driveList() : [];
    if (drive && !files.length)
      throw Error("No Drive backups found|Drive උපස්ථ හමු නොවීය");
    return show(
      "Restore backup|උපස්ථය ප්‍රතිසාධනය",
      (drive
        ? `<label class="field">${title("Backup file|උපස්ථ ගොනුව")}<select name="file">${files.map((v) => `<option value="${esc(v.id)}">${esc(v.name)}</option>`).join("")}</select></label>`
        : field(
            "file",
            "Encrypted backup file|සංකේතනය කළ උපස්ථ ගොනුව",
            "",
            "file",
            'required accept=".json,application/json"',
          )) + pwField("password", "Backup password|උපස්ථ මුරපදය"),
      async (f) => {
        const src = drive
          ? await google.driveRead(f.get("file"))
          : JSON.parse(await f.get("file").text());
        const restored = await db.unprotect(f.get("password"), src);
        checkSession();
        previewRestore(restored, render);
      },
      "Preview restore|පෙරදසුන බලන්න",
    );
  }
  if (cmd === "export")
    return show(
      "Export report|වාර්තා අපනයනය",
      `<label class="field">${title("Report template|වාර්තා ආකෘතිය")}<select name="section">${collections.map((k) => `<option value="${k}">${title(labels[k])}</option>`).join("")}</select></label>` +
        field("format", "File format|ගොනු ආකෘතිය", "CSV", [
          "CSV",
          "Excel",
          "PDF",
        ]) +
        tick(
          "share",
          "Share file using device apps|උපාංග යෙදුම් හරහා ගොනුව බෙදා ගන්න",
          false,
        ),
      async (f) => {
        await exportReport(f.get("section"), f.get("format"), f.has("share"));
      },
      "Export|අපනයනය",
    );
  if (cmd === "storage") {
    const cacheBytes = await caches.keys().then(async (keys) => {
      let total = 0;
      for (const k of keys.filter((k) => k.startsWith("egrama-field-"))) {
        const cache = await caches.open(k);
        for (const req of await cache.keys()) {
          const r = await cache.match(req);
          if (r) total += (await r.blob()).size;
        }
      }
      return total;
    });
    const size = (n) => (n / 1048576).toFixed(2) + " MB",
      bytes =
        JSON.stringify(await db.inspect()).length +
        db.state.docs.reduce(
          (sum, r) => sum + ((r.byteLength || 0) * 16) / 9,
          0,
        );
    return show(
      "Storage|ගබඩාව",
      `<dl class="details">${[
        [
          "Estimated encrypted database|සංකේතනය කළ දත්ත ගබඩාවේ ඇස්තමේන්තුව",
          bytes,
        ],
        [
          "PDF content|PDF අන්තර්ගතය",
          db.state.docs.reduce(
            (n, r) =>
              n + (r.byteLength || (r.file?.split(",")[1]?.length || 0) * 0.75),
            0,
          ),
        ],
        ["Offline app cache|නොබැඳි යෙදුම් ගබඩාව", cacheBytes],
      ]
        .map(([l, n]) => `<div><dt>${title(l)}</dt><dd>${size(n)}</dd></div>`)
        .join(
          "",
        )}</dl><div class="actions">${btn("clearcache", "Refresh offline cache|නොබැඳි ගබඩාව අලුත් කරන්න", "refresh-cw")}<a href="#documents" class="secondary">${title("Manage documents|ලේඛන කළමනාකරණය")}</a></div>` +
        tick(
          "cleanup",
          "Clear document viewing history after 30 days|දින 30කට පසු ලේඛන නැරඹුම් ඉතිහාසය හිස් කරන්න",
          p.cleanup,
        ),
      (f) => update({ cleanup: f.has("cleanup") }),
    );
  }
  if (cmd === "clearcache") {
    const reg = await navigator.serviceWorker.ready;
    const channel = new MessageChannel();
    const result = new Promise((ok, no) => {
      const timeout = setTimeout(
        () => no(Error("Cache refresh timed out")),
        60000,
      );
      channel.port1.onmessage = (e) => {
        clearTimeout(timeout);
        e.data === "ok"
          ? ok()
          : no(
              Error(
                "Offline cache refresh failed|නොබැඳි ගබඩාව අලුත් කිරීම අසාර්ථකයි",
              ),
            );
      };
    });
    reg.active.postMessage("refresh", [channel.port2]);
    await result;
    toast("Offline cache refreshed|නොබැඳි ගබඩාව අලුත් කරන ලදී");
    return;
  }
}
let working = false,
  lastAttempt = 0;
async function remind(r, p) {
  const message = t("Task reminder|කාර්ය මතක් කිරීම") + " · " + r.name;
  toast(message);
  if ("Notification" in window && Notification.permission === "granted") {
    const registration = await navigator.serviceWorker.getRegistration();
    await registration?.showNotification("eGrama", {
      body: t(
        "A fieldwork reminder is due. Open your workspace.|රාජකාරි මතක් කිරීමක් ඇත. වැඩබිම විවෘත කරන්න.",
      ),
      tag: "egn-" + r.id,
      icon: "./assets/icon-192.png",
    });
  }
  if (p.vibrate) navigator.vibrate?.(160);
  if (p.sound && p.sound !== "Silent" && window.AudioContext) {
    try {
      const ctx = new AudioContext(),
        tone = ctx.createOscillator(),
        gain = ctx.createGain();
      gain.gain.value = 0.04;
      tone.frequency.value = p.sound === "Chime" ? 740 : 440;
      tone.connect(gain).connect(ctx.destination);
      tone.start();
      tone.stop(ctx.currentTime + 0.18);
      tone.onended = () => ctx.close();
    } catch {}
  }
}
export async function background(render) {
  if (working || !db.user) return;
  const checkSession = db.guardSession();
  working = true;
  try {
    const p = db.state.prefs;
    const due = db.state.tasks.filter(
      (r) =>
        r.status !== "Completed" &&
        !r.notified &&
        ((p.alerts && r.reminder && new Date(r.reminder) <= new Date()) ||
          (p.dates &&
            r.due &&
            new Date(r.due + "T" + p.reminder) <= new Date())),
    );
    if (due.length) {
      for (const r of due) {
        checkSession();
        await remind(r, p);
      }
      checkSession();
      await db.change((s) => {
        for (const task of s.tasks)
          if (due.some((r) => r.id === task.id)) task.notified = true;
      });
    }
    if (
      p.cleanup &&
      db.state.docs.some(
        (r) => Date.parse(r.lastViewed) < Date.now() - 30 * 86400000,
      )
    )
      await db.change((s) => {
        for (const r of s.docs)
          if (Date.parse(r.lastViewed) < Date.now() - 30 * 86400000)
            delete r.lastViewed;
      });
    if (
      !navigator.onLine ||
      !google.connected() ||
      db.user?.role !== "admin" ||
      Date.now() - lastAttempt < 60000
    )
      return;
    lastAttempt = Date.now();
    if (p.sheetId && google.scheduled(p.lastSync, p.frequency)) {
      const snapshot = await google.fetchRegistry();
      if (snapshot.count) {
        await snapshot.save();
        if (!modal.open) render();
      }
    }
    if (
      p.backupPassword &&
      google.scheduled(
        db.state.history.find((r) => r.method === "Drive")?.date,
        p.backupFrequency,
      )
    ) {
      const packet = await db.protect(
        p.backupPassword,
        await packetData(p.backupKeys || collections),
      );
      checkSession();
      await google.driveSave(packet);
      checkSession();
      await recordHistory("Drive");
    }
  } finally {
    working = false;
  }
}
