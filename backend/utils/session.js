/**
 * Session Utilities
 * Generates unique session identifiers allotted to users after login
 * and records persistent audit trails in Supabase without exposing IDs in menus.
 */

const crypto = require("crypto");
const logger = require("./logger");

/**
 * Generate a UUID v4 session ID (e.g. 3cad2acc-ccb6-452d-a599-3bd5a4e84adb)
 */
const generateSessionId = () => {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  // Fallback for older Node runtimes without crypto.randomUUID
  const bytes = crypto.randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // Version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // Variant 10
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

const extractRequestMeta = (req) => {
  if (!req || !req.headers) return { ipAddress: null, userAgent: null };
  const forwarded = req.headers["x-forwarded-for"];
  const ipAddress = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === "string"
    ? forwarded.split(",")[0].trim()
    : req.ip || null;
  const rawUa = req.headers["user-agent"];
  const userAgent = typeof rawUa === "string" ? rawUa.slice(0, 512) : null;
  return { ipAddress, userAgent };
};

/**
 * Persist session ID on `users` and log full session metadata to `user_sessions` if available.
 */
const recordUserSession = async ({
  supabase,
  userId,
  email = null,
  sessionId,
  authProvider = "password",
  req = null,
}) => {
  if (!supabase || !userId || !sessionId) return;

  const nowIso = new Date().toISOString();
  const { ipAddress, userAgent } = extractRequestMeta(req);

  try {
    await supabase
      .from("users")
      .update({ sessionId })
      .eq("id", userId);
  } catch (err) {
    logger.warn("session_user_update_failed", { userId, error: err?.message });
  }

  logger.info("user_session_recorded", {
    userId,
    sessionId,
    authProvider,
    ipAddress,
  });

  try {
    await supabase.from("user_sessions").insert([
      {
        session_id: sessionId,
        user_id: userId,
        email: email ? String(email).toLowerCase() : null,
        auth_provider: authProvider,
        ip_address: ipAddress,
        user_agent: userAgent,
        status: "active",
        started_at: nowIso,
        last_seen_at: nowIso,
      },
    ]);
  } catch (_) {
    // Table may not be migrated yet in all environments; users.sessionId and logs retain the record.
  }
};

/**
 * Mark a session ended in `user_sessions` while keeping `users.sessionId` stored for audit recovery.
 */
const endUserSession = async ({ supabase, userId, sessionId = null }) => {
  if (!supabase || !userId) return;
  const nowIso = new Date().toISOString();

  logger.info("user_session_ended", { userId, sessionId });

  try {
    let query = supabase
      .from("user_sessions")
      .update({ status: "ended", ended_at: nowIso, last_seen_at: nowIso })
      .eq("user_id", userId)
      .eq("status", "active");

    if (sessionId) {
      query = query.eq("session_id", sessionId);
    }

    await query;
  } catch (_) {
    // Graceful no-op when user_sessions table is absent
  }
};

module.exports = {
  generateSessionId,
  recordUserSession,
  endUserSession,
};
