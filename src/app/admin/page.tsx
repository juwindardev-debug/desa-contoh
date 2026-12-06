"use client";

import { useEffect, useState } from "react";
import { apiMe } from "@/lib/auth";
import type { AdminSession } from "@/lib/types";
import { AdminLogin } from "@/components/admin/login";
import { AdminDashboard } from "@/components/admin/dashboard";

export default function AdminPage() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [ready, setReady] = useState(false);

  const check = async () => {
    const me = await apiMe();
    setSession(me);
    setReady(true);
  };

  useEffect(() => {
    check();
  }, []);

  if (!ready) {
    return (
      <div className="grid min-h-[100svh] place-items-center bg-ink-950">
        <div className="flex flex-col items-center gap-3 text-white/60">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-brand-400" />
          <p className="text-sm">Memuat dashboard…</p>
        </div>
      </div>
    );
  }

  if (!session) return <AdminLogin onSuccess={check} />;
  return <AdminDashboard session={session} onLogout={check} />;
}
