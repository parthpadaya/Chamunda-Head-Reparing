"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2, Lock, ShieldCheck } from "lucide-react";
import { DEMO_ADMIN, useAuth } from "@/store/auth";
import { Field, inputCls } from "@/components/forms/Field";
import { Button } from "@/components/common/Button";

export function AdminGate() {
  const user = useAuth((s) => s.user);
  const login = useAuth((s) => s.login);
  const logout = useAuth((s) => s.logout);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await login(identifier, password);
      if (!res.ok) {
        setError(res.error ?? "Invalid admin credentials.");
        return;
      }
      const nextUser = useAuth.getState().user;
      if (nextUser?.role !== "admin") {
        setError("This account is a customer account. Sign in with Admin credentials.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-5 py-36 sm:px-8">
      <div className="glow-border rounded-2xl bg-card p-6 sm:p-10">
        <div className="flex items-center gap-3 text-accent">
          <ShieldCheck size={24} />
          <p className="text-xs font-semibold uppercase tracking-[0.28em]">Admin Control Access</p>
        </div>
        <h1 className="font-display mt-3 text-3xl font-bold uppercase">Workshop Admin Login</h1>
        <p className="mt-2 text-sm text-mute">
          Sign in as administrator to manage products, customer orders, repair enquiries, tracking stages, services, gallery, reviews, and business details.
        </p>

        {user && user.role !== "admin" && (
          <div className="mt-5 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
            Currently signed in as customer <strong>{user.name}</strong>.{" "}
            <button type="button" onClick={() => void logout()} className="underline hover:text-white">
              Sign out
            </button>{" "}
            or enter Admin credentials below.
          </div>
        )}

        {error && (
          <p role="alert" className="mt-5 rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <form onSubmit={(e) => void submit(e)} className="mt-6 space-y-5">
          <Field label="Admin Email or Username" required htmlFor="adm-id">
            <input
              id="adm-id"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={DEMO_ADMIN.identifier}
              className={inputCls}
              required
            />
          </Field>
          <Field label="Admin Password" required htmlFor="adm-pass">
            <div className="relative">
              <input
                id="adm-pass"
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className={`${inputCls} pr-12`}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-mute hover:text-accent"
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-mute">
            <span>
              Demo: <code className="text-silver">{DEMO_ADMIN.identifier}</code> /{" "}
              <code className="text-silver">{DEMO_ADMIN.password}</code>
            </span>
            <button
              type="button"
              onClick={() => {
                setIdentifier(DEMO_ADMIN.identifier);
                setPassword(DEMO_ADMIN.password);
                setError("");
              }}
              className="font-semibold uppercase tracking-wider text-accent hover:underline"
            >
              Fill Admin Demo
            </button>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? <><Loader2 size={16} className="animate-spin" /> Signing In…</> : <><Lock size={16} /> Unlock Admin Panel</>}
          </Button>
        </form>
      </div>
    </div>
  );
}
