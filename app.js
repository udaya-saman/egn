import {
  requestForm,
  requestDetail,
  logActivity,
  requestPage,
  dutyGuide,
  newRequest,
  requestLabel,
} from "./requests.js";
import * as db from "./store.js";
import {
  sections,
  labels,
  profileFields,
  statGroups,
  subsidies,
  statuses,
  priorities,
  docTypes,
  categories,
  instTypes,
} from "./schema.js";
import {
  lang,
  setLang,
  t,
  en,
  title,
  esc,
  icon,
  btn,
  field,
  options,
  checks,
  localDay,
  dateText,
  modal,
  show,
  close,
  toast,
  fail,
  download,
  attachment,
  readFields,
} from "./ui.js";
import * as googleApi from "./google.js";
import {
  settingsPage,
  helpPage,
  manage,
  background,
  biometricLogin,
} from "./settings.js";

const home = document.querySelector("#app");
let stored;
try {
  await db.resumeSession();
  stored = await db.inspect();
} catch (error) {
  home.innerHTML =
    '<main class="lock-screen"><h1>eGrama</h1><p>උපාංගයේ දත්ත ගබඩාව විවෘත කළ නොහැක. මෙම අඩවිය සඳහා බ්‍රවුසර ගබඩා අවසර පරීක්ෂා කරන්න.</p><p>Device storage could not be opened. Check browser storage permissions for this site, then reload.</p></main>';
  throw error;
}
let exists = !!stored,
  drawer = false,
  activeTab = location.hash === "#statistics/people" ? "people" : "",
  query = "",
  filter = "",
  selectedSubs = [],
  limit = 50;
let directory,
  elapsed = Date.now(),
  installedPrompt,
  returnAction;
const route = () => {
  const k = location.hash.slice(1).split("/")[0];
  return Object.hasOwn(sections, k) ? k : "dashboard";
};
const badge = (name, tone = "sage", size = 23) =>
  `<span class="tile ${tone}">${icon(name, size)}</span>`;
const locationCaption = "Grama Niladhari workspace|ග්‍රාම නිලධාරී වැඩබිම";
const hints = () =>
  `<datalist id="past-searches">${(db.state.prefs.searchHistory?.[filterKey()] || []).map((q) => `<option value="${esc(q)}"></option>`).join("")}</datalist>`;
const openLink = (key, html, cls = "", current = false) =>
  `<a href="#${key}" class="${cls}" ${current ? 'aria-current="page"' : ""}>${html}</a>`;
let queueMode = "due";
const sectionKeys = [
  "statistics",
  "institutions",
  "contacts",
  "tasks",
  "documents",
  "registry",
];
const sectionNav = (k) =>
  openLink(
    k,
    `${icon(sections[k][0], 19)}<span>${title(sections[k][1])}</span>`,
    `nav-item ${route() === k ? "active" : ""}`,
    route() === k,
  );
const brand = () =>
  `<a class="brand" href="#dashboard"><img src="./assets/icon-192.png" alt=""><span>eGrama<small>DIVISION WORKSPACE</small></span></a>`;
