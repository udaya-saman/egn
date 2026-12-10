import * as db from "./store.js";
import {
  btn,
  field,
  title,
  t,
  en,
  esc,
  icon,
  localDay,
  dateText,
  readFields,
  show,
  modal,
} from "./ui.js";

const serviceMinute =
  "https://documents.gov.lk/view/extra-gazettes/2024/8/2395-49_E.pdf#page=2";
const mfa = "https://www.mfa.gov.lk/grama-niladari-certificates";
export const duties = [
  [
    "Residence confirmation|පදිංචිය තහවුරු කිරීම",
    "For a GN certificate submitted for foreign affairs attestation, record the residence details checked and follow the Ministry’s DS 4 and stamp instructions.|විදේශ කටයුතු අමාත්‍යාංශයේ සහතික කිරීම සඳහා පදිංචිය පරීක්ෂා කළ විස්තර සටහන් කර DS 4 සහ මුද්‍රා පිළිබඳ උපදෙස් අනුගමනය කරන්න.",
    mfa,
    "Ministry of Foreign Affairs|විදේශ කටයුතු අමාත්‍යාංශය",
  ],
  [
    "Dependent confirmation|යැපෙන්නන් තහවුරු කිරීම",
    "Record the dependent details checked. For foreign affairs attestation, consult the Ministry’s GN certificate instructions.|පරීක්ෂා කළ යැපෙන්නන්ගේ විස්තර සටහන් කරන්න. විදේශ කටයුතු අමාත්‍යාංශයේ සහතික කිරීම සඳහා එහි උපදෙස් බලන්න.",
    mfa,
    "Ministry of Foreign Affairs|විදේශ කටයුතු අමාත්‍යාංශය",
  ],
  [
    "Home birth notification|නිවසේ උපතක් දැනුම් දීම",
    "For a birth at home, the Registrar General’s Department asks that the GN be notified within seven days of birth. Track the B23 report sent to the registrar for the place of birth. The registrar registers the birth.|නිවසේ උපතක් සිදු වූ දින සිට දින හතක් තුළ ග්‍රාම නිලධාරියාට දැනුම් දිය යුතු බව රෙජිස්ට්‍රාර් ජනරාල් දෙපාර්තමේන්තුව දක්වයි. උපත සිදු වූ ප්‍රදේශයේ රෙජිස්ට්‍රාර් වෙත යවන B23 වාර්තාව සටහන් කරන්න. උපත ලියාපදිංචි කරන්නේ රෙජිස්ට්‍රාර්වරයාය.",
    "https://www.rgd.gov.lk/web/index.php/en/component/content/article/birth-registration?Itemid=135&catid=10%3Abirth",
    "Registrar General’s Department|රෙජිස්ට්‍රාර් ජනරාල් දෙපාර්තමේන්තුව",
  ],
  [
    "Home death notification|නිවසේ මරණයක් දැනුම් දීම",
    "For a death at home, the Registrar General’s Department asks that the GN be notified within five days. Track the B24 report to the registrar for the place of death. Refer cases subject to an inquest through the applicable official procedure.|නිවසේ මරණයකදී දින පහක් තුළ ග්‍රාම නිලධාරියාට දැනුම් දිය යුතු බව රෙජිස්ට්‍රාර් ජනරාල් දෙපාර්තමේන්තුව දක්වයි. මරණය සිදු වූ ප්‍රදේශයේ රෙජිස්ට්‍රාර් වෙත යවන B24 වාර්තාව සටහන් කරන්න. මරණ පරීක්ෂණයකට යටත් සිද්ධි සඳහා අදාළ නිල ක්‍රමවේදය භාවිත කරන්න.",
    "https://www.rgd.gov.lk/web/index.php?Itemid=244&id=46&lang=en&option=com_content&view=article",
    "Registrar General’s Department|රෙජිස්ට්‍රාර් ජනරාල් දෙපාර්තමේන්තුව",
  ],
  [
    "Civil administration referral|සිවිල් පරිපාලන යොමු කිරීම",
    "Record an administrative matter, the action taken within the officer’s assignment and the receiving authority. Follow the Divisional Secretary’s directions.|පරිපාලන කරුණ, පවරා ඇති රාජකාරිය තුළ ගත් ක්‍රියාමාර්ග සහ යොමු කළ බලධාරියා සටහන් කරන්න. ප්‍රාදේශීය ලේකම්ගේ උපදෙස් අනුගමනය කරන්න.",
    serviceMinute,
    "GN Service Minute, section 4|ග්‍රාම නිලධාරී සේවා ව්‍යවස්ථාවේ 4 වගන්තිය",
  ],
  [
    "NIC application support|හැඳුනුම්පත් අයදුම් සහාය",
    "For applicants using the GN route, record verification and referral for the Divisional Secretary’s countersignature. School and estate applicants have separate certifying routes.|ග්‍රාම නිලධාරී මාර්ගයෙන් එන අයදුම්පත් පරීක්ෂාව සහ ප්‍රාදේශීය ලේකම්ගේ ප්‍රතිඅත්සන සඳහා යොමු කිරීම සටහන් කරන්න. පාසල් හා වතු අයදුම්කරුවන්ට වෙනත් මාර්ග තිබේ.",
    "https://drp.gov.lk/en/normal.php",
    "Department for Registration of Persons|පුද්ගලයන් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව",
  ],
  [
    "Electoral enumeration|ඡන්ද හිමි ගණන් ගැනීම",
    "Record household enumeration visits and follow-up for the relevant revision. Special enumerators may be assigned in urban areas. Registration decisions remain with the election authorities.|අදාළ සංශෝධනය සඳහා ගෘහ ඒකක ගණන් ගැනීමේ චාරිකා හා පසු විපරම් සටහන් කරන්න. නාගරික ප්‍රදේශවල විශේෂ ගණන් ගන්නන් පත් කළ හැක. ලියාපදිංචිය පිළිබඳ තීරණ මැතිවරණ බලධාරීන් සතුය.",
    "https://elections.gov.lk/en/voters/voters_registration_process_E.html",
    "Election Commission|මැතිවරණ කොමිෂන් සභාව",
  ],
  [
    "Income recommendation|ආදායම් නිර්දේශය",
    "Record the inquiry and the recommendation sent to the Divisional Secretary under the applicable office procedure. Check the local citizen charter for the service requested.|අදාළ කාර්යාල ක්‍රමවේදය අනුව විමර්ශනය හා ප්‍රාදේශීය ලේකම්ට යැවූ නිර්දේශය සටහන් කරන්න. ඉල්ලූ සේවාව සඳහා ප්‍රාදේශීය පුරවැසි ප්‍රඥප්තිය බලන්න.",
    "https://www.nawagaththegama.ds.gov.lk/index.php/en/",
    "Nawagaththegama DS citizen charter|නවගත්තේගම ප්‍රාදේශීය ලේකම් කාර්යාලය",
  ],
  [
    "State land inspection|රජයේ ඉඩම් පරීක්ෂාව",
    "For an assigned land inquiry, record the site visit and report destination. The Western Province guidance describes the GN inspection in a permit-to-grant process. Check the applicable provincial procedure.|පවරා ඇති ඉඩම් විමර්ශනයකදී ස්ථාන පරීක්ෂාව හා වාර්තාව යොමු කළ කාර්යාලය සටහන් කරන්න. බස්නාහිර පළාත් මාර්ගෝපදේශයේ බලපත්‍රයකින් දීමනා පත්‍රයක් ලබාගැනීමේ ක්‍රියාවලිය දක්වා ඇත. අදාළ පළාත් ක්‍රමවේදය බලන්න.",
    "https://landdept.wp.gov.lk/en/faq/",
    "Western Province Land Commissioner|බස්නාහිර පළාත් ඉඩම් කොමසාරිස්",
  ],
  [
    "Welfare referral|සුබසාධන යොමු කිරීම",
    "Record the need identified and the office handling the referral under the Divisional Secretary’s supervision.|හඳුනාගත් අවශ්‍යතාව හා ප්‍රාදේශීය ලේකම්ගේ අධීක්ෂණය යටතේ යොමු කළ කාර්යාලය සටහන් කරන්න.",
    serviceMinute,
    "GN Service Minute, section 4|ග්‍රාම නිලධාරී සේවා ව්‍යවස්ථාවේ 4 වගන්තිය",
  ],
  [
    "Development monitoring|සංවර්ධන අධීක්ෂණය",
    "Record a local development need, visit or programme follow-up and the coordinating institution.|ප්‍රදේශයේ සංවර්ධන අවශ්‍යතාව, චාරිකාව හෝ වැඩසටහනේ පසු විපරම සහ සම්බන්ධීකරණ ආයතනය සටහන් කරන්න.",
    serviceMinute,
    "GN Service Minute, section 4|ග්‍රාම නිලධාරී සේවා ව්‍යවස්ථාවේ 4 වගන්තිය",
  ],
  [
    "Disaster relief referral|ආපදා සහන යොමු කිරීම",
    "Record the affected location, observations and referral. Use the current National Disaster Relief Services Centre forms for the relevant assistance.|බලපෑමට ලක්වූ ස්ථානය, නිරීක්ෂණ හා යොමු කිරීම සටහන් කරන්න. අදාළ සහනාධාර වර්ගය සඳහා ජාතික ආපදා සහන සේවා මධ්‍යස්ථානයේ වත්මන් පෝරම භාවිත කරන්න.",
    "https://www.ndrsc.gov.lk/web/index.php?id=5&lang=en&option=com_phocadownload&view=category",
    "National Disaster Relief Services Centre|ජාතික ආපදා සහන සේවා මධ්‍යස්ථානය",
  ],
];
const types = duties.map((d) => d[0]);
const stages = [
  "Received|ලැබී ඇත",
  "In review|පරීක්ෂා කෙරේ",
  "Referred|යොමු කර ඇත",
  "Closed|අවසන්",
];
const activityTypes = [
  "Office note|කාර්යාල සටහන",
  "Field visit|ක්ෂේත්‍ර චාරිකාව",
  "Referral|යොමු කිරීම",
  "Outcome|ප්‍රතිඵලය",
];
const serviceLabel = (value) => types.find((l) => en(l) === value) || value;
const stageLabel = (value) => stages.find((l) => en(l) === value) || value;
export const requestLabel = "Service requests|සේවා ඉල්ලීම්";
export const newRequest = "New request|නව ඉල්ලීම";
const heading = "Duty guide|රාජකාරි මාර්ගෝපදේශය";
function source(duty) {
  return `<p>${title(duty[1])}</p><a class="text-link" target="_blank" rel="noopener" href="${esc(duty[2])}">${title(duty[3])} ${icon("external-link", 14)}</a>`;
}
export function dutyGuide() {
  show(
    heading,
    `<p class="muted">${title("Select a duty for the officer’s role and the official guidance.|නිලධාරියාගේ කාර්යභාරය සහ නිල උපදෙස් සඳහා රාජකාරියක් තෝරන්න.")}</p>${duties.map((d) => `<details class="duty"><summary>${title(d[0])}</summary>${source(d)}</details>`).join("")}`,
  );
}
const findRequest = (id) => db.state.requests.find((r) => r.id === id);
function nextReference(id, records) {
  const prefix = "EG-" + localDay().slice(0, 4) + "-",
    short = prefix + id.split("-")[0].toUpperCase();
  return records.some((r) => r.reference === short)
    ? prefix + id.toUpperCase()
    : short;
}
export function requestForm(id, residentId, render) {
  const item = id ? findRequest(id) : null;
  const resident = residentId
    ? db.state.people.find((r) => r.id === residentId)
    : null;
  const old = item || {};
  const body =
    field("category", "Service|සේවාව", old.category, types) +
    `<details class="duty compact-duty"><summary>${title(heading)}</summary><div id="service-advice"></div></details>` +
    field(
      "name",
      "Applicant, household or project|අයදුම්කරු, ගෘහ ඒකකය හෝ ව්‍යාපෘතිය",
      old.name || resident?.name,
      "required",
      'maxlength="160"',
    ) +
    `<div class="form-grid">${field("received", "Date received|ලැබුණු දිනය", old.received || localDay(), "date", 'required max="' + localDay() + '"')}${field("due", "Follow-up date|පසු විපරම් දිනය", old.due, "date")}</div>` +
    field(
      "occurred",
      "Date of birth or death|උපත හෝ මරණය සිදු වූ දිනය",
      old.occurred,
      "date",
      'max="' + localDay() + '"',
    ) +
    field(
      "location",
      "Address or site|ලිපිනය හෝ ස්ථානය",
      old.location || resident?.address,
    ) +
    field(
      "officeRef",
      "Office reference (if assigned)|කාර්යාල යොමු අංකය (ඇත්නම්)",
      old.officeRef,
    ) +
    field(
      "description",
      "Request details|ඉල්ලීමේ විස්තර",
      old.description,
      "textarea",
    ) +
    (id
      ? btn(
          "remove:requests:" + id,
          "Delete request|ඉල්ලීම මකන්න",
          "trash-2",
          "danger",
        )
      : "");
  show(
    id ? "Edit request|ඉල්ලීම සංස්කරණය" : newRequest,
    body,
    async (fd) => {
      const fields = readFields(fd);
      fields.occurred ||= "";
      if (fields.occurred > fields.received)
        throw Error(
          "The event cannot be after the notification date.|සිදුවීම දැනුම් දුන් දිනයට පසු විය නොහැක.",
        );
      if (!fields.name)
        throw Error(
          "Enter an applicant, household or project.|අයදුම්කරු, ගෘහ ඒකකය හෝ ව්‍යාපෘතිය ඇතුළත් කරන්න.",
        );
      if (fields.due && fields.due < fields.received)
        throw Error(
          "Follow-up precedes the request date.|පසු විපරම් දිනය ඉල්ලීම ලැබුණු දිනයට පෙර විය නොහැක.",
        );
      if (old.activity?.some((a) => a.date < fields.received))
        throw Error(
          "An activity predates this received date.|ක්‍රියාකාරකමක් මෙම දිනයට පෙර සිදු වී ඇත.",
        );
      const key = id || crypto.randomUUID();
      await db.change((s) => {
        if (id)
          Object.assign(
            s.requests.find((r) => r.id === id),
            fields,
          );
        else
          s.requests.unshift({
            ...fields,
            id: key,
            reference: nextReference(key, s.requests),
            residentId: resident?.id || "",
            status: "Received",
            activity: [],
          });
      });
      render();
      requestDetail(key);
    },
    id ? "Save changes|වෙනස්කම් සුරකින්න" : "Create request|ඉල්ලීම සාදන්න",
  );
  const selector = modal.querySelector("[name=category]");
  const update = () => {
    modal.querySelector("#service-advice").innerHTML = source(
      duties.find((d) => en(d[0]) === selector.value),
    );
    const occurred = modal.querySelector("[name=occurred]");
    const civil = [
      "Home birth notification",
      "Home death notification",
    ].includes(selector.value);
    occurred.disabled = !civil;
    occurred.required = civil;
    occurred.closest("label").hidden = !civil;
  };

  selector.onchange = update;
  update();
}
const stageClass = (v) =>
  ({
    Received: "blue",
    "In review": "sand",
    Referred: "lilac",
    Closed: "sage",
  })[v] || "neutral";
