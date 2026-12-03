import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  CHECK_BETTER_AUTH,
  FALLBACK,
  LIVE_OAUTH_REGISTERED,
  PREVIEW_ENABLED,
  PRIMARY,
  PRODUCTION_ENABLED,
  TEST_ENABLED,
  authMoveConfig,
} from "./config.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));

const PIXEL_EXT = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".svg",
  ".ico",
  ".css",
  ".html",
  ".tsx",
  ".jsx",
]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

test("production flag is off and test flag is on", () => {
  assert.equal(PRIMARY, "dci-auth");
  assert.equal(PRODUCTION_ENABLED, false);
  assert.equal(TEST_ENABLED, true);
  assert.equal(PREVIEW_ENABLED, true);
  assert.equal(LIVE_OAUTH_REGISTERED, false);

  const prod = authMoveConfig("production", { DCI_AUTH_FORCE_PRODUCTION: "true" });
  const onTest = authMoveConfig("test");
  const preview = authMoveConfig("preview");
  const unknown = authMoveConfig("unset");

  assert.equal(prod.primary, "dci-auth");
  assert.equal(prod.enabled, false);
  assert.equal(prod.production_enabled, false);
  assert.equal(prod.stage, "production");
  assert.equal(prod.fallback_kept, true);
  assert.equal(prod.registers_oauth_app, false);
  assert.equal(prod.network, false);
  assert.equal(prod.live_oauth_registered, false);

  assert.equal(onTest.enabled, true);
  assert.equal(onTest.test_enabled, true);
  assert.equal(onTest.primary, "dci-auth");
  assert.equal(onTest.stage, "test");

  assert.equal(preview.enabled, true);
  assert.equal(preview.preview_enabled, true);
  assert.equal(preview.stage, "preview");

  assert.equal(unknown.enabled, false);
  assert.equal(unknown.stage, "production");
  assert.equal(onTest.fallback, FALLBACK);
});

test("migration note keeps the old login and matches the file", () => {
  const fileNote = readFileSync(join(here, "MIGRATION.md"), "utf8");
  const cfg = authMoveConfig("test");
  assert.equal(fileNote, cfg.migration_note);
  assert.equal(cfg.fallback_kept, true);
  assert.match(fileNote, /not removed/);
  assert.match(fileNote, /Production default is off/);
  assert.match(fileNote, /does not register an OAuth app/);
  assert.equal(fileNote.includes(String.fromCharCode(0x2014)), false);
  assert.equal(fileNote.includes(String.fromCharCode(0x2013)), false);
  assert.equal(CHECK_BETTER_AUTH, true);
});

test("better-auth is still installed and was not removed", () => {
  const pkgPath = join(here, "..", "..", "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  const deps = Object.assign({}, pkg.dependencies || {}, pkg.devDependencies || {});
  assert.equal(typeof deps["better-auth"], "string");
  const cfg = authMoveConfig("production");
  assert.equal(cfg.fallback, "better-auth");
  assert.equal(cfg.better_auth_removed, false);
  assert.equal(cfg.fallback_kept, true);
});

test("auth-move files have no ui pixels and do not call the network", () => {
  const files = walk(here);
  assert.ok(files.length >= 3);
  const ui = [];
  for (const file of files) {
    if (PIXEL_EXT.has(extname(file).toLowerCase())) ui.push(file);
    const text = readFileSync(file, "utf8");
    const needles = ["fetch" + "(", "http" + ".request", "https" + ".request", "net" + ".connect"];
    assert.equal(text.includes(String.fromCharCode(0x2014)), false, file);
    assert.equal(text.includes(String.fromCharCode(0x2013)), false, file);
    for (const needle of needles) {
      assert.equal(text.includes(needle), false, file);
    }
  }
  assert.equal(ui.length, 0);
  const src = readFileSync(join(here, "config.mjs"), "utf8");
  assert.equal(src.includes("PRODUCTION_ENABLED = false"), true);
  assert.equal(src.includes("TEST_ENABLED = true"), true);
  assert.equal(src.includes("PREVIEW_ENABLED = true"), true);
  console.log("S3b design gate NOT RUN (no page, no UI pixels)");
  console.log("Lighthouse NOT RUN (no page)");
});
