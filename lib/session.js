// Powered by Mr Frank
// Session downloader — JUNE-X~ handles from the session server.
//
// Protocol (see sessionServer.js):
//   handle : "JUNE-X~" + 4–20 letters/digits   (default body length 6)
//   fetch  : GET <server>/session/<handle>   Accept: text/plain
//   body   : "<prefix>~<base64(gzip(creds.json)))>"
//
// The old JSON format ({ success, session }) is still understood, so the bot
// keeps working against servers that answer that way.

import { fileURLToPath } from "url";
import { dirname } from "path";
import path from "path";
import fs from "fs";
import zlib from "zlib";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DEFAULT_SESSION_SERVER_URL = "https://burning-lorena-eminentbo-ede53cc1.koyeb.app";
const SERVER_URL = (process.env.SESSION_SERVER_URL || DEFAULT_SESSION_SERVER_URL).replace(/\/+$/, "");
const REQUEST_TIMEOUT_MS = Number(process.env.SESSION_TIMEOUT_MS) || 20000;

const HANDLE_PREFIX = /^june-x~/i;
const HANDLE_BODY = /^[A-Za-z0-9]{4,20}$/;
const TERMINAL_STATUSES = new Set([401, 403, 404, 410]);

/** "june-x~abc123" -> { handle: "JUNE-X~abc123", body: "abc123" } */
function parseSessionHandle(raw) {
  const value = String(raw || "").trim();
  if (!value) {
    throw new Error("No session ID given. Set SESSION_ID in .env or config.js.");
  }
  if (!HANDLE_PREFIX.test(value)) {
    throw new Error(
      'Invalid session ID. It must look like "JUNE-X~abc123" (prefix "JUNE-X~" + 4-20 letters/digits).',
    );
  }
  const body = value.slice(7);
  if (!HANDLE_BODY.test(body)) {
    throw new Error(
      `Invalid session ID body "${body}". Expected 4-20 letters or digits after "JUNE-X~".`,
    );
  }
  return { handle: "JUNE-X~" + body, body };
}

/** base64 -> gunzip -> JSON, or a plain JSON body */
function decodeSessionPayload(text) {
  const raw = String(text || "").trim();
  if (!raw) throw new Error("Session server returned an empty response.");

  // legacy JSON shape: { success, session }
  if (raw.startsWith("{")) {
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = null;
    }
    if (parsed) {
      if (parsed.success === false) throw new Error("Session server returned a failure response.");
      const blob = parsed.session || parsed.creds || parsed;
      if (blob && typeof blob === "object") return blob;
    }
  }

  // current shape: "<prefix>~<base64(gzip(json))>"
  const tilde = raw.indexOf("~");
  const encoded = tilde >= 0 ? raw.slice(tilde + 1) : raw;
  try {
    const buf = Buffer.from(encoded, "base64");
    const json = zlib.gunzipSync(buf).toString("utf8");
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed === "object") return parsed;
  } catch {
    /* fall through to the error below */
  }

  // last attempt: maybe it is gzipped but not base64-wrapped
  try {
    const json = zlib.gunzipSync(Buffer.from(encoded, "latin1")).toString("utf8");
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed === "object") return parsed;
  } catch {
    /* ignore */
  }

  throw new Error("Session server returned an invalid session blob (not gzip+base64 JSON).");
}

/** GET <server>/session/<handle> and return the credentials object */
async function fetchSessionCredentials(handle) {
  const url = `${SERVER_URL}/session/${encodeURIComponent(handle)}`;
  let response;
  try {
    response = await fetch(url, {
      headers: { Accept: "text/plain, application/json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (cause) {
    throw new Error(`Session server unreachable (${SERVER_URL}): ${cause.message}`);
  }

  const bodyText = (await response.text()).trim();

  if (!response.ok) {
    if (TERMINAL_STATUSES.has(response.status)) {
      throw new Error(
        `Session ID ${handle} was rejected by the session server (HTTP ${response.status}). ` +
          "It is unknown or has been revoked — generate a new one.",
      );
    }
    const detail = bodyText && bodyText.length < 200 ? ` — ${bodyText}` : "";
    throw new Error(`Session server returned HTTP ${response.status}${detail}`);
  }

  return decodeSessionPayload(bodyText);
}

/** Writes session/creds.json and returns the credentials object */
async function saveSessionCredentials(creds) {
  const sessionDir = path.join(process.cwd(), "session");
  if (!fs.existsSync(sessionDir)) {
    fs.mkdirSync(sessionDir, { recursive: true });
  }
  const credsPath = path.join(sessionDir, "creds.json");
  fs.writeFileSync(credsPath, JSON.stringify(creds, null, 2), "utf8");
  return credsPath;
}

/**
 * Download a session from the session server and store it locally.
 * Called from index.js as: await session(config.sessionId)
 */
export default async function session(sessionId) {
  const { handle } = parseSessionHandle(sessionId);
  console.log(`[ 🔄 ] Downloading session credentials (${handle}) from ${SERVER_URL}`);
  try {
    const creds = await fetchSessionCredentials(handle);
    const credsPath = await saveSessionCredentials(creds);
    console.log("[ ✅ ] Credentials loaded and saved successfully");
    console.log(`[ 📁 ] Saved to ${credsPath}`);
    return creds;
  } catch (err) {
    console.error("❌ Error loading session:", err.message);
    throw err;
  }
}

export { parseSessionHandle, decodeSessionPayload, SERVER_URL, DEFAULT_SESSION_SERVER_URL };