function statusTag(r) {
  return `<span class="stage ${stageClass(r.status)}">${title(stageLabel(r.status))}</span>`;
}
export function requestDetail(id) {
  const r = findRequest(id);
  if (!r) return;
  const values = [
    ["Service|සේවාව", t(serviceLabel(r.category))],
    ["Received|ලැබුණු දිනය", dateText(r.received)],
    ["Event date|සිදුවීමේ දිනය", r.occurred && dateText(r.occurred)],
    ["Follow-up|පසු විපරම", r.due && dateText(r.due)],
    ["Address or site|ලිපිනය හෝ ස්ථානය", r.location],
    ["Office reference|කාර්යාල යොමු අංකය", r.officeRef],
    ["Request details|ඉල්ලීමේ විස්තර", r.description],
  ];
  show(
    requestLabel,
    `<div class="request-title"><div><small>${esc(r.reference)}</small><h2>${esc(r.name)}</h2></div>${statusTag(r)}</div><dl class="details">${values
      .filter(([, v]) => v)
      .map(([l, v]) => `<div><dt>${title(l)}</dt><dd>${esc(v)}</dd></div>`)
      .join("")}</dl>
 <div class="actions">${btn("log:" + id, "Record activity|ක්‍රියාකාරකමක් සටහන් කරන්න", "plus", "primary")}${btn("requestedit:" + id, "Edit details|විස්තර සංස්කරණය", "pencil")}</div>
 <h3>${title("Activity history|ක්‍රියාකාරකම් ඉතිහාසය")}</h3>
 <ol class="timeline">${r.activity
   .slice()
   .reverse()
   .sort((a, b) => b.date.localeCompare(a.date))
   .map(
     (a) =>
       `<li><strong>${title(activityTypes.find((v) => en(v) === a.type))}</strong><small>${esc(dateText(a.date))} · ${esc(a.by)} · ${title(stageLabel(a.status))}</small><p>${esc(a.note)}</p>${a.office ? `<small>${title("Referred to|යොමු කළේ")} · ${esc(a.office)}</small>` : ""}${a.location ? `<small>${icon("map-pin", 13)} ${esc(a.location)}</small>` : ""}</li>`,
   )
   .join(
     "",
   )}<li><strong>${title(stages[0])}</strong><small>${esc(dateText(r.received))}</small></li></ol>`,
  );
}
export function logActivity(id, render) {
  const r = findRequest(id);
  if (!r) return;
  const latest = r.activity.reduce(
    (day, a) => (a.date > day ? a.date : day),
    r.received,
  );
  show(
    "Record activity|ක්‍රියාකාරකමක් සටහන් කරන්න",
    `<p class="context-line">${esc(r.reference)} · ${esc(r.name)}</p>` +
      field("type", "Activity|ක්‍රියාකාරකම", "Office note", activityTypes) +
      `<div class="form-grid">${field("date", "Activity date|සිදු කළ දිනය", localDay(), "date", `required min="${esc(r.received)}" max="${localDay()}"`)}${field("status", "Request status|ඉල්ලීමේ තත්ත්වය", r.status, stages)}</div>` +
      field(
        "note",
        "Findings or action taken|නිරීක්ෂණ හෝ ගත් පියවර",
        "",
        "textarea",
        "required",
      ) +
      field("location", "Visit location|චාරිකා ස්ථානය", r.location) +
      field("office", "Referred to|යොමු කළ ආයතනය", "") +
      field("due", "Next follow-up|මීළඟ පසු විපරම", r.due, "date") +
      '<small class="backdated" hidden>' +
      title(
        "Earlier activity is added to history. The current status and follow-up date are retained.|පෙර දිනයක ක්‍රියාවක් ඉතිහාසයට එක් වේ. වත්මන් තත්ත්වය හා පසු විපරම් දිනය රඳවා ගනී.",
      ) +
      "</small>",
    async (fd) => {
      const a = readFields(fd);
      if (!a.note)
        throw Error("Describe the action taken.|ගත් පියවර විස්තර කරන්න.");
      const historical = a.date < latest;
      const referring =
        a.type === "Referral" ||
        (a.status === "Referred" && r.status !== "Referred");
      if (referring && !a.office)
        throw Error(
          "Enter the receiving office.|ලබාගන්නා කාර්යාලය ඇතුළත් කරන්න.",
        );
      if (a.type === "Field visit" && !a.location)
        throw Error("Enter the visit location.|චාරිකා ස්ථානය ඇතුළත් කරන්න.");
      if (!historical && a.status !== "Closed" && a.due && a.due < a.date)
        throw Error(
          "The next follow-up precedes this activity.|මීළඟ පසු විපරම මෙම ක්‍රියාකාරකමට පෙර විය නොහැක.",
        );
      await db.change((s) => {
        const entry = s.requests.find((x) => x.id === id);
        if (!historical) {
          entry.status = a.status;
          entry.due = a.status === "Closed" ? "" : a.due;
        }
        entry.activity.push({
          type: a.type,
          date: a.date,
          status: a.status,
          note: a.note,
          location: a.type === "Field visit" ? a.location : "",
          office: referring ? a.office : "",
          by: db.user.name,
          recorded: new Date().toISOString(),
        });
      });
      render();
      requestDetail(id);
    },
    "Save activity|ක්‍රියාකාරකම සුරකින්න",
  );
  const form = modal.querySelector("form"),
    type = form.elements.type,
    status = form.elements.status;
  const fields = () => {
    form.querySelector(".backdated").hidden =
      form.elements.date.value >= latest;
    for (const [key, visible] of [
      ["location", type.value === "Field visit"],
      [
        "office",
        type.value === "Referral" ||
          (status.value === "Referred" && r.status !== "Referred"),
      ],
      ["due", status.value !== "Closed" && form.elements.date.value >= latest],
    ]) {
      const input = form.elements[key];
      input.closest("label").hidden = !visible;
      input.disabled = !visible;
      input.required = visible && key !== "due";
    }
  };
  type.onchange = () => {
    if (type.value === "Referral") status.value = "Referred";
    if (type.value === "Outcome") status.value = "Closed";
    if (type.value === "Field visit" && status.value === "Received")
      status.value = "In review";
    fields();
  };
  status.onchange = fields;
  form.elements.date.onchange = fields;
  fields();
}
const groups = [
  ["", "Open|විවෘත"],
  ["due", "Follow-up due|පසු විපරමට නියමිත"],
  ["closed", "Closed|අවසන්"],
  ["all", "All requests|සියලු ඉල්ලීම්"],
];
const matches = (r, g, today) =>
  g === "all" ||
  (g === "closed"
    ? r.status === "Closed"
    : r.status !== "Closed" && (g !== "due" || (r.due && r.due <= today)));
