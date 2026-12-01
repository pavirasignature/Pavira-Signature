import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import type { NextApiRequest, NextApiResponse } from "next";
import crypto from "crypto";

const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString("hex");

// ─── Lazy-load backend modules ────────────────────────────────────────────────
let _app: any = null;
let _supabase: any = null;
let _generateToken: any = null;
let _generateSessionId: any = null;
let _recordUserSession: any = null;

function getExpressApp() {
  if (!_app) {
    try {
      // @ts-ignore
      _app = require("../../../../backend/server");
    } catch (e) {
      console.error("[NextAuth] Failed to load Express backend:", e);
    }
  }
  return _app;
}

function getSupabase() {
  if (!_supabase) {
    try {
      // @ts-ignore
      _supabase = require("../../../../backend/utils/supabase").supabase;
    } catch (e) {
      console.error("[NextAuth] Failed to load Supabase client:", e);
    }
  }
  return _supabase;
}

function getGenerateToken() {
  if (!_generateToken) {
    try {
      // @ts-ignore
      _generateToken = require("../../../../backend/utils/jwt").generateToken;
    } catch (e) {
      console.error("[NextAuth] Failed to load JWT util:", e);
    }
  }
  return _generateToken;
}

function getGenerateSessionId() {
  if (!_generateSessionId) {
    try {
      // @ts-ignore
      _generateSessionId = require("../../../../backend/utils/session").generateSessionId;
    } catch (e) {
      console.error("[NextAuth] Failed to load session util:", e);
    }
  }
  return _generateSessionId;
}

function getRecordUserSession() {
  if (!_recordUserSession) {
    try {
      // @ts-ignore
      _recordUserSession = require("../../../../backend/utils/session").recordUserSession;
    } catch (e) {
      console.error("[NextAuth] Failed to load recordUserSession util:", e);
    }
  }
  return _recordUserSession;
}

