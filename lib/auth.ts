import crypto from "crypto";
import { cookies } from "next/headers";

export const OWNER_SESSION_COOKIE = "tanvir_owner_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function getSigningSecret(): string {
  const secret = process.env.OWNER_SESSION_SECRET || process.env.OWNER_PASSWORD;
  if (!secret) {
    throw new Error("OWNER_SESSION_SECRET or OWNER_PASSWORD must be configured.");
  }
  return secret;
}

export function isOwnerAuthConfigured(): boolean {
  return Boolean(process.env.OWNER_PASSWORD && process.env.OWNER_PASSWORD.trim().length > 0);
}

export function verifyOwnerPassword(candidate: string): boolean {
  const expected = process.env.OWNER_PASSWORD;
  if (!expected || !candidate) return false;
  const a = Buffer.from(candidate, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${exp}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !isOwnerAuthConfigured()) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(`${expStr}.${nonce}`)
      .digest("hex");
    const a = Buffer.from(sig, "utf8");
    const b = Buffer.from(expectedSig, "utf8");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function isOwnerAuthenticated(): Promise<boolean> {
  try {
    const store = await cookies();
    const token = store.get(OWNER_SESSION_COOKIE)?.value;
    return verifySessionToken(token);
  } catch {
    return false;
  }
}

export function getSessionCookieOptions() {
  return {
    name: OWNER_SESSION_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
