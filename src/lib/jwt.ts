// Edge & server safe — JANGAN import node-only di sini
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "skm_session"; // admin
export const WARGA_COOKIE = "skm_warga"; // warga

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET || "dev-only-secret-change-me-contoh-2026-please-set-env";
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  sub: string;
  name: string;
  role: "admin" | "warga";
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ name: payload.name, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return {
      sub: String(payload.sub),
      name: String(payload.name ?? ""),
      role: (payload.role as "admin" | "warga") ?? "admin"
    };
  } catch {
    return null;
  }
}
