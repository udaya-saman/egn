export let lang = localStorage.getItem("egn-language") === "en" ? "en" : "si";
export function setLang(v) {
  lang = v;
  localStorage.setItem("egn-language", v);
  document.documentElement.lang = v;
}
document.documentElement.lang = lang;
export const en = (s) => String(s ?? "").split("|")[0];
export const t = (s) =>
  String(s ?? "").split("|")[lang === "si" ? 1 : 0] ?? en(s);
export const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const icon = (name, size = 20) =>
  `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><use href="./assets/icons.svg#${esc(name)}"></use></svg>`;
export const title = (s) => esc(t(s));
export const btn = (
  action,
  label,
  glyph = "",
  style = "secondary",
  extra = "",
) =>
  `<button type="button" class="${style}" data-action="${esc(action)}" ${extra}>${glyph ? icon(glyph, 17) : ""}${title(label)}</button>`;
export const options = (values, value) =>
  values
    .map(
      (v) =>
        `<option value="${esc(en(v))}" ${en(v) === value ? "selected" : ""}>${title(v)}</option>`,
    )
    .join("");
export function field(name, label, value = "", type = "text", attrs = "") {
  const config = type === "required" ? "text" : type;
  let control;
  if (Array.isArray(type))
    control = `<select name="${esc(name)}" ${attrs}>${options(type, value)}</select>`;
  else if (type === "textarea")
    control = `<textarea name="${esc(name)}" rows="3" ${attrs}>${esc(value)}</textarea>`;
  else
    control = `<input name="${esc(name)}" type="${config}" ${config === "file" ? "" : `value="${esc(value)}"`} ${type === "required" ? "required" : ""} ${config === "tel" ? 'pattern="(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[+0-9\\(\\)\\s\\-]{7,24}"' : ""} ${attrs}>`;
  return `<label class="field"><span>${title(label)}</span>${control}</label>`;
}
export const checks = (name, choices, selected = []) =>
  choices
    .map(
      (v) =>
        `<label class="check"><input type="checkbox" name="${esc(name)}" value="${esc(en(v))}" ${selected.includes(en(v)) ? "checked" : ""}> ${title(v)}</label>`,
    )
    .join("");
const colomboCalendar = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Colombo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export function localDay(date = new Date()) {
  const parts = Object.fromEntries(
    colomboCalendar.formatToParts(date).map((p) => [p.type, p.value]),
  );
  return [parts.year, parts.month, parts.day].join("-");
}
export function dateText(
  date,
  config = { day: "numeric", month: "short", year: "numeric" },
) {
  const value = new Date(date),
    opts = { ...config, timeZone: "Asia/Colombo" };
  if (!Number.isFinite(value.getTime())) return "—";
  if (lang === "en" || Intl.DateTimeFormat.supportedLocalesOf(["si-LK"]).length)
    return new Intl.DateTimeFormat(
      lang === "en" ? "en-GB" : "si-LK",
      opts,
    ).format(value);
  // Some mobile browsers ship without Sinhala Intl data.
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).formatToParts(value);
  const p = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const months = [
    "ජනවාරි",
    "පෙබරවාරි",
    "මාර්තු",
    "අප්‍රේල්",
    "මැයි",
    "ජූනි",
    "ජූලි",
    "අගෝස්තු",
    "සැප්තැම්බර්",
    "ඔක්තෝබර්",
    "නොවැම්බර්",
    "දෙසැම්බර්",
  ];
  const weekdays = {
    Mon: "සඳුදා",
    Tue: "අඟහරුවාදා",
    Wed: "බදාදා",
    Thu: "බ්‍රහස්පතින්දා",
    Fri: "සිකුරාදා",
    Sat: "සෙනසුරාදා",
    Sun: "ඉරිදා",
  };
  return [
    config.year && p.year,
    config.month && months[Number(p.month) - 1],
    config.day && p.day,
    config.weekday && weekdays[p.weekday],
  ]
    .filter(Boolean)
    .join(" ");
}
export const modal = document.querySelector("#dialog");
let submitFn;
export function close() {
  modal.close();
  modal.replaceChildren();
  submitFn = null;
}
export function show(
  label,
  body,
  save,
  actionLabel = "Save changes|වෙනස්කම් සුරකින්න",
) {
  if (modal.open) close();
  modal.innerHTML = `<form><div class="dialog-top"><h2 id="dialog-title">${title(label)}</h2>${btn("close", "Close|වසන්න", "x", "icon-btn close", 'aria-label="' + title("Close|වසන්න") + '"')}</div><div class="dialog-body">${body}</div><p class="error" role="alert"></p>${save ? `<footer>${btn("close", "Cancel|අවලංගු කරන්න")}<button type="submit" class="primary">${title(actionLabel)} ${icon("arrow-right", 16)}</button></footer>` : ""}</form>`;
  submitFn = save;
  modal.showModal();
}
export function fail(err) {
  const msg =
    err?.name === "OperationError"
      ? "Incorrect credential or damaged file|මුරපදය වැරදියි හෝ ගොනුවට හානි සිදු වී ඇත"
      : String(err?.message || err);
  if (modal.open) modal.querySelector(".error").textContent = t(msg);
  else toast(msg);
}
modal.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!submitFn) return;
  const button = event.target.querySelector("[type=submit]");
  if (button.disabled) return;
  button.disabled = true;
  const form = event.target,
    submit = submitFn;
  form.setAttribute("aria-busy", "true");
  const cancelButtons = form.querySelectorAll('[data-action="close"]');
  cancelButtons.forEach((el) => {
    el.disabled = true;
  });
  try {
    await submit(new FormData(form), form);
    if (submit === submitFn) close();
  } catch (err) {
    if (submit === submitFn) fail(err);
  } finally {
    form.removeAttribute("aria-busy");
    cancelButtons.forEach((el) => {
      el.disabled = false;
    });
    button.disabled = false;
  }
});
modal.addEventListener("cancel", (e) => {
  if (modal.querySelector('form[aria-busy="true"]')) e.preventDefault();
  else submitFn = null;
});
modal.addEventListener("close", () => {
  if (!modal.open) modal.replaceChildren();
});
export function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = t(message);
  el.classList.add("on");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("on"), 4000);
}
export function download(blob, file) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
export function attachment(file, kind) {
  if (!file?.size) return Promise.resolve(null);
  if (file.size > (kind === "pdf" ? 20 : 10) * 1024 * 1024)
    throw Error("File is too large|ගොනුව ඉතා විශාලයි");
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onerror = () => no(r.error);
    r.onload = async () => {
      try {
        if (kind === "pdf") {
          if (!(await file.slice(0, 5).text()).startsWith("%PDF-"))
            throw Error("Choose a PDF file|PDF ගොනුවක් තෝරන්න");
          ok("data:application/pdf;base64," + r.result.split(",")[1]);
          return;
        }
        const img = new Image();
        img.src = r.result;
        await img.decode();
        const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, img.width * scale);
        canvas.height = Math.max(1, img.height * scale);
        canvas
          .getContext("2d")
          .drawImage(img, 0, 0, canvas.width, canvas.height);
        ok(canvas.toDataURL("image/jpeg", 0.82));
      } catch (e) {
        no(e);
      }
    };
    r.readAsDataURL(file);
  });
}
export const readFields = (f) =>
  Object.fromEntries(
    [...f]
      .filter(([, v]) => typeof v === "string")
      .map(([k, v]) => [k, v.trim()]),
  );
