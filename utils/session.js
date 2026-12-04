// Powered by Mr Frank
// Session loader — accepts EITHER a full raw bundle string OR a short handle.
//
//   raw    : "<prefix>~<base64(gzip(BUNDLE))>"  — pasted directly, decoded locally
//   handle : "<prefix>~<4–20 letters/digits>"   — fetched from the session server
//            via GET <server>/session/<handle>   Accept: text/plain
//
// The prefix is whatever the server used (e.g. "Gifted~", "JUNE-X~"); any prefix
// is accepted, so a handle from any deployment works as-is.
//
//   BUNDLE : { v: 2, files: { "creds.json": {...},
//              "app-state-sync-key-*.json": {...},
//              "app-state-sync-version-*.json": {...},
//              "device-list-*.json": {...},
//              "identity-key-*.json": {...} } }
//
// The bundle is unpacked into session/ so useMultiFileAuthState restores a
// COMPLETE session (app-state, device-list, identity-key — not just creds).
// No plain-creds fallback: the payload must be a v2 multi-file bundle.

const path = require("path");
const fs = require("fs");
const zlib = require("zlib");


const DEFAULT_SESSION_SERVER_URL = "https://pair-th8q.onrender.com";
const SERVER_URL = (process.env.SESSION_SERVER_URL || DEFAULT_SESSION_SERVER_URL).replace(/\/+$/, "");
const REQUEST_TIMEOUT_MS = Number(process.env.SESSION_TIMEOUT_MS) || 20000;

const HANDLE_BODY = /^[A-Za-z0-9]{4,20}$/;
const TERMINAL_STATUSES = new Set([401, 403, 404, 410]);

/** "<prefix>~abc123" -> { handle: "<prefix>~abc123", body: "abc123" } */
function parseSessionHandle(raw) {
  const input = String(raw || "").trim();
  if (!input) {
    throw new Error("No session ID given. Set SESSION_ID in .env or config.js.");
  }
  const tilde = input.indexOf("~");
  const prefix = tilde >= 0 ? input.slice(0, tilde + 1) : "JUNE-X~";
  const body = tilde >= 0 ? input.slice(tilde + 1) : input;
  if (!HANDLE_BODY.test(body)) {
    throw new Error(
      `Invalid session ID body "${body}". Expected 4-20 letters or digits after the prefix.`,
    );
  }
  return { handle: prefix + body, body };
}

/** base64 -> gunzip -> JSON, or a plain JSON body */
function decodeSessionPayload(payload) {
  const raw = String(payload || "").trim();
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

/**
 * Writes every bundled auth-state file into session/ and returns the creds path.
 * The bundle is { v: 2, files: { "creds.json": {...}, "app-state-sync-key-*.json": {...},
 * "app-state-sync-version-*.json": {...}, "device-list-*.json": {...},
 * "identity-key-*.json": {...} } }. Every entry is written so useMultiFileAuthState
 * restores a complete session (app-state, device-list, identity — not just creds).
 */
async function saveSessionBundle(bundle) {
  const sessionDir = path.join(process.cwd(), "session");
  if (!fs.existsSync(sessionDir)) {
    fs.mkdirSync(sessionDir, { recursive: true });
  }
  if (!bundle || typeof bundle.files !== "object" || !bundle.files["creds.json"]) {
    throw new Error(
      "Session is not a multi-file bundle (v2) — it must contain creds.json + " +
        "app-state-sync-key/version + device-list + identity-key. Re-pair to get the new format.",
    );
  }
  for (const [name, content] of Object.entries(bundle.files)) {
    const filePath = path.join(sessionDir, name);
    const data = typeof content === "string" ? content : JSON.stringify(content, null, 2);
    fs.writeFileSync(filePath, data, "utf8");
  }
  return path.join(sessionDir, "creds.json");
}

/**
 * Download a session from the session server and store it locally.
 * Called from index.js as: await session(config.sessionId)
 */
module.exports = async function session(sessionId) {
  const input = String(sessionId || "").trim();
  if (!input) {
    throw new Error("No session ID given. Set SESSION_ID in .env or config.js.");
  }
  try {
    // A raw session bundle ("PREFIX~<long base64(gzip(BUNDLE))>") is decoded
    // directly — no server round-trip. A short handle ("PREFIX~<4-20 alnum>")
    // is fetched from the session server. Base64 bundles are far longer than
    // any handle body, so length cleanly separates the two.
    const tilde = input.indexOf("~");
    const body = tilde >= 0 ? input.slice(tilde + 1) : input;

    let bundle;
    if (body.length > 40) {
      console.log("[ 🔄 ] Decoding session bundle from SESSION_ID");
      bundle = decodeSessionPayload(input);
    } else {
      const { handle } = parseSessionHandle(input);
      console.log(`[ 🔄 ] Downloading session (${handle}) from ${SERVER_URL}`);
      bundle = await fetchSessionCredentials(handle);
    }

    const sessionDir = await saveSessionBundle(bundle);
    console.log("[ ✅ ] Session loaded and saved successfully");
    console.log(`[ 📁 ] Saved to ${sessionDir}`);
    return bundle;
  } catch (err) {
    console.error("❌ Error loading session:", err.message);
    throw err;
  }
}
module.exports.parseSessionHandle = parseSessionHandle;
module.exports.decodeSessionPayload = decodeSessionPayload;
module.exports.SERVER_URL = SERVER_URL;
module.exports.DEFAULT_SESSION_SERVER_URL = DEFAULT_SESSION_SERVER_URL;
