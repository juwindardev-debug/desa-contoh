import { getAdmin } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAdmin();
  if (!admin) return Response.json({ authenticated: false }, { status: 401 });
  return Response.json({ authenticated: true, user: admin.sub, name: admin.name });
}