// ─── Build NextAuth options ────────────────────────────────────────────────────
function buildNextAuthOptions(): NextAuthOptions {
  return {
    providers: [
      GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID || "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      }),
    ],
    secret:
      process.env.NEXTAUTH_SECRET ||
      process.env.JWT_SECRET ||
      EPHEMERAL_DEV_SECRET,
    pages: {
      signIn: "/login",
      error: "/login",
    },
    callbacks: {
      async jwt({ token, account, profile }) {
        const googleProfile = profile as any;
        if (account?.provider === "google" && googleProfile) {
          const googleId = googleProfile.sub || googleProfile.id;
          const normalizedEmail = (googleProfile.email || "")
            .toLowerCase()
            .trim();
          token.id = googleId as string;
          token.email = normalizedEmail;
          token.name = googleProfile.name as string;
          token.picture = googleProfile.picture as string;
          token.googleId = googleId;
          token.firstName = googleProfile.given_name as string;
          token.lastName = googleProfile.family_name as string;

          if (
            account ||
            !token.backendToken ||
            typeof token.backendToken !== "string" ||
            token.backendToken.startsWith("google_oauth_")
          ) {
            try {
              const supabase = getSupabase();
              const generateToken = getGenerateToken();

              if (!supabase || !generateToken) {
                throw new Error("Backend services unavailable");
              }

              let dbUser = null;

              const { data: usersByGoogleId } = await supabase
                .from("users")
                .select("*")
                .eq("googleId", googleId);

              if (usersByGoogleId && usersByGoogleId.length > 0) {
                dbUser = usersByGoogleId[0];
              } else if (normalizedEmail) {
                const { data: usersByEmail } = await supabase
                  .from("users")
                  .select("*")
                  .ilike("email", normalizedEmail);

                if (usersByEmail && usersByEmail.length > 0) {
                  const existingUser = usersByEmail[0];
                  const { data: updatedUser } = await supabase
                    .from("users")
                    .update({ googleId, isVerified: true, isActive: true })
                    .eq("id", existingUser.id)
                    .select()
                    .single();
                  dbUser = updatedUser || existingUser;
                } else {
                  const bcrypt = require("bcryptjs");
                  const randomSecret = crypto.randomBytes(32).toString("hex");
                  const hashedRandomPassword = await bcrypt.hash(randomSecret, 10);
                  const userPayload = {
                    firstName: googleProfile.given_name || "User",
                    lastName: googleProfile.family_name || "",
                    name:
                      googleProfile.name ||
                      `${googleProfile.given_name || "User"} ${
                        googleProfile.family_name || ""
                      }`.trim(),
                    email: normalizedEmail,
                    password: hashedRandomPassword,
                    googleId,
                    role: "customer",
                    isBlocked: false,
                    isVerified: true,
                    isActive: true,
                  };

                  const { data: newUser, error: insertError } = await supabase
                    .from("users")
                    .insert([userPayload])
                    .select()
                    .single();

                  if (insertError) {
                    console.error(
                      "Supabase Google User Insert Error:",
                      insertError
                    );
                  }

                  dbUser = newUser;
                }
              }

              if (dbUser) {
                if (dbUser.isBlocked || dbUser.isActive === false) {
                  throw new Error("Account is blocked or deactivated");
                }

                // Allot a fresh session ID for this login and persist in DB
                const generateSessionId = getGenerateSessionId();
                const recordUserSession = getRecordUserSession();
                const freshSessionId = generateSessionId
                  ? generateSessionId()
                  : null;
                if (freshSessionId) {
                  try {
                    const supabaseClient = getSupabase();
                    if (supabaseClient) {
                      if (recordUserSession) {
                        await recordUserSession({
                          supabase: supabaseClient,
                          userId: dbUser.id,
                          email: dbUser.email,
                          sessionId: freshSessionId,
                          authProvider: "google",
                        });
                      } else {
                        await supabaseClient
                          .from("users")
                          .update({ sessionId: freshSessionId })
                          .eq("id", dbUser.id);
                      }
                    }
                  } catch (sessionError) {
                    console.error(
                      "[NextAuth] Failed to persist session ID:",
                      sessionError
                    );
                  }
                }

                token.backendToken = generateToken(dbUser.id);
                token.backendUser = {
                  id: dbUser.id,
                  email: dbUser.email,
                  name:
                    dbUser.name ||
                    `${dbUser.firstName || ""} ${dbUser.lastName || ""}`.trim(),
                  firstName: dbUser.firstName,
                  lastName: dbUser.lastName,
                  image: dbUser.photoUrl || googleProfile.picture,
                  role: dbUser.role || "customer",
                  googleId: dbUser.googleId,
                  isVerified: true,
                  sessionId: freshSessionId || dbUser.sessionId || null,
                };
              } else {
                (token as any).backendSyncError = "Unable to sync user account";
              }
            } catch (error) {
              console.error("Supabase Google Auth Sync Error:", error);
              (token as any).backendSyncError = "Authentication sync failed";
            }
          }
        }
        return token;
      },

      async session({ session, token }) {
        if (token) {
          const backendUser = (token as any).backendUser;
          session.user = {
            ...session.user,
            ...(backendUser || {}),
            id: backendUser?.id || (token as any).id,
            googleId: (token as any).googleId,
            firstName: backendUser?.firstName || (token as any).firstName,
            lastName: backendUser?.lastName || (token as any).lastName,
            picture: (token as any).picture || session.user?.image,
            image: (token as any).picture || session.user?.image,
            email:
              backendUser?.email ||
              (token as any).email ||
              session.user?.email,
            name:
              backendUser?.name || (token as any).name || session.user?.name,
          } as typeof session.user;
          (session as any).accessToken = (token as any).backendToken;
          (session as any).sessionId =
            (token as any).backendUser?.sessionId ||
            (token as any).sessionId ||
            null;
          (session as any).authError = (token as any).backendSyncError;
        }
        return session;
      },
    },
    debug: process.env.NODE_ENV !== "production",
  };
}