export function requestResults(query, filter, limit) {
  const today = localDay(),
    q = query.trim().toLowerCase(),
    all = db.state.requests;
  const rows = all
    .filter(
      (r) =>
        matches(r, filter, today) &&
        [
          r.name,
          r.reference,
          r.officeRef,
          r.location,
          r.category,
          t(serviceLabel(r.category)),
        ].some((v) => v?.toLowerCase().includes(q)),
    )
    .sort(
      (a, b) =>
        (a.due || "9999").localeCompare(b.due || "9999") ||
        b.received.localeCompare(a.received),
    );
  return `${
    rows.length
      ? rows
          .slice(0, limit)
          .map(
            (r) =>
              `<button class="request-row" data-action="requestdetail:${esc(r.id)}"><span class="tile sage">${icon("clipboard-list", 20)}</span><span class="min"><small>${esc(r.reference)}</small><strong>${esc(r.name)}</strong><small>${title(serviceLabel(r.category))}</small></span><span class="request-meta">${statusTag(r)}${r.due ? `<small>${esc(dateText(r.due))}</small>` : ""}</span>${icon("chevron-right", 16)}</button>`,
          )
          .join("")
      : `<div class="queue-empty">${icon("inbox", 26)}<strong>${title(all.length ? "No matching requests|ගැළපෙන ඉල්ලීම් නොමැත" : "Your request register is ready|ඉල්ලීම් ලේඛනය සූදානම්")}</strong><small>${title(all.length ? "Change the filter or search term.|පෙරහන හෝ සෙවුම් පදය වෙනස් කරන්න." : "Create a request when an applicant or field inquiry arrives.|අයදුම්කරුවකු පැමිණි විට හෝ ක්ෂේත්‍ර විමසීමක් ලැබුණු විට ඉල්ලීමක් සාදන්න.")}</small></div>`
  }${rows.length > limit ? btn("more", "Show more|තවත් බලන්න") : ""}`;
}

