"use client";

import { Clock, LogIn, MessageCircle, MonitorSmartphone, UserPlus, Users } from "lucide-react";
import { buildWaUrl, useSiteStore } from "@/store/site";
import { Button } from "@/components/common/Button";

function formatTime(iso?: string) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function AdminUsersTab() {
  const users = useSiteStore((s) => s.users);
  const loginEvents = useSiteStore((s) => s.loginEvents);
  const customers = users.filter((u) => u.role === "customer");

  return (
    <div className="space-y-10">
      {/* Live User Logins & Registrations Feed */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display flex items-center gap-2 text-2xl font-bold uppercase">
            <LogIn size={22} className="text-accent" /> Live Login &amp; Registration Activity ({loginEvents.length})
          </h3>
          <span className="text-xs text-mute">Updates automatically whenever a user logs in or registers</span>
        </div>

        {loginEvents.length === 0 ? (
          <div className="rounded-xl border border-line bg-card p-6 text-sm text-mute">
            No login events recorded yet. Sign in or create a customer account on /login from any device to see live activity here.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {loginEvents.map((ev) => (
              <div key={ev.id} className="glow-border flex items-start justify-between gap-4 rounded-xl bg-card p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        ev.eventType === "register"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-accent/20 text-accent"
                      }`}
                    >
                      {ev.eventType === "register" ? <UserPlus size={11} /> : <LogIn size={11} />}
                      {ev.eventType === "register" ? "New Signup" : "Login"}
                    </span>
                    <span className="font-semibold text-white">{ev.name}</span>
                    <span className="rounded border border-line px-1.5 py-0.5 text-[10px] uppercase text-mute">
                      {ev.role}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-silver">
                    +91 {ev.mobile}
                    {ev.email ? ` · ${ev.email}` : ""}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-mute">
                    <span className="inline-flex items-center gap-1">
                      <MonitorSmartphone size={12} /> {ev.device}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> {formatTime(ev.createdAt)}
                    </span>
                  </p>
                </div>
                {ev.role === "customer" && (
                  <Button
                    href={buildWaUrl(ev.mobile, `Hello ${ev.name}, welcome to Chamunda Head Reparing! Let us know if you need any engine head help.`)}
                    variant="whatsapp"
                    size="sm"
                  >
                    <MessageCircle size={13} />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Registered Users Directory */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display flex items-center gap-2 text-2xl font-bold uppercase">
            <Users size={22} className="text-accent" /> Registered Users ({users.length})
          </h3>
          <span className="text-xs text-silver">{customers.length} customers</span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-line bg-card">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-line bg-panel text-[11px] uppercase tracking-wider text-mute">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Mobile / Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Logins</th>
                <th className="px-4 py-3">Last Login</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-semibold text-white">{u.name}</td>
                  <td className="px-4 py-3 text-silver">
                    +91 {u.mobile}
                    {u.email && <span className="block text-xs text-mute">{u.email}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        u.role === "admin"
                          ? "bg-accent/20 text-accent"
                          : "bg-white/10 text-silver"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-silver">{u.loginCount}</td>
                  <td className="px-4 py-3 text-xs text-mute">{formatTime(u.lastLoginAt)}</td>
                  <td className="px-4 py-3 text-right">
                    {u.role === "customer" && (
                      <Button
                        href={buildWaUrl(u.mobile, `Hello ${u.name}, contacting you from Chamunda Head Reparing.`)}
                        variant="whatsapp"
                        size="sm"
                      >
                        <MessageCircle size={13} /> WhatsApp
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