const smallScreen = matchMedia("(max-width:850px)");
smallScreen.addEventListener("change", () => {
  drawer = false;
  render();
});
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !modal.open &&
    (!exists || db.user) &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !e.target.closest("input,select,textarea,[contenteditable=true]")
  ) {
    e.preventDefault();
    finder();
    return;
  }
  if (e.key === "Escape" && drawer && !modal.open) {
    drawer = false;
    render();
    document.querySelector(".mobile")?.focus();
  }
});
document.addEventListener("click", (e) => {
  if (drawer && e.target.closest(".sidebar a")?.hash === "#" + route()) {
    drawer = false;
    render();
  }
});
function nav() {
  const group = (label, keys) =>
    `<div class="nav-label">${title(label)}</div>${keys.map(sectionNav).join("")}`;
  const account = db.state.profile;
  return `<aside id="navigation" aria-label="${title("Navigation|සංචලනය")}" ${smallScreen.matches && !drawer ? "inert" : ""} class="sidebar ${drawer ? "visible" : ""}"><div class="rail-head">${brand()}${drawer ? btn("menu", "Close menu|මෙනුව වසන්න", "x", "icon-btn close-menu") : ""}</div>
 ${group("Desk|රාජකාරි", ["dashboard", "requests", "tasks"])}
 ${group("Division records|වසම් වාර්තා", ["statistics", "registry", "institutions", "contacts", "documents"])}
 <div class="nav-foot">${sectionNav("settings")}${sectionNav("help")}
 <button class="account" data-action="profile"><span class="avatar">${account.photo ? `<img src="${esc(account.photo)}" alt="">` : icon("user-round", 18)}</span><span><strong>${esc(account.officer || t("Officer profile|නිලධාරී පැතිකඩ"))}</strong><small>${esc(account.division || t("Set up division|වසම සකසන්න"))}</small></span>${icon("chevron-right", 15)}</button></div></aside>${drawer ? '<button class="shade" data-action="menu" aria-label="' + title("Close menu|මෙනුව වසන්න") + '"></button>' : ""}`;
}
function mobileNav() {
  const links = [
    ["dashboard", "layout-dashboard", "Desk|වැඩබිම"],
    ["requests", "clipboard-list", "Requests|ඉල්ලීම්"],
    ["tasks", "list-checks", "Tasks|කාර්යයන්"],
  ];
  return `<nav class="mobile-dock" ${drawer ? "inert" : ""} aria-label="${title("Quick navigation|ඉක්මන් සංචලනය")}">${links.map(([k, i, l]) => `<a href="#${k}" ${route() === k ? 'aria-current="page"' : ""}>${icon(i, 20)}<span>${title(l)}</span></a>`).join("")}<button data-action="menu" aria-expanded="${drawer}">${icon("menu", 20)}<span>${title("Menu|මෙනුව")}</span></button></nav>`;
}
function header() {
  return `<header class="top"><div class="crumb"><button class="mobile icon-btn" data-action="menu" aria-controls="navigation" aria-expanded="${drawer}" aria-label="${title("Menu|මෙනුව")}">${icon("menu")}</button><span class="desk">${icon("panels-top-left", 17)}</span><span class="desk">eGrama</span><span class="desk slash">/</span><strong>${title(sections[route()][1])}</strong></div><div class="header-actions">
 <button class="finder" data-action="finder" aria-label="${title("Find a section|අංශයක් සොයන්න")}">${icon("search", 16)}<span>${title("Find a section|අංශයක් සොයන්න")}</span><kbd>/</kbd></button>
 <button class="lang" data-action="lang" aria-label="Switch language">${icon("globe", 16)} ${lang === "si" ? "English" : "සිංහල"}</button>${btn(db.user ? "lock" : "profile", db.user ? "Lock|අගුළු දමන්න" : "Profile|පැතිකඩ", db.user ? "lock-keyhole" : "user-round", "icon-btn circle")}</div></header>`;
}
function finder() {
  const items = [
    ...Object.entries(sections).map(([k, [i, l]]) => [k, i, l]),
    ["statistics/people", "users-round", labels.people],
  ];
  show(
    "Find a section|අංශයක් සොයන්න",
    field(
      "sectionQuery",
      "Search in Sinhala or English|සිංහලෙන් හෝ ඉංග්‍රීසියෙන් සොයන්න",
      "",
      "search",
      'autocomplete="off"',
    ) + '<div class="find-results"></div>',
  );
  const el = modal.querySelector("[name=sectionQuery]"),
    out = modal.querySelector(".find-results");
  const search = () => {
    const hits = items.filter(([, i, l]) =>
      l.toLowerCase().includes(el.value.trim().toLowerCase()),
    );
    out.innerHTML =
      hits
        .map(([k, i, l]) =>
          openLink(
            k,
            icon(i, 18) + title(l) + icon("arrow-right", 15),
            "find-link",
          ),
        )
        .join("") || `<p>${title("No matching sections|ගැළපෙන අංශ නොමැත")}</p>`;
  };
  out.onclick = (e) => {
    if (e.target.closest("a")) close();
  };
  el.oninput = search;
  search();
  el.focus();
}
function workQueue(today) {
  const entries = [
    ...db.state.tasks
      .filter((r) => r.status !== "Completed")
      .map((r) => ({
        name: r.name,
        due: r.due,
        action: "detail:tasks:" + r.id,
        kind: "Task|කාර්යය",
        icon: "list-checks",
      })),
    ...db.state.requests
      .filter((r) => r.status !== "Closed")
      .map((r) => ({
        name: r.name,
        due: r.due,
        action: "requestdetail:" + r.id,
        kind: requestLabel,
        icon: "clipboard-list",
      })),
  ];
  const due = entries.filter((r) => r.due && r.due <= today);
  const shown = (queueMode === "due" ? due : entries).sort((a, b) =>
    (a.due || "9999").localeCompare(b.due || "9999"),
  );
  return `<section class="panel desk-panel"><div class="desk-panel-head"><div>${icon("calendar-days", 20)}<h2>${title("Work queue|රාජකාරි ලැයිස්තුව")}</h2></div><div class="switcher">${[
    ["due", "Due|නියමිත"],
    ["all", "All open|විවෘත"],
  ]
    .map(
      ([v, l]) =>
        `<button type="button" aria-pressed="${v === queueMode}" data-action="queue:${v}">${title(l)}</button>`,
    )
    .join("")}</div></div>
 ${shown.length ? `<div class="queue-list">${shown.map((r) => `<button class="request-row" data-action="${esc(r.action)}"><span class="tile neutral">${icon(r.icon, 18)}</span><span><strong>${esc(r.name)}</strong><small>${title(r.kind)}</small></span><span class="queue-date ${r.due && r.due < today ? "late" : ""}">${r.due ? esc(dateText(r.due, { month: "short", day: "numeric" })) : title("Unscheduled|දිනයක් නැත")}</span></button>`).join("")}</div>` : `<div class="queue-empty"><span class="empty-mark">${icon("calendar-days", 23)}<i>${icon("check", 10)}</i></span><strong>${title(queueMode === "due" ? "Nothing due today|අදට නියමිත කටයුතු නොමැත" : "No open work|විවෘත කටයුතු නොමැත")}</strong><small>${title(queueMode === "due" ? "Tasks and request follow-ups appear here when due.|කාර්යයන් හා ඉල්ලීම් පසු විපරම් නියමිත විට මෙහි දිස් වේ." : "Add a task or record a service request.|කාර්යයක් හෝ සේවා ඉල්ලීමක් එක් කරන්න.")}</small></div>`}</section>`;
}
function dashboard() {
  const p = db.state.profile,
    today = localDay();
  const metrics = [
    [
      "requests",
      "clipboard-list",
      "sand",
      db.state.requests.filter((r) => r.status !== "Closed").length,
      "Open requests|විවෘත ඉල්ලීම්",
    ],
    [
      "tasks/open",
      "list-checks",
      "sage",
      db.state.tasks.filter((r) => r.status !== "Completed").length,
      "Open tasks|විවෘත කාර්යයන්",
    ],
    [
      "statistics/people",
      "users-round",
      "blue",
      db.state.people.length,
      "Residents|පදිංචිකරුවන්",
    ],
    [
      "documents",
      "files",
      "lilac",
      db.state.docs.length,
      "Saved documents|සුරැකි ලේඛන",
    ],
  ];
  const quick = [
    ["newrequest", "clipboard-list", newRequest, "sand"],
    [
      "add:tasks",
      "calendar-days",
      "Plan a task|කාර්යයක් සැලසුම් කරන්න",
      "sage",
    ],
    [
      "add:people",
      "user-round-plus",
      "Add a resident|පදිංචිකරුවකු එක් කරන්න",
      "blue",
    ],
  ];
  return `<div class="desk-title"><h1>${title("Field desk|රාජකාරි වැඩබිම")}</h1><span class="date">${icon("calendar-days", 16)}${esc(dateText(today, { weekday: "long", day: "numeric", month: "short", year: "numeric" }))}</span></div>
 <section class="hero"><div class="hero-copy"><div class="hero-label">${icon("map-pin", 14)} ${esc(p.district || t("Sri Lanka|ශ්‍රී ලංකාව"))}</div><h2>${esc(p.division || t("Welcome to eGrama|eGrama වෙත සාදරයෙන් පිළිගනිමු"))}</h2><p>${p.division ? esc([p.officer, p.secretariat].filter(Boolean).join(" · ")) : title("Set up your division to start recording requests and planning visits.|ඉල්ලීම් සටහන් කිරීමට සහ චාරිකා සැලසුම් කිරීමට ඔබේ වසම සකසන්න.")}</p>${btn("profile", p.division ? "Division profile|වසම් පැතිකඩ" : "Set up division|වසම සකසන්න", "", "hero-btn").replace("</button>", icon("arrow-right", 16) + "</button>")}</div></section>
 <div class="metrics desk-metrics">${metrics.map(([k, i, c, n, l]) => openLink(k, `<span class="metric-details"><small>${title(l)}</small><b>${n.toLocaleString()}</b></span>${badge(i, c, 21)}`, "metric")).join("")}</div>
 <div class="desk-columns">${workQueue(today)}<section class="panel desk-panel quick-panel"><div class="desk-panel-head"><div>${icon("circle-plus", 19)}<h2>${title("Quick actions|ඉක්මන් ක්‍රියා")}</h2></div></div>${quick.map(([a, i, l, c]) => `<button class="quick-row" data-action="${a}">${badge(i, c, 17)}<b>${title(l)}</b>${icon("arrow-up-right", 15)}</button>`).join("")}</section></div>
 <div class="section-heading"><h2>${title("Division records|වසම් වාර්තා")}</h2><span class="hairline"></span></div><div class="module-grid">${sectionKeys
   .map((k) => {
     const [i, l, d, c] = sections[k];
     return openLink(
       k,
       `${badge(i, c, 20)}<span><h3>${title(l)}</h3><p>${title(d)}</p></span>${icon("chevron-right", 16)}`,
       "module",
     );
   })
   .join("")}</div>`;
}
const heading = (k, action = "") =>
  `<div class="page-heading"><div class="min"><div class="eyebrow"><span></span> ${title(locationCaption)}</div><h1>${title(sections[k][1])}</h1><p>${title(sections[k][2] || "")}</p></div>${action}</div>`;