export function requestPage(query, filter, limit) {
  const all = db.state.requests,
    today = localDay();
  return `<div class="page-heading"><div><h1>${title(requestLabel)}</h1><p>${title("Track intake, visits and referrals for your division.|වසමේ ඉල්ලීම්, ක්ෂේත්‍ර චාරිකා හා යොමු කිරීම් සටහන් කරන්න.")}</p></div>${btn("newrequest", newRequest, "plus", "primary")}</div><div class="panel request-panel"><div class="request-filters">${groups.map(([v, l]) => `<button type="button" data-action="reqfilter:${v}" aria-pressed="${filter === v}">${title(l)} <b>${all.filter((r) => matches(r, v, today)).length}</b></button>`).join("")}</div>
 <div class="toolbar"><label class="search">${icon("search", 17)}<input type="search" id="search" value="${esc(query)}" aria-label="${title("Find a request|ඉල්ලීමක් සොයන්න")}" placeholder="${title("Search name, service or reference|නම, සේවාව හෝ අංකය සොයන්න")}"></label>${btn("dutyguide", heading, "book-open")}</div>
<div id="results">${requestResults(query, filter, limit)}</div></div>`;
}
export function validRequest(r) {
  const date = (v) =>
    typeof v === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(v) &&
    Number.isFinite(Date.parse(v)) &&
    new Date(v).toISOString().slice(0, 10) === v;
  const text = (v) => typeof v === "string";
  return (
    r &&
    [r.id, r.reference, r.name].every((v) => text(v) && v.trim()) &&
    [r.location, r.description, r.officeRef].every(text) &&
    types.some((s) => en(s) === r.category) &&
    stages.some((s) => en(s) === r.status) &&
    date(r.received) &&
    (!r.occurred || (date(r.occurred) && r.occurred <= r.received)) &&
    (!r.due || date(r.due)) &&
    Array.isArray(r.activity) &&
    r.activity.every(
      (a) =>
        a &&
        date(a.date) &&
        [a.by, a.note, a.office, a.location].every(text) &&
        activityTypes.some((s) => en(s) === a.type) &&
        stages.some((s) => en(s) === a.status),
    )
  );
}
