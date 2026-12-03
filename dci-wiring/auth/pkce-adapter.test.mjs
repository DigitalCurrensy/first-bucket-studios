import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  AUTH_FLAG,
  DEFAULT_AUTH_ENABLED,
  authEnabled,
  codeChallengeS256,
  createPkceAdapter,
  loadAuthFixture,
} from "./pkce-adapter.mjs";

test("DCI_AUTH_ENABLED defaults off", () => {
  assert.equal(DEFAULT_AUTH_ENABLED, false);
  assert.equal(authEnabled({}), false);
  assert.equal(authEnabled({ [AUTH_FLAG]: "0" }), false);
  assert.equal(authEnabled({ [AUTH_FLAG]: "false" }), false);
  assert.equal(authEnabled({ [AUTH_FLAG]: "yes" }), false);
  assert.equal(authEnabled({ [AUTH_FLAG]: "1" }), true);
  assert.equal(authEnabled({ [AUTH_FLAG]: "true" }), true);
});

test("flag off returns no authorize request and no token", () => {
  const adapter = createPkceAdapter();
  const began = adapter.begin();
  const exchanged = adapter.exchange({
    code: "fixture-code",
    code_verifier: "unused",
    state: "fixture-state",
  });
  assert.equal(began.status, "off");
  assert.equal(began.networked, false);
  assert.equal(began.authorize, null);
  assert.equal(exchanged.status, "off");
  assert.equal(exchanged.token, null);
  assert.equal(adapter.networked, false);
});

test("S256 matches the RFC 7636 appendix vector", () => {
  const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
  assert.equal(
    codeChallengeS256(verifier),
    "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
  );
});

test("public fixture has no client secret and names the app", () => {
  const fixture = loadAuthFixture();
  assert.equal(fixture.app, "FIRST BUCKET STUDIOS");
  assert.equal(fixture.repo, "first-bucket-studios");
  assert.equal(fixture.client_type, "public");
  assert.equal(fixture.token_endpoint_auth_method, "none");
  assert.equal(Object.hasOwn(fixture, "client_secret"), false);
  assert.equal(fixture.network, false);
});

test("flag on exchanges the fixture code locally and does not fetch", () => {
  const seen = { n: 0 };
  const prior = globalThis.fetch;
  globalThis.fetch = () => {
    seen.n += 1;
    throw new Error("network");
  };
  try {
    const adapter = createPkceAdapter({ env: { [AUTH_FLAG]: "1" } });
    const began = adapter.begin();
    assert.equal(began.status, "ready");
    assert.equal(began.networked, false);
    assert.equal(began.authorize.code_challenge_method, "S256");
    assert.equal(
      began.authorize.code_challenge,
      codeChallengeS256(began.code_verifier),
    );
    const exchanged = adapter.exchange({
      code: "fixture-code",
      code_verifier: began.code_verifier,
      state: began.authorize.state,
    });
    assert.equal(exchanged.status, "ok");
    assert.equal(exchanged.networked, false);
    assert.equal(exchanged.token.access_token, "fixture-token");
    const again = adapter.exchange({
      code: "fixture-code",
      code_verifier: began.code_verifier,
      state: began.authorize.state,
    });
    assert.equal(again.status, "error");
    assert.equal(again.error, "pkce_mismatch");
    assert.equal(seen.n, 0);
  } finally {
    globalThis.fetch = prior;
  }
});

test("a bad code is refused without a token", () => {
  const adapter = createPkceAdapter({ env: { [AUTH_FLAG]: "1" } });
  const began = adapter.begin();
  const exchanged = adapter.exchange({
    code: "nope",
    code_verifier: began.code_verifier,
    state: began.authorize.state,
  });
  assert.equal(exchanged.status, "error");
  assert.equal(exchanged.error, "code_rejected");
  assert.equal(exchanged.token, null);
  assert.equal(exchanged.networked, false);
});

test("adapter source does not call the network", () => {
  const src = readFileSync(new URL("./pkce-adapter.mjs", import.meta.url), "utf8");
  assert.equal(src.includes("fetch("), false);
  assert.equal(src.includes("https:"), false);
  assert.equal(src.includes("http:"), false);
});

test("better-auth stays in place", () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.equal(typeof pkg.dependencies["better-auth"], "string");
  const client = readFileSync(join(root, "src", "lib", "auth", "client.ts"), "utf8");
  assert.equal(client.includes("better-auth"), true);
});