// ─── NextAuth action identifiers ─────────────────────────────────────────────
const nextAuthActions = new Set([
  "signin",
  "signout",
  "session",
  "csrf",
  "providers",
  "callback",
  "_log",
  "error",
]);

// ─── Manual body parser ───────────────────────────────────────────────────────
function readRawBody(req: NextApiRequest): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    if (!req.readable) return resolve(Buffer.alloc(0));
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function ensureBodyParsed(req: NextApiRequest): Promise<void> {
  if (req.body !== undefined && req.body !== null) return;

  try {
    const rawBody = await readRawBody(req);
    if (rawBody.length === 0) {
      req.body = {};
      return;
    }

    const contentType = (req.headers["content-type"] || "").toLowerCase();

    if (contentType.includes("application/json")) {
      try {
        req.body = JSON.parse(rawBody.toString("utf-8"));
      } catch {
        req.body = {};
      }
    } else if (contentType.includes("application/x-www-form-urlencoded")) {
      const params = new URLSearchParams(rawBody.toString("utf-8"));
      req.body = Object.fromEntries(params.entries());
    } else {
      req.body = rawBody;
    }
  } catch {
    req.body = {};
  }
}

// ─── Derive the canonical URL from the incoming request ───────────────────────
// This resolves the Vercel deployment issue where NEXTAUTH_URL env var may be
// set to 'pavirasignature.in' (no www) but the actual host is 'www.pavirasignature.in'.
// By overriding NEXTAUTH_URL at runtime per-request, we ensure CSRF cookies match.
function patchNextAuthUrl(req: NextApiRequest): string | null {
  // Only override in production
  if (process.env.NODE_ENV !== "production") return null;

  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  const proto =
    req.headers["x-forwarded-proto"] || "https";
  const canonicalHost = Array.isArray(host) ? host[0] : host;

  if (!canonicalHost) return null;

  // Strip port if present
  const hostWithoutPort = canonicalHost.split(":")[0];
  const derivedUrl = `${proto}://${hostWithoutPort}`;

  const currentNextAuthUrl = process.env.NEXTAUTH_URL || "";

  // Only patch if the URL doesn't EXACTLY match the derived URL
  if (currentNextAuthUrl === derivedUrl) {
    return null; // Already correct
  }

  // Temporarily set NEXTAUTH_URL to match the actual request host
  process.env.NEXTAUTH_URL = derivedUrl;
  return derivedUrl;
}

// ─── Main route handler ───────────────────────────────────────────────────────
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Ensure body is parsed for all POST/PUT requests (since bodyParser: false is set in config)
  await ensureBodyParsed(req);

  const nextauthQuery = req.query.nextauth;
  const action = Array.isArray(nextauthQuery)
    ? nextauthQuery[0]
    : nextauthQuery;

  // ① Google OAuth, session, csrf, etc. → NextAuth
  if (action && nextAuthActions.has(action)) {
    // Patch NEXTAUTH_URL to match actual request host (fixes www vs non-www CSRF mismatch)
    patchNextAuthUrl(req);
    return NextAuth(req, res, buildNextAuthOptions());
  }

  // ② Manual auth routes (/api/auth/login, /api/auth/register, etc.) → Express
  const app = getExpressApp();
  if (!app) {
    return res.status(503).json({
      success: false,
      message: "Backend service temporarily unavailable. Please try again.",
    });
  }

  return new Promise<void>((resolve) => {
    app(req, res, (err: any) => {
      if (err) {
        console.error("Express Auth Route Error:", err);
        if (!res.headersSent) {
          res.status(500).json({ success: false, message: "Internal server error" });
        }
      }
      resolve();
    });
  });
}

export const config = {
  api: {
    /**
     * IMPORTANT: bodyParser MUST be false here.
     * NextAuth needs to read the raw body for CSRF token validation.
     * We manually parse the body in ensureBodyParsed() for Express routes.
     */
    bodyParser: false,
    externalResolver: true,
  },
};
