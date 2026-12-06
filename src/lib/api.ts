import "server-only";
import { cookies } from "next/headers";
import { verifySession, SESSION_COOKIE, WARGA_COOKIE, type SessionPayload } from "./jwt";

export async function getAdmin(): Promise<SessionPayload | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const s = await verifySession(token);
  return s && s.role === "admin" ? s : null;
}

export async function getWarga(): Promise<SessionPayload | null> {
  const token = cookies().get(WARGA_COOKIE)?.value;
  if (!token) return null;
  const s = await verifySession(token);
  return s && s.role === "warga" ? s : null;
}
