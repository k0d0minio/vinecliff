// Stateless admin session tokens.
//
// After a successful login we hand the browser an httpOnly cookie holding a
// signed token: `base64url(payload).hmacSignature`, where the payload is
// `<userId>.<expiryUnixSeconds>.<passwordFingerprint>`. The signature is an
// HMAC-SHA256 over the payload keyed by `AUTH_SECRET`.
//
// The password fingerprint is a short HMAC of the account's password hash
// (never the hash itself). When the password changes, the fingerprint changes,
// so `requireAdmin()` rejects every token issued before the change.
//
// Signature and expiry checks only need the secret (never the database), so
// the Edge middleware can authorise every `/admin` request without a
// round-trip. The fingerprint check needs the database and runs in
// `lib/auth/require-admin.ts`. All
// crypto here uses the Web Crypto API so it behaves identically in the Edge
// runtime and in Node server actions.

export const ADMIN_SESSION_COOKIE = "vc_admin_session";

// One week. The cookie is refreshed on each successful login.
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24 * 7;

const encoder = new TextEncoder();

export function base64urlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function base64urlDecode(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function sign(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payload)
  );
  return base64urlEncode(new Uint8Array(signature));
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/** Read the signing secret, or `null` when the app is not yet configured. */
export function authSecret(): string | null {
  return process.env.AUTH_SECRET || null;
}

// Length of the password fingerprint (base64url characters, ~132 bits).
const FINGERPRINT_LENGTH = 22;

/**
 * A short HMAC of the account's password hash, keyed with the signing secret.
 * It goes in the session token so a password change ends older sessions.
 */
export async function passwordFingerprint(
  passwordHash: string,
  secret: string
): Promise<string> {
  const mac = await sign(`password-fingerprint:${passwordHash}`, secret);
  return mac.slice(0, FINGERPRINT_LENGTH);
}

/** Mint a signed session token for the given user id and password hash. */
export async function createSessionToken(
  userId: string,
  passwordHash: string,
  secret: string,
  maxAgeSeconds: number = ADMIN_SESSION_MAX_AGE,
  nowSeconds: number = Math.floor(Date.now() / 1000)
): Promise<string> {
  const expiry = nowSeconds + maxAgeSeconds;
  const fingerprint = await passwordFingerprint(passwordHash, secret);
  const payload = `${userId}.${expiry}.${fingerprint}`;
  const signature = await sign(payload, secret);
  const encodedPayload = base64urlEncode(encoder.encode(payload));
  return `${encodedPayload}.${signature}`;
}

type SessionClaims = { userId: string; fingerprint: string | null };

async function readSessionToken(
  token: string | undefined,
  secret: string | null,
  nowSeconds: number
): Promise<SessionClaims | null> {
  if (!token || !secret) return null;

  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) return null;

  let payload: string;
  try {
    payload = new TextDecoder().decode(base64urlDecode(encodedPayload));
  } catch {
    return null;
  }

  const expectedSignature = await sign(payload, secret);
  if (!safeEqual(signature, expectedSignature)) return null;

  const [userId, expiryRaw, fingerprint] = payload.split(".");
  const expiry = Number(expiryRaw);
  if (!userId || !Number.isFinite(expiry) || expiry <= nowSeconds) return null;

  return { userId, fingerprint: fingerprint || null };
}

/**
 * Validate a session token's signature and expiry and return the user id it
 * carries, or `null` if the token is missing, malformed, expired, or signed
 * with a different secret. Needs no database, so the Edge middleware uses it.
 */
export async function verifySessionToken(
  token: string | undefined,
  secret: string | null,
  nowSeconds: number = Math.floor(Date.now() / 1000)
): Promise<string | null> {
  const claims = await readSessionToken(token, secret, nowSeconds);
  return claims?.userId ?? null;
}

/**
 * Full check: signature, expiry, and the password fingerprint against the
 * account's current password hash (from `loadPasswordHash`). Returns the user
 * id, or `null` when a check fails or the account does not exist.
 */
export async function verifyAccountSession(
  token: string | undefined,
  secret: string | null,
  loadPasswordHash: (userId: string) => Promise<string | null>,
  nowSeconds: number = Math.floor(Date.now() / 1000)
): Promise<string | null> {
  const claims = await readSessionToken(token, secret, nowSeconds);
  if (!claims || !claims.fingerprint || !secret) return null;

  const passwordHash = await loadPasswordHash(claims.userId);
  if (!passwordHash) return null;

  const expected = await passwordFingerprint(passwordHash, secret);
  if (!safeEqual(claims.fingerprint, expected)) return null;
  return claims.userId;
}
