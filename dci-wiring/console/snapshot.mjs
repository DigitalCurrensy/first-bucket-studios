import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ALLOWED = new Set(["schema", "app", "repo", "status", "read_only", "fail_closed"]);

export function readSnapshot(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, closed: true, status: "unread", reason: "missing" };
  }
  const keys = Object.keys(raw);
  for (let i = 0; i < keys.length; i += 1) {
    if (!ALLOWED.has(keys[i])) {
      return { ok: false, closed: true, status: "unread", reason: "unexpected_field" };
    }
  }
  if (raw.schema !== "dci-console.app-status.v0") {
    return { ok: false, closed: true, status: "unread", reason: "schema" };
  }
  if (raw.app !== "FIRST BUCKET STUDIOS") {
    return { ok: false, closed: true, status: "unread", reason: "app" };
  }
  if (raw.repo !== "first-bucket-studios") {
    return { ok: false, closed: true, status: "unread", reason: "repo" };
  }
  if (raw.status !== "unread") {
    return { ok: false, closed: true, status: "unread", reason: "status" };
  }
  if (raw.read_only !== true) {
    return { ok: false, closed: true, status: "unread", reason: "not_read_only" };
  }
  if (raw.fail_closed !== true) {
    return { ok: false, closed: true, status: "unread", reason: "fail_closed_required" };
  }
  return {
    ok: true,
    closed: false,
    status: "unread",
    app: raw.app,
    repo: raw.repo,
    read_only: true,
  };
}

export function loadSnapshot() {
  const file = join(HERE, "snapshot.json");
  const raw = JSON.parse(readFileSync(file, "utf8"));
  return readSnapshot(raw);
}