const empty = (i, l, detail = "") =>
  `<div class="empty">${badge(i, "neutral", 25)}<h3>${title(l)}</h3>${detail ? `<p>${title(detail)}</p>` : ""}</div>`;
const tabs = (list, current) =>
  `<div class="tabs">${list.map(([k, v]) => btn("tab:" + k, v, "", current === k ? "tab chosen" : "tab")).join("")}</div>`;
function percentage(field, items) {
  const s = db.state.stats;
  if (!items.every((l) => s[en(l)] !== undefined)) return "";
  const sum = items.reduce((n, l) => n + s[en(l)], 0);
  if (!sum) return "";
  const ratio = (s[en(field)] * 100) / sum;
  return `<small class="ratio">${ratio.toFixed(1)}%</small><span class="bar"><i style="width:${ratio}%"></i></span>`;
}
function stats() {
  const sub = activeTab || "human";
  return (
    heading("statistics") +
    tabs(
      [
        ...Object.entries(statGroups).map(([k, [v]]) => [k, v]),
        ["people", labels.people],
      ],
      sub,
    ) +
    (sub === "people"
      ? records("people", true)
      : `<div class="toolbar"><h2>${title(statGroups[sub][0])}</h2>${btn("editstats:" + sub, "Edit information|තොරතුරු සංස්කරණය", "pencil")}</div><div class="stats-grid">${Object.entries(
          statGroups[sub][1],
        )
          .map(
            ([group, items]) =>
              `<section class="panel stat"><h3>${title(group)}</h3><dl>${items.map((l) => `<div><dt>${title(l)}</dt><dd>${esc(db.state.stats[en(l)] ?? "—")}${sub === "human" && ["Population by age", "Ethnicity", "Religion"].includes(en(group)) ? percentage(l, items) : ""}</dd></div>`).join("")}</dl></section>`,
          )
          .join("")}</div>`)
  );
}
const collection = (k) => (k === "documents" ? "docs" : k);
const addLabels = {
  tasks: "Add task|කාර්යයක් එක් කරන්න",
  contacts: "Add contact|සම්බන්ධතාවක් එක් කරන්න",
  documents: "Add PDF|PDF එක් කරන්න",
  people: "Add resident|පදිංචිකරුවකු එක් කරන්න",
  institutions: "Add entry|සටහනක් එක් කරන්න",
};
function institution() {
  const sub = activeTab || "records";
  return (
    heading("institutions") +
    tabs(
      [
        ["records", "Institutional records|ආයතන වාර්තා"],
        ["officers", "Officers|නිලධාරීන්"],
        ["population", "Population|ජනගහනය"],
      ],
      sub,
    ) +
    (sub === "records"
      ? records("institutions", true)
      : sub === "officers"
        ? records("contacts", true)
        : `<div class="panel stat"><h3>${title("Population in this division|මෙම වසමේ ජනගහනය")}</h3><dl>${Object.values(
            statGroups.human[1],
          )[1]
            .map(
              (l) =>
                `<div><dt>${title(l)}</dt><dd>${esc(db.state.stats[en(l)] ?? "—")}</dd></div>`,
            )
            .join(
              "",
            )}</dl>${openLink("statistics", title("Open division statistics|වසමේ සංඛ්‍යාලේඛන බලන්න"), "text-link")}</div>`)
  );
}
function records(k, nested = false) {
  const picks = {
    tasks: statuses,
    contacts: categories,
    documents: docTypes,
    institutions: instTypes,
  };
  const add = btn("add:" + k, addLabels[k], "plus", "primary");
  const toolbar = `<div class="toolbar searchbar"><label class="search">${icon("search", 18)}<input type="search" id="search" list="past-searches" aria-label="${title("Search|සොයන්න")}" placeholder="${title(k === "people" ? "Search name, NIC, phone or household|නම, හැඳුනුම්පත, දුරකථනය හෝ ගෘහ ඒකකය සොයන්න" : "Search records|වාර්තා සොයන්න")}" value="${esc(query)}"></label>${picks[k] ? `<select id="filter" aria-label="${title("Filter|පෙරහන")}"><option value="">${title("All categories|සියලු කාණ්ඩ")}</option>${k === "tasks" ? `<option value="open" ${filter === "open" ? "selected" : ""}>${title("All open tasks|සියලු විවෘත කාර්යයන්")}</option>` : ""}${options(picks[k], filter)}</select>` : ""}${nested ? add : ""}</div>`;
  return (
    (nested ? "" : heading(k, add)) +
    toolbar +
    (k === "people"
      ? `<div class="checkbar">${checks("subfilter", subsidies, selectedSubs)}</div>`
      : "") +
    hints() +
    '<div id="results">' +
    results(k) +
    "</div>"
  );
}
function results(k) {
  const q = query.trim().toLowerCase(),
    rows = db.state[collection(k)].filter(
      (r) =>
        (!filter ||
          (k === "tasks" && filter === "open"
            ? r.status !== "Completed"
            : (k === "tasks" ? r.status : r.category) === filter)) &&
        (!q ||
          [
            "name",
            "nameSinhala",
            "nic",
            "phone",
            "address",
            "household",
            "description",
            "division",
            "department",
            "due",
          ].some((key) =>
            String(r[key] || "")
              .toLowerCase()
              .includes(q),
          )) &&
        (k !== "people" || selectedSubs.every((v) => r.subsidies?.includes(v))),
    );
  if (k === "contacts")
    rows.sort((a, b) =>
      a.name.localeCompare(b.name, lang === "si" ? "si" : "en"),
    );
  const recent =
    k === "documents" && !query && !filter
      ? rows
          .filter((r) => r.lastViewed)
          .sort((a, b) => b.lastViewed.localeCompare(a.lastViewed))
          .slice(0, 3)
      : [];
  return (
    (recent.length
      ? `<div class="panel recent"><strong>${title("Recently viewed|මෑතකදී බැලූ")}</strong>${recent.map((r) => btn("pdf:" + r.id, r.name.replaceAll("|", " "), "file-text")).join("")}</div>`
      : "") +
    (rows.length
      ? `<div class="panel list">${rows
          .slice(0, limit)
          .map((r, i) => {
            const letter = r.name.charAt(0).toLocaleUpperCase();
            return (
              (k === "contacts" &&
              (i === 0 ||
                rows[i - 1].name.charAt(0).toLocaleUpperCase() !== letter)
                ? '<div class="group-letter">' + esc(letter) + "</div>"
                : "") + rowView(k, r)
            );
          })
          .join(
            "",
          )}</div><p class="footnote">${Math.min(limit, rows.length)} / ${rows.length} ${rows.length > limit ? btn("more", "Show more|තවත් බලන්න") : ""}</p>`
      : empty(
          sections[k]?.[0] || "users-round",
          query || filter || selectedSubs.length
            ? "No matching records|ගැළපෙන වාර්තා නොමැත"
            : "No records yet|තවම වාර්තා නොමැත",
          query || filter
            ? "Try a different search or filter.|වෙනත් සෙවුමක් හෝ පෙරහනක් භාවිත කරන්න."
            : addLabels[k],
        ))
  );
}
function rowView(k, r) {
  const days = r.due
    ? (Date.parse(r.due) - Date.parse(localDay())) / 86400000
    : Infinity;
  const dueFlag =
    k === "tasks" && r.status !== "Completed" && days <= 2
      ? `<span class="flag ${days < 0 ? "overdue" : "soon"}">${title(days < 0 ? "Overdue|කල් ඉකුත්" : "Due soon|ළඟදීම නියමිතයි")}</span>`
      : "";
  const flags =
    k === "tasks"
      ? `<span class="record-flags"><span class="flag ${r.priority === "High" ? "high" : ""}">${title(priorities.find((s) => en(s) === r.priority))}</span>${dueFlag}</span>`
      : "";
  const descriptors = [r.category, r.status]
    .filter(Boolean)
    .map((v) =>
      t(
        [
          ...categories,
          ...statuses,
          ...priorities,
          ...docTypes,
          ...instTypes,
        ].find((s) => en(s) === v) || v,
      ),
    );
  return `<div class="row"><button class="row-main" data-action="detail:${k}:${esc(r.id)}">${r.photo ? `<img class="thumb" src="${esc(r.photo)}" alt="">` : badge(sections[k]?.[0] || "users-round", sections[k]?.[3] || "sage", 20)}<span><strong>${esc(r.name)}</strong><small>${esc([...descriptors, r.due, r.phone, r.nic, ...(r.subsidies || []).map((v) => t(subsidies.find((s) => en(s) === v)))].filter(Boolean).join(" · "))}</small>${flags}</span></button>${k === "contacts" && r.phone ? `<a class="icon-btn" aria-label="${title("Call|අමතන්න")}" href="tel:${esc(r.phone.replace(/[^+0-9]/g, ""))}">${icon("phone", 18)}</a>` : ""}${icon("chevron-right", 16)}</div>`;
}
function registry() {
  const q = query.trim().toLowerCase(),
    rows = db.state.registry.filter((r) =>
      Object.values(r).some((v) => String(v).toLowerCase().includes(q)),
    );
  return (
    heading(
      "registry",
      btn("sync", "Update data|දත්ත යාවත්කාලීන කරන්න", "refresh-cw", "primary"),
    ) +
    `<section class="panel info"><p>${title("After editing the electoral register in Google Sheets, select Update data.|ඡන්ද නාම ලේඛනයෙහි අවශ්‍ය වෙනස්කම් සිදු කිරීමෙන් පසු “Update Data” බොත්තම ක්ලික් කරන්න.")}</p>${db.state.prefs.sheetId ? `<a class="text-link" target="_blank" rel="noopener" href="https://docs.google.com/spreadsheets/d/${encodeURIComponent(db.state.prefs.sheetId)}/edit">${title("Open Google Sheet|Google පත්‍රය විවෘත කරන්න")} ${icon("external-link", 15)}</a>` : btn("google-config", "Configure sheet|පත්‍රය සකසන්න", "settings")}<div class="registry-tools">${btn("importregistry", "Import authorized CSV|අවසර ලත් CSV ආයාත කරන්න", "upload")}${btn("csvtemplate", "CSV template|CSV ආකෘතිය", "download")}</div>${db.state.prefs.lastSync ? `<small>${title("Last updated|අවසන් යාවත්කාලීනය")} · ${esc(dateText(db.state.prefs.lastSync))} · ${esc(db.state.prefs.registrySource || "Google Sheets")}</small>` : ""}</section><label class="search">${icon("search")}<input type="search" id="search" list="past-searches" value="${esc(query)}" placeholder="${title("Search name, NIC or phone|නම, හැඳුනුම්පත් හෝ දුරකථන අංකය සොයන්න")}"></label>${hints()}<div class="table-wrap panel"><table><thead><tr>${["Elector ID|ඡන්ද හිමි අංකය", "Name|නම", "NIC|හැඳුනුම්පත", "Phone|දුරකථනය", "Address|ලිපිනය"].map((l) => "<th>" + title(l) + "</th>").join("")}</tr></thead><tbody>${rows
      .slice(0, limit)
      .map(
        (r) =>
          '<tr><td><button class="text-link" data-action="elector" data-elector="' +
          esc(r.electorid) +
          '">' +
          esc(r.electorid) +
          "</button></td>" +
          [
            (lang === "si" && r.namesinhala) || r.fullname,
            r.nic,
            r.phone,
            r.address,
          ]
            .map((v) => "<td>" + esc(v || "—") + "</td>")
            .join("") +
          "</tr>",
      )
      .join(
        "",
      )}</tbody></table>${rows.length ? "" : empty("book-open", "No electoral records|ඡන්ද හිමි වාර්තා නොමැත")}</div>${rows.length > limit ? btn("more", "Show more|තවත් බලන්න") : ""}`
  );
}
export function render() {
  const k = route(),
    p = db.state.prefs;
  document.body.dataset.theme = p.theme;
  document.body.dataset.size = p.size;
  document.body.dataset.density = p.density;
  if (exists && !db.user) {
    home.innerHTML = `<main class="lock-screen">${brand()}${badge("lock-keyhole", "sage", 28)}<h1>${title("Workspace locked|වැඩබිම අගුළු දමා ඇත")}</h1>${btn("login", "Unlock workspace|වැඩබිම විවෘත කරන්න", "key-round", "primary")}${btn("lang", lang === "si" ? "English" : "සිංහල", "globe")}</main>`;
    return;
  }
  const view = () =>
    ({
      dashboard,
      requests: () => requestPage(query, filter, limit),
      statistics: stats,
      institutions: institution,
      contacts: () => records("contacts"),
      tasks: () => records("tasks"),
      documents: () => records("documents"),
      registry,
      settings: settingsPage,
      help: helpPage,
    })[k]();
  home.innerHTML =
    nav() +
    `<div class="shell" ${drawer ? "inert" : ""}>${header()}<main tabindex="-1">${view()}</main><footer class="app-foot"><span>eGrama</span> · ${title("Division workspace|වසම් වැඩබිම")}<span class="push">${icon("hard-drive", 13)} ${title("On-device storage|උපාංගයේ ගබඩාව")}</span></footer></div>${mobileNav()}`;
}
function resetFilters() {
  query = "";
  filter = "";
  selectedSubs = [];
  limit = 50;
}
window.addEventListener("hashchange", () => {
  drawer = false;
  activeTab = location.hash === "#statistics/people" ? "people" : "";
  resetFilters();
  loadFilters();
  if (modal.open) close();
  render();
  home.querySelector("main")?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
});
function filterKey() {
  return route() + "-" + (activeTab || "main");
}
function loadFilters() {
  if (location.hash === "#tasks/open") {
    filter = "open";
    selectedSubs = [];
    return;
  }
  const saved = db.state.prefs.filters?.[filterKey()] || {};
  filter = saved.filter || "";
  selectedSubs = saved.subsidies || [];
}
async function saveFilters() {
  if (!db.user) return;
  const key = filterKey(),
    value = { filter, subsidies: selectedSubs.slice() };
  await db.change((s) => {
    s.prefs.filters = { ...s.prefs.filters, [key]: value };
  });
}
document.addEventListener("compositionend", (e) => {
  if (e.target.id === "search") {
    query = e.target.value;
    limit = 50;
    refreshSearch();
  }
});
function refreshSearch() {
  const el = document.querySelector("#search"),
    pos = el?.selectionStart;
  render();
  const next = document.querySelector("#search");
  if (el && next) {
    next.focus();
    next.setSelectionRange(pos, pos);
  }
}
document.addEventListener("input", (e) => {
  if (e.target.id === "search" && !e.isComposing) {
    query = e.target.value;
    limit = 50;
    refreshSearch();
  }
});
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Enter" &&
    e.target.id === "search" &&
    db.user &&
    query.trim()
  ) {
    const key = filterKey(),
      q = query.trim();
    db.change((s) => {
      const h = (s.prefs.searchHistory ||= {});
      h[key] = [q, ...(h[key] || []).filter((v) => v !== q)].slice(0, 8);
    }).catch(fail);
    e.target.blur();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "filter") {
    if (location.hash === "#tasks/open")
      history.replaceState(null, "", "#tasks");
    filter = e.target.value;
    limit = 50;
    saveFilters().catch(fail);
    render();
  }
  if (e.target.name === "subfilter") {
    selectedSubs = [
      ...document.querySelectorAll("[name=subfilter]:checked"),
    ].map((i) => i.value);
    saveFilters().catch(fail);
    render();
  }
});
async function editProfile() {
  const p = db.state.profile,
    isNew = !db.user;
  if (!isNew && db.user.role !== "admin")
    throw Error("Administrator access required|පරිපාලක ප්‍රවේශය අවශ්‍යයි");
  directory ??= await fetch("./assets/divisions.json").then((r) => {
    if (!r.ok) throw Error("Division directory unavailable");
    return r.json();
  });
  let pcode = p.pcode || "";
  const search =
    field(
      "lookup",
      "Find a GN division by name or P-code|නම හෝ P-code මඟින් වසම සොයන්න",
      "",
      "search",
      'autocomplete="off" placeholder="Colombo / කොළඹ / LK…"',
    ) + '<div id="matches"></div>';
  show(
    isNew
      ? "Set up division|වසම සකසන්න"
      : "Edit division profile|වසම් පැතිකඩ සංස්කරණය",
    search +
      `<div class="form-grid">${profileFields.map(([k, l, tp]) => field(k, l, p[k], tp)).join("")}${field("photo", "Officer photo|නිලධාරියාගේ ඡායාරූපය", "", "file", 'accept="image/*"')}</div>` +
      (isNew
        ? `<h3>${title("Protect this workspace|වැඩබිම ආරක්ෂා කරන්න")}</h3><p class="muted">${title("Remember your password. It unlocks encrypted records on this device.|මෙම උපාංගයේ සංකේතනය කළ වාර්තා විවෘත කිරීමට මුරපදය මතක තබා ගන්න.")}</p>${field("username", "Username|පරිශීලක නාමය", "", "required", 'autocomplete="username"')}${field("password", "Password (at least 10 characters)|මුරපදය (අවම අක්ෂර 10)", "", "password", 'required minlength="10" autocomplete="new-password"')}${field("confirm", "Confirm password|මුරපදය තහවුරු කරන්න", "", "password", 'required autocomplete="new-password"')}`
        : ""),
    async (f) => {
      const value = Object.fromEntries(
        profileFields.map(([k]) => [k, String(f.get(k) || "").trim()]),
      );
      if (profileFields.some(([k, , tp]) => tp === "required" && !value[k]))
        throw Error(
          "Complete all required fields|අවශ්‍ය සියලු තොරතුරු ඇතුළත් කරන්න",
        );
      value.pcode = pcode;
      const identityChanged =
        !isNew &&
        (p.number !== value.number ||
          p.division !== value.division ||
          p.secretariat !== value.secretariat);
      value.photo =
        (await attachment(f.get("photo"), "photo")) || p.photo || "";
      if (isNew) {
        if (f.get("password") !== f.get("confirm"))
          throw Error("Passwords do not match|මුරපද නොගැළපේ");
        const username = f.get("username").trim();
        if (!username)
          throw Error("Enter a username|පරිශීලක නාමයක් ඇතුළත් කරන්න");
        await db.setup(username, f.get("password"), value);
        exists = true;
        navigator.storage?.persist?.().catch(() => {});
      } else if (identityChanged) {
        show(
          "Confirm division correction|වසම් තොරතුරු නිවැරදි කිරීම තහවුරු කරන්න",
          `<p>${esc(p.division)} (${esc(p.number)}) → ${esc(value.division)} (${esc(value.number)})</p><p>${title("Existing field records will use the corrected profile. The electoral register must be imported again for the corrected division.|පවතින රාජකාරි වාර්තාවලට නව පැතිකඩ යෙදේ. නිවැරදි කළ වසම සඳහා ඡන්ද නාම ලේඛනය නැවත ආයාත කළ යුතුය.")}</p>`,
          async () => {
            await db.change((s) => {
              s.profile = value;
              s.registry = [];
              delete s.prefs.lastSync;
            });
            render();
          },
          "Confirm correction|නිවැරදි කිරීම තහවුරු කරන්න",
        );
        return;
      } else
        await db.change((s) => {
          s.profile = value;
        });
      close();
      render();
      toast("Division profile saved|වසම් පැතිකඩ සුරකින ලදී");
      if (returnAction) {
        const next = returnAction;
        returnAction = null;
        await dispatch(next);
      } else profile();
    },
  );
  const lookup = modal.querySelector("[name=lookup]"),
    matches = modal.querySelector("#matches");
  lookup.oninput = () => {
    const q = lookup.value.toLowerCase().trim();
    const found = q
      ? directory[1]
          .filter((row) =>
            row.slice(0, 3).some((c) =>
              String(c || "")
                .toLowerCase()
                .includes(q),
            ),
          )
          .slice(0, 12)
      : [];
    matches.innerHTML = found
      .map(
        (row) =>
          `<button type="button" class="lookup" data-code="${esc(row[2])}"><b>${esc((lang === "si" && row[1]) || row[0] || t("Name unavailable|නම ලබාගත නොහැක"))}</b><small>${esc(directory[0][row[3]][0])} · ${esc(row[2])}</small></button>`,
      )
      .join("");
  };
  matches.onclick = (e) => {
    const b = e.target.closest("[data-code]");
    if (!b) return;
    const row = directory[1].find((r) => r[2] === b.dataset.code),
      area = directory[0][row[3]],
      si = lang === "si";
    const values = {
      division: (si && row[1]) || row[0] || "",
      secretariat: (si && area[1]) || area[0],
      district: (si && area[3]) || area[2],
      province: (si && area[5]) || area[4],
      number: row[4] || "",
    };
    for (const [k, v] of Object.entries(values))
      modal.querySelector("[name=" + k + "]").value = v;
    pcode = row[2];
    lookup.value = row[2];
    matches.innerHTML = "";
    modal
      .querySelector(values.division ? "[name=number]" : "[name=division]")
      .focus();
  };
  for (const name of ["division", "district", "secretariat", "province"])
    modal.querySelector("[name=" + name + "]").addEventListener("input", () => {
      pcode = "";
    });
  if (isNew) {
    const form = modal.querySelector("form"),
      body = form.querySelector(".dialog-body"),
      footer = form.querySelector("footer");
    const step = document.createElement("p");
    step.className = "eyebrow";
    body.prepend(step);
    const stage1 = [
      lookup.closest("label"),
      matches,
      ...profileFields
        .slice(0, 5)
        .map(([k]) => form.elements[k].closest("label")),
    ];
    const stage2 = [
      ...profileFields.slice(5).map(([k]) => form.elements[k].closest("label")),
      form.elements.photo.closest("label"),
      body.querySelector("h3"),
      body.querySelector(".muted"),
      ...["username", "password", "confirm"].map((k) =>
        form.elements[k].closest("label"),
      ),
    ];
    const next = document.createElement("button"),
      back = document.createElement("button");
    next.type = back.type = "button";
    next.className = "primary";
    back.className = "secondary";
    next.textContent = t("Continue|ඉදිරියට");
    back.textContent = t("Back|ආපසු");
    footer.prepend(back);
    footer.append(next);
    function stage(n) {
      for (const el of stage1) el.hidden = n !== 1;
      for (const el of stage2) el.hidden = n !== 2;
      next.hidden = n !== 1;
      back.hidden = n !== 2;
      footer.querySelector("[type=submit]").hidden = n !== 2;
      step.textContent =
        n === 1
          ? t("1 of 2 · Division details|1 / 2 · වසමේ තොරතුරු")
          : t("2 of 2 · Officer and account|2 / 2 · නිලධාරියා සහ ගිණුම");
      modal.scrollTop = 0;
    }
    next.onclick = () => {
      for (const [k] of profileFields.slice(0, 5))
        if (!form.elements[k].reportValidity()) return;
      stage(2);
      form.elements.officer.focus();
    };
    back.onclick = () => stage(1);
    form.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !next.hidden && e.target.tagName === "INPUT") {
        e.preventDefault();
        next.click();
      }
    });
    stage(1);
  }
}
function profile() {
  if (!db.user) return editProfile();
  const p = db.state.profile;
  show(
    labels.profile,
    `${p.photo ? `<img class="portrait" alt="" src="${esc(p.photo)}">` : ""}<dl class="details">${profileFields
      .filter(([k]) => p[k])
      .map(([k, l]) => `<div><dt>${title(l)}</dt><dd>${esc(p[k])}</dd></div>`)
      .join(
        "",
      )}</dl><div class="actions">${db.user.role === "admin" ? btn("editprofile", "Edit profile|පැතිකඩ සංස්කරණය", "pencil") : ""}${btn("close", "Enter workspace|වැඩබිමට පිවිසෙන්න", "arrow-right", "primary")}</div>`,
  );
}
async function login() {
  const env = await db.inspect();
  show(
    "Unlock workspace|වැඩබිම විවෘත කරන්න",
    `<label class="field"><span>${title("Username|පරිශීලක නාමය")}</span><select name="username">${env.accounts.map((a) => `<option>${esc(a.name)}</option>`).join("")}</select></label>${field("password", "Password or configured PIN|මුරපදය හෝ සකසා ඇති PIN අංකය", "", "password", 'required autocomplete="current-password"')}${env.accounts.some((a) => a.biometric) ? btn("biologin", "Use device authentication|උපාංග සත්‍යාපනය භාවිත කරන්න", "key-round") : ""}`,
    async (f) => {
      const a = env.accounts.find((a) => a.name === f.get("username")),
        pw = f.get("password");
      try {
        await db.unlock(a.name, pw);
      } catch (e) {
        if (!a.pin) throw e;
        await db.unlock(a.name, pw, "pin");
      }
      await db.rememberSession();
      loadFilters();
      elapsed = Date.now();
      render();
    },
    "Unlock|විවෘත කරන්න",
  );
}
const names = {
  name: "Name|නම",
  nameSinhala: "Sinhala name|සිංහල නම",
  phone: "Phone|දුරකථනය",
  email: "Email|විද්‍යුත් තැපෑල",
  address: "Address|ලිපිනය",
  household: "Household reference|ගෘහ ඒකක යොමු අංකය",
  nic: "National identity number|ජාතික හැඳුනුම්පත් අංකය",
  gender: "Gender|ස්ත්‍රී පුරුෂ භාවය",
  birth: "Date of birth|උපන් දිනය",
  position: "Position|තනතුර",
  division: "Division|වසම",
  description: "Description|විස්තරය",
  due: "Due date|නියමිත දිනය",
  reminder: "Reminder (device time)|මතක් කිරීම (උපාංග වේලාව)",
  priority: "Priority|ප්‍රමුඛතාව",
  category: "Category|කාණ්ඩය",
  status: "Status|තත්ත්වය",
  department: "Department|අංශය",
  posted: "Entry date|සටහන් කළ දිනය",
  count: "Count|ගණන",
  subsidies: "Subsidies|සහනාධාර",
};
function recordForm(k, id) {
  const list = collection(k),
    old = db.state[list].find((x) => x.id === id) || {},
    f = (n, tp = "text", attrs = "") => field(n, names[n], old[n], tp, attrs);
  const controls = {
    people: () =>
      f("name", "required") +
      f("nameSinhala") +
      f(
        "nic",
        "text",
        'pattern="([0-9]{9}[VvXx]|[0-9]{12})" placeholder="123456789V / 200012345678"',
      ) +
      f("phone", "tel") +
      f("birth", "date", 'max="' + localDay() + '"') +
      f("gender", [
        "Unspecified|සඳහන් කර නැත",
        "Male|පුරුෂ",
        "Female|ස්ත්‍රී",
        "Other|වෙනත්",
      ]) +
      f("household") +
      f("address", "textarea") +
      `<fieldset><legend>${title(names.subsidies)}</legend>${checks("subsidies", subsidies, old.subsidies)}</fieldset>`,
    contacts: () =>
      f("name", "required") +
      f("category", categories) +
      f("position") +
      f("division") +
      f("phone", "tel", "required") +
      f("email", "email"),
    tasks: () =>
      field("name", "Task title|කාර්යයේ මාතෘකාව", old.name, "required") +
      f("description", "textarea") +
      f("due", "date", "required") +
      f("reminder", "datetime-local") +
      f("status", statuses) +
      f("priority", priorities) +
      f("category"),
    documents: () =>
      field("name", "Document title|ලේඛනයේ නම", old.name, "required") +
      f("category", docTypes) +
      field(
        "file",
        "PDF file (max. 20 MB)|PDF ගොනුව (උපරිම 20 MB)",
        "",
        "file",
        'accept="application/pdf,.pdf" ' +
          (old.file || old.asset ? "" : "required"),
      ),
    institutions: () =>
      field("name", "Entry title|සටහනේ මාතෘකාව", old.name, "required") +
      f("category", instTypes) +
      f("department") +
      f("description", "textarea") +
      f("count", "number", 'min="0" step="1"') +
      f("posted", "date") +
      f("status", ["Active|සක්‍රිය", "Closed|වසා ඇත"]),
  };
  show(
    id ? "Edit entry|සටහන සංස්කරණය" : addLabels[k],
    controls[k]() +
      (["tasks", "contacts"].includes(k)
        ? field(
            "photo",
            "Attach or take a photo|ඡායාරූපයක් එක් කරන්න",
            "",
            "file",
            'accept="image/*"',
          )
        : ""),
    async (fd) => {
      const row = {
        ...old,
        ...readFields(fd),
        id: id || crypto.randomUUID(),
        updated: new Date().toISOString(),
      };
      if (!row.name)
        throw Error("Enter a name or title|නම හෝ මාතෘකාව ඇතුළත් කරන්න");
      if (k === "people") {
        row.subsidies = fd.getAll("subsidies");
        row.nic = row.nic.toUpperCase();
      }
      if (k === "documents") {
        row.file = (await attachment(fd.get("file"), "pdf")) || old.file;
        row.filename = fd.get("file")?.name || old.filename;
      }
      if (fd.has("photo"))
        row.photo =
          (await attachment(fd.get("photo"), "photo")) || old.photo || "";
      if (k === "tasks" && row.reminder !== old.reminder) delete row.notified;
      await db.change((s) => {
        if (
          k === "people" &&
          row.nic &&
          s.people.some((r) => r.id !== id && r.nic === row.nic)
        )
          throw Error(
            "This NIC already exists|මෙම හැඳුනුම්පත් අංකය දැනටමත් ඇත",
          );
        if (id) s[list] = s[list].map((r) => (r.id === id ? row : r));
        else s[list].unshift(row);
      });
      render();
      toast("Record saved|වාර්තාව සුරකින ලදී");
    },
  );
  if (k === "tasks") {
    const due = modal.querySelector("[name=due]"),
      rem = modal.querySelector("[name=reminder]");
    due.onchange = () => {
      if (!rem.value && db.state.prefs.alerts)
        rem.value = due.value + "T" + db.state.prefs.reminder;
    };
  }
}
function detail(k, id) {
  const r = db.state[collection(k)].find((r) => r.id === id);
  if (!r) return;
  const translate = (v) =>
    t(
      [
        ...categories,
        ...docTypes,
        ...statuses,
        ...priorities,
        ...instTypes,
        ...subsidies,
        "Male|පුරුෂ",
        "Female|ස්ත්‍රී",
        "Other|වෙනත්",
        "Unspecified|සඳහන් කර නැත",
        "Active|සක්‍රිය",
        "Closed|වසා ඇත",
      ].find((s) => en(s) === v) || v,
    );
  const items = Object.entries(r).filter(
    ([key, val]) => key !== "name" && names[key] && val?.length,
  );
  show(
    labels[k],
    `<h2 class="record-name">${esc(r.name)}</h2>${r.photo ? `<img class="portrait" src="${esc(r.photo)}" alt="">` : ""}<dl class="details">${items.map(([key, v]) => `<div><dt>${title(names[key])}</dt><dd>${esc(Array.isArray(v) ? v.map(translate).join(", ") : ["gender", "category", "status", "priority"].includes(key) ? translate(v) : v)}</dd></div>`).join("")}</dl><div class="actions">${btn("edit:" + k + ":" + id, "Edit|සංස්කරණය", "pencil")}${btn("remove:" + k + ":" + id, "Delete|මකන්න", "trash-2", "danger")}${k === "people" ? btn("newrequest:" + id, newRequest, "clipboard-list", "primary") : ""}${k === "documents" ? btn("pdf:" + id, "Open PDF|PDF විවෘත කරන්න", "file-text", "primary") : ""}${k === "tasks" && r.status !== "Completed" ? btn("done:" + id, "Mark complete|සම්පූර්ණ ලෙස සලකුණු කරන්න", "check", "primary") : ""}${k === "contacts" ? `<a class="primary" href="tel:${esc(r.phone.replace(/[^+0-9]/g, ""))}">${icon("phone", 16)}${title("Call|අමතන්න")}</a>` : ""}</div>`,
  );
}
function editStats(group) {
  const groups = statGroups[group][1];
  show(
    statGroups[group][0],
    Object.entries(groups)
      .map(
        ([g, fields]) =>
          `<h3>${title(g)}</h3><div class="form-grid">${fields.map((l) => field(en(l), l, db.state.stats[en(l)] ?? "", "number", 'min="0" step="' + (en(l).includes("(acres)") ? "any" : "1") + '"')).join("")}</div>`,
      )
      .join(""),
    async (f) => {
      await db.change((s) => {
        for (const [k, v] of f) {
          if (v === "") delete s.stats[k];
          else s.stats[k] = Number(v);
        }
      });
      render();
    },
  );
}
let pdfUrl;
async function viewPDF(id) {
  const r = db.state.docs.find((r) => r.id === id);
  if (!r) return;
  const blob = await (await fetch(await db.readPDF(r))).blob();
  if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  pdfUrl = URL.createObjectURL(blob);
  await db.change((s) => {
    s.docs.find((x) => x.id === id).lastViewed = new Date().toISOString();
  });
  render();
  show(
    "PDF document|PDF ලේඛනය",
    `<h3>${esc(r.name)}</h3><object class="pdf" data="${pdfUrl}" type="application/pdf"><p>${title("Use Open PDF to read this document.|මෙම ලේඛනය කියවීමට PDF විවෘත කරන්න.")}</p></object><div class="actions"><a class="secondary" href="${pdfUrl}" target="_blank" rel="noopener">${title("Open PDF|PDF විවෘත කරන්න")}</a><a class="primary" href="${pdfUrl}" download="${esc(r.filename || "document.pdf")}">${icon("download", 16)} ${title("Download|බාගන්න")}</a></div>`,
  );
}
function lockApp() {
  query = "";
  filter = "";
  selectedSubs = [];
  activeTab = "";
  if (modal.open) close();
  if (pdfUrl) {
    URL.revokeObjectURL(pdfUrl);
    pdfUrl = null;
  }
  googleApi.disconnect();
  db.forgetSession().catch(() => {});
  db.lock();
  returnAction = null;
  document.querySelector("#toast").textContent = "";
  render();
}
async function dispatch(action) {
  const [cmd, k, id] = action.split(":");
  if (cmd === "close") {
    returnAction = null;
    return close();
  }
  if (cmd === "lang") {
    setLang(lang === "si" ? "en" : "si");
    return render();
  }
  if (cmd === "finder") return finder();
  if (cmd === "dutyguide") return dutyGuide();
  if (cmd === "queue") {
    queueMode = k;
    return render();
  }
  if (cmd === "reqfilter") {
    filter = k;
    limit = 50;
    saveFilters().catch(fail);
    return render();
  }
  if (cmd === "menu") {
    drawer = !drawer;
    render();
    document.querySelector(drawer ? ".close-menu" : ".mobile")?.focus();
    return;
  }
  if (cmd === "login") return login();
  if (cmd === "biologin") {
    await biometricLogin(modal.querySelector("[name=username]").value);
    await db.rememberSession();
    close();
    elapsed = Date.now();
    return render();
  }
  if (cmd === "tab") {
    activeTab = k;
    resetFilters();
    loadFilters();
    return render();
  }
  if (cmd === "more") {
    limit += 100;
    return render();
  }
  if (cmd === "csvtemplate") {
    download(
      new Blob(
        [
          "\ufeffelectorID,fullName,nameSinhala,address,gender,dateOfBirth,age,nic,phone,divisionNumber\r\n",
        ],
        { type: "text/csv;charset=utf-8" },
      ),
      "eGrama-electoral-template.csv",
    );
    return;
  }
  if (cmd === "profile") return profile();
  if (cmd === "install") {
    if (installedPrompt) {
      await installedPrompt.prompt();
      installedPrompt = null;
    } else
      show(
        "Install eGrama|eGrama ස්ථාපනය",
        `<p>${title("Open the browser menu and choose Install app or Add to Home Screen. On iPhone, use Safari’s Share menu.|බ්‍රවුසර මෙනුවෙන් Install app හෝ Add to Home Screen තෝරන්න. iPhone සඳහා Safari හි Share මෙනුව භාවිත කරන්න.")}</p>`,
      );
    return;
  }
  if (!db.user) {
    returnAction = action;
    return exists ? login() : editProfile();
  }
  if (cmd === "newrequest") return requestForm(null, k, render);
  if (cmd === "requestedit") return requestForm(k, null, render);
  if (cmd === "requestdetail") return requestDetail(k);
  if (cmd === "log") return logActivity(k, render);
  if (cmd === "lock") return lockApp();
  if (cmd === "editprofile") return editProfile();
  if (cmd === "editstats") return editStats(k);
  if (cmd === "add" || cmd === "edit") return recordForm(k, id);
  if (cmd === "detail") return detail(k, id);
  if (cmd === "pdf") return viewPDF(k);
  if (cmd === "done") {
    await db.change((s) => {
      s.tasks.find((r) => r.id === k).status = "Completed";
    });
    close();
    render();
    return;
  }
  if (cmd === "remove") {
    const list = collection(k),
      r = db.state[list].find((x) => x.id === id);
    show(
      "Delete entry?|සටහන මකන්නද?",
      `<p>${esc(r.name)}</p>`,
      async () => {
        await db.change((s) => {
          s[list] = s[list].filter((x) => x.id !== id);
        });
        render();
      },
      "Delete permanently|ස්ථිරවම මකන්න",
    );
    return;
  }
  return manage(action, render);
}
document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-action]");
  if (!el || el.disabled) return;
  try {
    if (el.dataset.action === "elector") {
      const record = db.state.registry.find(
        (r) => r.electorid === el.dataset.elector,
      );
      const headers = {
        electorid: "Elector ID|ඡන්ද හිමි අංකය",
        fullname: names.name,
        namesinhala: names.nameSinhala,
        gender: names.gender,
        address: names.address,
        dateofbirth: names.birth,
        age: "Age|වයස",
        nic: names.nic,
        phone: names.phone,
        divisionnumber: profileFields[1][1],
      };
      return show(
        sections.registry[1],
        `<dl class="details">${Object.entries(headers)
          .filter(([key]) => record[key])
          .map(
            ([key, l]) =>
              `<div><dt>${title(l)}</dt><dd>${esc(record[key])}</dd></div>`,
          )
          .join("")}</dl>`,
      );
    }
    await dispatch(el.dataset.action);
  } catch (err) {
    fail(err);
  }
});
for (const ev of ["pointerdown", "keydown"])
  document.addEventListener(
    ev,
    () => {
      if (
        db.user &&
        db.state.prefs.autoLock !== false &&
        Date.now() - elapsed > Number(db.state.prefs.timeout) * 60000
      ) {
        lockApp();
      }
      elapsed = Date.now();
      db.touchSession();
    },
    true,
  );
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installedPrompt = e;
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && db.user && db.state.prefs.lockHidden) lockApp();
});
setInterval(async () => {
  if (!db.user) return;
  if (
    db.state.prefs.autoLock !== false &&
    Date.now() - elapsed >= Number(db.state.prefs.timeout) * 60000
  ) {
    lockApp();
    return;
  }
  try {
    await background(render);
  } catch (e) {
    fail(e);
  }
}, 15000);
loadFilters();
render();
if (
  matchMedia("(display-mode: standalone)").matches &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const launch = document.createElement("section");
  launch.className = "launch-screen";
  launch.innerHTML = `<img src="./assets/icon-192.png" alt=""><div><h1>eGrama</h1><small>${title(locationCaption)}</small></div><button type="button">${title("Enter workspace|වැඩබිමට පිවිසෙන්න")}</button>`;
  document.body.append(launch);
  launch.querySelector("button").onclick = () => launch.remove();
  setTimeout(() => launch.remove(), 3500);
}
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() =>
      toast(
        "Offline setup failed. Reload while online.|නොබැඳි සැකසුම අසාර්ථකයි. සබැඳිව නැවත පූරණය කරන්න.",
      ),
    );
