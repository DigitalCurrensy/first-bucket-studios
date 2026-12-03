import { createHash, randomBytes } from "node:crypto";
import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const AUTH_FLAG = "DCI_AUTH_ENABLED";
export const DEFAULT_AUTH_ENABLED = false;

const HERE = dirname(fileURLToPath(import.meta.url));

export function authEnabled(env = {}) {
  const raw = env[AUTH_FLAG];
  return raw === "1" || raw === "true";
}

export function loadAuthFixture() {
  const file = join(HERE, "fixtures", "public-pkce-client.json");
  return JSON.parse(readFileSync(file, "utf8"));
}

export function createCodeVerifier(entropy = randomBytes(32)) {
  const verifier = Buffer.from(entropy).toString("base64url");
  if (verifier.length < 43 || verifier.length > 128) {
    throw new Error("pkce verifier length out of range");
  }
  return verifier;
}

export function codeChallengeS256(verifier) {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function createPkceAdapter(options = {}) {
  const env = options.env || {};
  const fixture = options.fixture || loadAuthFixture();
  const pending = new Map();

  function begin() {
    if (!authEnabled(env)) {
      return {
        status: "off",
        flag: AUTH_FLAG,
        default_enabled: DEFAULT_AUTH_ENABLED,
        networked: false,
        authorize: null,
        reason: "DCI_AUTH_ENABLED default off",
      };
    }
    const codeVerifier = createCodeVerifier();
    const codeChallenge = codeChallengeS256(codeVerifier);
    const state = fixture.state;
    pending.set(state, { codeVerifier, codeChallenge });
    return {
      status: "ready",
      flag: AUTH_FLAG,
      networked: false,
      code_verifier: codeVerifier,
      authorize: {
        response_type: "code",
        client_id: fixture.client_id,
        redirect_uri: fixture.redirect_uri,
        code_challenge: codeChallenge,
        code_challenge_method: "S256",
        state,
        scope: fixture.scope,
      },
    };
  }

  function exchange(input) {
    if (!authEnabled(env)) {
      return {
        status: "off",
        flag: AUTH_FLAG,
        networked: false,
        token: null,
        reason: "DCI_AUTH_ENABLED default off",
      };
    }
    const code = input && input.code;
    const codeVerifier = input && input.code_verifier;
    const state = input && input.state;
    const row = pending.get(state);
    if (!row || row.codeVerifier !== codeVerifier) {
      return { status: "error", networked: false, token: null, error: "pkce_mismatch" };
    }
    if (codeChallengeS256(codeVerifier) !== row.codeChallenge) {
      return { status: "error", networked: false, token: null, error: "pkce_mismatch" };
    }
    if (code !== fixture.sample_code) {
      return { status: "error", networked: false, token: null, error: "code_rejected" };
    }
    pending.delete(state);
    return {
      status: "ok",
      networked: false,
      token: {
        token_type: fixture.token_type,
        access_token: fixture.sample_access_token,
        expires_in: fixture.expires_in,
      },
    };
  }

  return {
    flag: AUTH_FLAG,
    app: fixture.app,
    client_id: fixture.client_id,
    token_endpoint_auth_method: fixture.token_endpoint_auth_method,
    networked: false,
    begin,
    exchange,
  };
}
