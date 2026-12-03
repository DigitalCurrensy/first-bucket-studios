export const EARN_FLAG = "DCI_EARN_ENABLED";
export const RECEIPT_FLAG = "DCI_RECEIPT_ENABLED";
export const DEFAULT_EARN_ENABLED = false;
export const DEFAULT_RECEIPT_ENABLED = false;
export const APP_NAME = "FIRST BUCKET STUDIOS";
export const REPO_NAME = "first-bucket-studios";

export function earnEnabled(env = {}) {
  const raw = env[EARN_FLAG];
  return raw === "1" || raw === "true";
}

export function receiptEnabled(env = {}) {
  const raw = env[RECEIPT_FLAG];
  return raw === "1" || raw === "true";
}

export function createEmitter(options = {}) {
  const env = options.env || {};
  const app = options.app;
  const repo = options.repo;
  const effects = [];
  const byKey = new Map();

  function emit(event) {
    if (!earnEnabled(env)) {
      return {
        status: "off",
        flag: EARN_FLAG,
        receipt_flag: RECEIPT_FLAG,
        receipt: "off",
        default_enabled: DEFAULT_EARN_ENABLED,
        networked: false,
        chain: false,
        effect: null,
        effects: effects.length,
        reason: "DCI_EARN_ENABLED default off",
      };
    }
    const key = event && event.idempotency_key;
    const action = event && event.action;
    if (typeof key !== "string" || key.length < 1) {
      return {
        status: "error",
        networked: false,
        chain: false,
        effect: null,
        effects: effects.length,
        error: "idempotency_key_required",
      };
    }
    if (typeof action !== "string" || action.length < 1) {
      return {
        status: "error",
        networked: false,
        chain: false,
        effect: null,
        effects: effects.length,
        error: "action_required",
      };
    }
    const existing = byKey.get(key);
    if (existing) {
      return {
        status: "replay",
        networked: false,
        chain: false,
        effect: existing,
        effects: effects.length,
        reason: "one effect",
      };
    }
    const effect = {
      app,
      repo,
      idempotency_key: key,
      action,
      ledger: "local",
      chain: false,
      receipt: receiptEnabled(env) ? "local" : "off",
    };
    byKey.set(key, effect);
    effects.push(effect);
    return {
      status: "ok",
      networked: false,
      chain: false,
      effect,
      effects: effects.length,
    };
  }

  return {
    flag: EARN_FLAG,
    receipt_flag: RECEIPT_FLAG,
    app,
    repo,
    networked: false,
    chain: false,
    effects,
    emit,
  };
}

export function createAppEmitter(options = {}) {
  return createEmitter({ env: options.env, app: APP_NAME, repo: REPO_NAME });
}
