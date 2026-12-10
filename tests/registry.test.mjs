import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseCSV, parseRows } from "../registry.js";

test("CSV preserves leading zeroes, Sinhala text, quoted commas and embedded newlines", () => {
  const rows = parseCSV(
    '\uFEFFelectorID,fullName,divisionNumber,address\r\n001,"සිල්වා, ඒ.",007,"First line\n""Second"" line"\r\n',
  );
  assert.deepEqual(parseRows(rows, "007"), [
    {
      electorid: "001",
      fullname: "සිල්වා, ඒ.",
      divisionnumber: "007",
      address: 'First line\n"Second" line',
    },
  ]);
});
test("registry imports require recognized headers, unique electors and valid CSV", () => {
  assert.throws(() => parseCSV('title\n"unterminated'));
  assert.throws(() => parseCSV('title\n"closed"oops'));
  assert.throws(() => parseRows([["name", "divisionNumber"]], "A"));
  const header = ["electorID", "fullName", "divisionNumber"];
  assert.throws(() =>
    parseRows([header, ["1", "First", "A"], ["1", "Duplicate", "A"]], "A"),
  );
  assert.throws(() => parseRows([header, ["1", "", "A"]], "A"));
  assert.throws(() => parseRows([[...header, "Elector ID"]], "A"));
  assert.equal(parseRows([header, ["1", "Other", "B"]], "A").length, 0);
});
test("an office can disambiguate repeated local numbers with P-codes", () => {
  const values = [
    ["electorID", "fullName", "divisionNumber", "pcode"],
    ["1", "Selected", "123", "LK01"],
    ["2", "Other", "123", "LK02"],
    ["3", "Unassigned code", "123", ""],
  ];
  assert.deepEqual(
    parseRows(values, "123", "LK01").map((r) => r.fullname),
    ["Selected"],
  );
});
test("offline directory includes every GN and a valid parent DS", async () => {
  const [parents, areas] = JSON.parse(
    await readFile(
      new URL("../assets/divisions.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(Object.keys(parents).length, 339);
  assert.equal(areas.length, 14043);
  assert.equal(new Set(areas.map((r) => r[2])).size, areas.length);
  assert.equal(areas.filter((r) => !r[0] && !r[1]).length, 65);
  for (const [, , pcode, parent] of areas) {
    assert.match(pcode, /^LK[0-9]+$/);
    assert.ok(parents[parent]);
  }
});
