/**
 * Industry-Standard Stealth Admin Gate (Edge & Node compatible via Web Crypto API)
 * - Uses HMAC-SHA256 signed stateless cookies with expiration
 * - Uses constant-time byte comparisons (resistant to timing & length side-channels)
 * - Uses __Host- cookie prefix in production to prevent subdomain cookie injection
 */

const GATE_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

export const GATE_COOKIE_NAME =
  process.env.NODE_ENV === 'production' ? '__Host-admin_gate' : 'admin_gate';

function cleanSecret(raw?: string): string {
  return (raw || '').trim().replace(/^["']|["']$/g, '');
}

export function getGateSecret(): string {
  return cleanSecret(process.env.ADMIN_GATE_SECRET);
}

export function isGateConfigured(): boolean {
  const s = getGateSecret();
  return s.length >= 16 && !/your[-_]|placeholder|example/i.test(s);
}

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function sha256Bytes(value: string): Promise<Uint8Array> {
  const encoded = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return new Uint8Array(digest);
}

async function signPayload(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return bytesToHex(new Uint8Array(sig));
}

/**
 * Constant-time comparison of a candidate key against ADMIN_GATE_SECRET.
 * Hashes both values with SHA-256 first so secret length is never leaked.
 */
export async function verifyGateSecret(candidate: string): Promise<boolean> {
  if (!isGateConfigured() || !candidate) return false;
  const [candHash, secretHash] = await Promise.all([
    sha256Bytes(candidate.trim()),
    sha256Bytes(getGateSecret()),
  ]);
  return constantTimeEqual(candHash, secretHash);
}

/**
 * Creates a signed, expiring gate cookie token: v1.<expUnixSec>.<hmacHex>
 */
export async function createGateToken(): Promise<{ token: string; maxAge: number }> {
  const exp = Math.floor(Date.now() / 1000) + GATE_TTL_SECONDS;
  const payload = `v1.${exp}`;
  const sig = await signPayload(payload, getGateSecret());
  return {
    token: `${payload}.${sig}`,
    maxAge: GATE_TTL_SECONDS,
  };
}

/**
 * Verifies a signed gate cookie token (signature + expiration).
 */
export async function verifyGateToken(token?: string | null): Promise<boolean> {
  if (!isGateConfigured() || !token) return false;

  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [version, expStr, providedSig] = parts;
  if (version !== 'v1' || !/^\d+$/.test(expStr) || !/^[a-f0-9]{64}$/i.test(providedSig)) {
    return false;
  }

  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expectedSig = await signPayload(`${version}.${expStr}`, getGateSecret());
  const enc = new TextEncoder();
  return constantTimeEqual(enc.encode(providedSig.toLowerCase()), enc.encode(expectedSig));
}
