import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const BANNED_EXT = new Set([
  ".html",
  ".htm",
  ".jsx",
  ".tsx",
  ".css",
  ".vue",
  ".svelte",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".svg",
]);

function walk(dir, out) {
  const names = readdirSync(dir);
  for (let i = 0; i < names.length; i += 1) {
    const path = join(dir, names[i]);
    const st = statSync(path);
    if (st.isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

test("S3b text scan", () => {
  const files = walk(ROOT, []);
  const ui = [];
  const hits = [];
  const needles = [
    "DCI " + "Console",
    "War " + "room",
    "Command " + "center",
    "lorem " + "ipsum",
    "sk_" + "live_",
    "PAYOUT_" + "RAIL_ENABLED",
    "https" + "://",
    "http" + "://",
    "<" + "button",
    "<" + "html",
    "sign-in " + "button",
    String.fromCharCode(0x2014),
    String.fromCharCode(0x2013),
  ];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const ext = extname(file).toLowerCase();
    if (BANNED_EXT.has(ext)) ui.push(file);
    const text = readFileSync(file, "utf8");
    for (let n = 0; n < needles.length; n += 1) {
      if (text.includes(needles[n])) hits.push(needles[n]);
    }
  }
  const report = {
    gate: "S3b",
    mode: "text_scan",
    part: "auth",
    ui_authored: ui.length > 0,
    not_index_layout: ui.length === 0 ? "PASS" : "FAIL",
    alturas_palette: ui.length === 0 ? "PASS" : "FAIL",
    forbidden_strings: hits.length === 0 ? "PASS" : "FAIL",
    lighthouse: "NOT RUN",
    pass: ui.length === 0 && hits.length === 0,
  };
  assert.equal(report.ui_authored, false);
  assert.equal(report.not_index_layout, "PASS");
  assert.equal(report.alturas_palette, "PASS");
  assert.equal(report.forbidden_strings, "PASS");
  assert.equal(report.lighthouse, "NOT RUN");
  assert.equal(report.pass, true);
  console.log("S3b text scan PASS");
  console.log("Not-Index layout PASS");
  console.log("Alturas palette PASS");
  console.log("Lighthouse NOT RUN");
});
