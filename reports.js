import { esc, title, download, localDay } from "./ui.js";
import { labels, storageName } from "./schema.js";
import { state } from "./store.js";
const excluded = new Set([
  "photo",
  "file",
  "id",
  "updated",
  "lastViewed",
  "notified",
  "asset",
  "byteLength",
]);
function reportRows(k) {
  const value = state[storageName(k)];
  if (!Array.isArray(value))
    return [
      ["Field", "Value"],
      ...Object.entries(value).filter(([key]) => !excluded.has(key)),
    ];
  if (k === "requests") {
    const headings = [
      "Local reference",
      "Applicant / household / project",
      "Service",
      "Received",
      "Event date",
      "Stage",
      "Follow-up",
      "Site",
      "Office reference",
      "Details",
      "Activity history",
    ];
    return [
      headings,
      ...value.map((r) => [
        r.reference,
        r.name,
        r.category,
        r.received,
        r.occurred || "",
        r.status,
        r.due,
        r.location,
        r.officeRef,
        r.description,
        r.activity
          .map((a) =>
            [a.date, a.type, a.status, a.by, a.location, a.office, a.note]
              .filter(Boolean)
              .join(" · "),
          )
          .join("\n"),
      ]),
    ];
  }
  const keys = [...new Set(value.flatMap(Object.keys))].filter(
    (key) => !excluded.has(key),
  );
  return [
    keys,
    ...value.map((r) =>
      keys.map((key) =>
        Array.isArray(r[key]) ? r[key].join(", ") : (r[key] ?? ""),
      ),
    ),
  ];
}
function cellRef(i) {
  let out = "";
  do {
    out = String.fromCharCode(65 + (i % 26)) + out;
    i = Math.floor(i / 26) - 1;
  } while (i >= 0);
  return out;
}
const encode = (s) => new TextEncoder().encode(s);
function zip(files) {
  const chunks = [],
    central = [];
  let offset = 0,
    centralSize = 0;
  const block = (len) => {
    const b = new Uint8Array(len),
      d = new DataView(b.buffer);
    return [
      b,
      (o, n) => d.setUint16(o, n, true),
      (o, n) => d.setUint32(o, n, true),
    ];
  };
  for (const [filename, xml] of Object.entries(files)) {
    const name = encode(filename),
      data = encode(xml);
    let crc = 0xffffffff;
    for (const byte of data) {
      crc ^= byte;
      for (let i = 0; i < 8; i++)
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    crc = (crc ^ 0xffffffff) >>> 0;
    const [h, s, l] = block(30);
    l(0, 0x04034b50);
    s(4, 20);
    l(14, crc);
    l(18, data.length);
    l(22, data.length);
    s(26, name.length);
    chunks.push(h, name, data);
    const [c, cs, cl] = block(46);
    cl(0, 0x02014b50);
    cs(4, 20);
    cs(6, 20);
    cl(16, crc);
    cl(20, data.length);
    cl(24, data.length);
    cs(28, name.length);
    cl(42, offset);
    central.push(c, name);
    centralSize += 46 + name.length;
    offset += 30 + name.length + data.length;
  }
  const [end, s, l] = block(22);
  l(0, 0x06054b50);
  s(8, central.length / 2);
  s(10, central.length / 2);
  l(12, centralSize);
  l(16, offset);
  return new Blob([...chunks, ...central, end], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}
function xlsx(rows) {
  const ns = "http://schemas.openxmlformats.org/",
    rel = ns + "officeDocument/2006/relationships",
    main = ns + "spreadsheetml/2006/main";
  const rels = (target, type) =>
    `<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${rel}/${type}" Target="${target}"/></Relationships>`;
  const xml = rows
    .map(
      (row, i) =>
        `<row r="${i + 1}">${row.map((v, j) => `<c r="${cellRef(j)}${i + 1}" t="inlineStr"><is><t xml:space="preserve">${esc(String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ""))}</t></is></c>`).join("")}</row>`,
    )
    .join("");
  return zip({
    "[Content_Types].xml": `<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    "_rels/.rels": rels("xl/workbook.xml", "officeDocument"),
    "xl/workbook.xml": `<workbook xmlns="${main}" xmlns:r="${rel}"><sheets><sheet name="Division report" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": rels("worksheets/sheet1.xml", "worksheet"),
    "xl/worksheets/sheet1.xml": `<worksheet xmlns="${main}"><sheetData>${xml}</sheetData></worksheet>`,
  });
}
export async function exportReport(k, format, share) {
  const rows = reportRows(k),
    name = "eGrama-" + k + "-" + localDay();
  if (format === "PDF") {
    const report = document.createElement("article");
    report.id = "print-report";
    report.innerHTML = `<h1>${title(labels[k])}</h1><p>${esc(state.profile.division)} · ${esc(localDay())}</p><table>${rows.map((row, i) => "<tr>" + row.map((v) => (i ? "<td>" + esc(v) + "</td>" : "<th>" + esc(v) + "</th>")).join("") + "</tr>").join("")}</table>`;
    document.body.append(report);
    try {
      window.print();
    } finally {
      report.remove();
    }
    return;
  }
  const csvValue = (v) => {
    let str = String(v);
    if (/^[\s]*[=+@-]|^[\t\r]/.test(str)) str = "'" + str;
    return '"' + str.replaceAll('"', '""') + '"';
  };
  const blob =
    format === "Excel"
      ? xlsx(rows)
      : new Blob(
          ["\ufeff" + rows.map((r) => r.map(csvValue).join(",")).join("\r\n")],
          { type: "text/csv;charset=utf-8" },
        );
  const filename = name + (format === "Excel" ? ".xlsx" : ".csv"),
    file = new File([blob], filename, { type: blob.type });
  if (share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: name });
    return;
  }
  download(blob, filename);
}
