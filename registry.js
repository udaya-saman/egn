// RFC 4180-style CSV, including quoted line breaks, doubled quotes and a UTF-8 BOM.
export function parseCSV(input) {
  const text = input.replace(/^\uFEFF/, "");
  const rows = [],
    row = [];
  let field = "",
    quoted = false,
    closed = false;
  function endField() {
    row.push(field);
    field = "";
    closed = false;
  }
  function endRow() {
    endField();
    if (row.some((cell) => cell.trim() !== "")) rows.push(row.splice(0));
    else row.length = 0;
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        quoted = false;
        closed = true;
      } else field += c;
    } else if (c === ",") endField();
    else if (c === "\r" || c === "\n") {
      endRow();
      if (c === "\r" && text[i + 1] === "\n") i++;
    } else if (c === '"' && !field && !closed) quoted = true;
    else if (closed || c === '"')
      throw Error("Invalid CSV quotation|CSV ගොනුවේ උද්ධෘත ලකුණු දෝෂයකි");
    else field += c;
  }
  if (quoted) throw Error("Unclosed CSV field|අසම්පූර්ණ CSV ක්ෂේත්‍රයකි");
  endRow();
  return rows;
}

export function parseRows(values, division, pcode) {
  if (!Array.isArray(values) || !values.length)
    throw Error("Missing sheet headers|පත්‍රයේ තීරු නාම නොමැත");
  const headers = values[0].map((h) =>
    String(h).trim().toLowerCase().replace(/[ _-]/g, ""),
  );
  for (const key of ["electorid", "fullname", "divisionnumber"])
    if (!headers.includes(key))
      throw Error("Required sheet column missing: " + key);
  if (new Set(headers).size !== headers.length)
    throw Error("Duplicate sheet headers|තීරු නාම නැවත යෙදී ඇත");
  const output = [],
    ids = new Set();
  for (const cells of values.slice(1)) {
    const row = Object.fromEntries(
      headers.map((h, i) => [h, String(cells[i] ?? "").trim()]),
    );
    if (
      row.divisionnumber !== division ||
      (pcode && headers.includes("pcode") && pcode !== row.pcode)
    )
      continue;
    if (!row.electorid || !row.fullname || ids.has(row.electorid))
      throw Error(
        "Invalid or duplicate elector in this division|වැරදි හෝ නැවත යෙදුණු ඡන්ද හිමි වාර්තාවක් ඇත",
      );
    ids.add(row.electorid);
    output.push(row);
  }
  return output;
}
