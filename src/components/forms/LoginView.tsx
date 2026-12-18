"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  Heart,
  Loader2,
  LogIn,
  LogOut,
  MessageCircle,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  UserCheck,
  UserPlus,
  Wrench,
} from "lucide-react";
import {
  loginSchema,
  registerSchema,
  type LoginValues,
  type RegisterValues,
} from "@/lib/schemas";
import { DEMO_ADMIN, DEMO_LOGIN, useAuth } from "@/store/auth";
import { useShop } from "@/store/shop";
import {
  buildWaUrl,
  useSiteStore,
  type OrderRecord,
  type RepairEnquiryRecord,
} from "@/store/site";
import { TRACKING_STAGES } from "@/data/gallery";
import { WA_MESSAGES } from "@/data/business";
import { Field, inputCls } from "./Field";
import { Button } from "@/components/common/Button";
import type { TrackingRecord } from "@/types";

interface AccountSummary {
  orders: OrderRecord[];
  enquiries: RepairEnquiryRecord[];
  tracking: TrackingRecord[];
}

export function LoginView() {
  const user = useAuth((s) => s.user);
  const login = useAuth((s) => s.login);
  const registerAccount = useAuth((s) => s.registerAccount);
  const logout = useAuth((s) => s.logout);
  const cartCount = useShop((s) => s.cart.reduce((n, l) => n + l.qty, 0));
  const wishCount = useShop((s) => s.wishlist.length);
  const phone = useSiteStore((s) => s.business.phone);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [accountData, setAccountData] = useState<AccountSummary>({
    orders: [],
    enquiries: [],
    tracking: [],
  });
  const [loadingAccount, setLoadingAccount] = useState(false);

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { identifier: "", password: "", remember: true },
  });

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: { name: "", mobile: "", email: "", password: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (!user) return;
    let active = true;
    const load = async () => {
      setLoadingAccount(true);
      try {
        const res = await fetch("/api/account", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as AccountSummary;
          setAccountData({
            orders: data.orders ?? [],
            enquiries: data.enquiries ?? [],
            tracking: data.tracking ?? [],
          });
        }
      } catch {
        // Ignore offline error
      } finally {
        if (active) setLoadingAccount(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [user]);

  const handleLogin = async (values: LoginValues) => {
    setAuthError("");
    setSubmitting(true);
    try {
      const res = await login(values.identifier, values.password);
      if (!res.ok) {
        setAuthError(res.error ?? "Unable to sign in.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (values: RegisterValues) => {
    setAuthError("");
    setSubmitting(true);
    try {
      const res = await registerAccount({
        name: values.name,
        mobile: values.mobile,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      if (!res.ok) {
        setAuthError(res.error ?? "Unable to create account.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setAuthError("");
    loginForm.setValue("identifier", DEMO_LOGIN.identifier, { shouldValidate: true });
    loginForm.setValue("password", DEMO_LOGIN.password, { shouldValidate: true });
  };

  const fillAdminDemo = () => {
    setAuthError("");
    loginForm.setValue("identifier", DEMO_ADMIN.identifier, { shouldValidate: true });
    loginForm.setValue("password", DEMO_ADMIN.password, { shouldValidate: true });
  };

  if (user) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-5xl space-y-8"
      >
        <div className="glow-border rounded-2xl bg-card p-6 sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-accent/60 bg-accent/15 text-accent shadow-[0_0_25px_rgba(255,106,0,0.3)]">
                <UserCheck size={28} />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
                  <CheckCircle2 size={12} /> Signed In · {user.role}
                </span>
                <h2 className="font-display mt-2 text-3xl font-bold uppercase">{user.name}</h2>
                <p className="text-sm text-mute">
                  +91 {user.mobile}
                  {user.email ? ` · ${user.email}` : ""}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {user.role === "admin" && (
                <Button href="/admin" size="md">
                  <ShieldCheck size={16} /> Open Admin Panel
                </Button>
              )}
              <Button
                variant="secondary"
                size="md"
                onClick={() => void logout()}
                ariaLabel="Sign out"
              >
                <LogOut size={16} /> Sign Out
              </Button>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/cart"
              className="group rounded-lg border border-line bg-ink/80 p-5 transition hover:border-accent"
            >
              <ShoppingCart size={20} className="text-accent" />
              <p className="font-display mt-3 text-2xl font-bold">{cartCount}</p>
              <p className="text-xs uppercase tracking-[0.18em] text-mute group-hover:text-silver">
                Cart Items →
              </p>
            </Link>
            <Link
              href="/wishlist"
              className="group rounded-lg border border-line bg-ink/80 p-5 transition hover:border-accent"
            >
              <Heart size={20} className="text-accent" />
              <p className="font-display mt-3 text-2xl font-bold">{wishCount}</p>
              <p className="text-xs uppercase tracking-[0.18em] text-mute group-hover:text-silver">
                Saved Wishlist →
              </p>
            </Link>
            <Link
              href="/repair-tracking"
              className="group rounded-lg border border-line bg-ink/80 p-5 transition hover:border-accent"
            >
              <Search size={20} className="text-accent" />
              <p className="font-display mt-3 text-2xl font-bold">{accountData.tracking.length}</p>
              <p className="text-xs uppercase tracking-[0.18em] text-mute group-hover:text-silver">
                Active Repairs →
              </p>
            </Link>
            <Link
              href="/repair-enquiry"
              className="group rounded-lg border border-line bg-ink/80 p-5 transition hover:border-accent"
            >
              <Wrench size={20} className="text-accent" />
              <p className="font-display mt-3 text-2xl font-bold">{accountData.enquiries.length}</p>
              <p className="text-xs uppercase tracking-[0.18em] text-mute group-hover:text-silver">
                My Enquiries →
              </p>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-accent/25 bg-accent/10 p-4 text-sm text-silver">
            <p>Need direct help from the Gondal workshop team?</p>
            <Button href={buildWaUrl(phone, WA_MESSAGES.general)} variant="whatsapp" size="sm">
              <MessageCircle size={15} /> WhatsApp Workshop
            </Button>
          </div>
        </div>

        {/* User's live Orders & Enquiries */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glow-border rounded-2xl bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display flex items-center gap-2 text-2xl font-bold uppercase">
                <Package size={20} className="text-accent" /> My Orders
              </h3>
              <Link href="/products" className="text-xs uppercase tracking-wider text-accent hover:underline">
                Shop Parts
              </Link>
            </div>
            {loadingAccount ? (
              <div className="h-28 animate-pulse rounded-lg bg-panel" />
            ) : accountData.orders.length === 0 ? (
              <p className="text-sm text-mute">No orders placed under +91 {user.mobile} yet.</p>
            ) : (
              <div className="space-y-3">
                {accountData.orders.map((ord) => (
                  <div key={ord.id} className="rounded-lg border border-line bg-ink p-4 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-accent">{ord.reference}</span>
                      <span className="rounded-full border border-line px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-silver">
                        {ord.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-mute">
                      {ord.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}
                    </p>
                    {ord.address && (
                      <p className="mt-1 text-xs text-mute">Address: {ord.address}</p>
                    )}
                    <p className="mt-1 text-xs text-silver">
                      Total: ₹{ord.subtotal.toLocaleString("en-IN")} · {ord.fulfillment === "workshop-pickup" ? "Workshop Pickup" : "Delivery Enquiry"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glow-border rounded-2xl bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display flex items-center gap-2 text-2xl font-bold uppercase">
                <ClipboardList size={20} className="text-accent" /> My Repair Enquiries
              </h3>
              <Link href="/repair-enquiry" className="text-xs uppercase tracking-wider text-accent hover:underline">
                New Quote
              </Link>
            </div>
            {loadingAccount ? (
              <div className="h-28 animate-pulse rounded-lg bg-panel" />
            ) : accountData.enquiries.length === 0 ? (
              <p className="text-sm text-mute">No repair enquiries submitted under +91 {user.mobile} yet.</p>
            ) : (
              <div className="space-y-3">
                {accountData.enquiries.map((enq) => {
                  const job = accountData.tracking.find(
                    (t) => t.reference.toUpperCase() === enq.reference.toUpperCase(),
                  );
                  return (
                    <div key={enq.id} className="rounded-lg border border-line bg-ink p-4 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-accent">{enq.reference}</span>
                        <span className="rounded-full border border-line px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-silver">
                          {job ? TRACKING_STAGES[job.stage] : enq.status}
                        </span>
                      </div>
                      <p className="mt-1 text-silver">
                        {enq.brand} {enq.model} · {enq.service}
                      </p>
                      {job && (
                        <Link
                          href={`/repair-tracking?ref=${encodeURIComponent(enq.reference)}`}
                          className="mt-2 inline-block text-xs font-semibold uppercase tracking-wider text-accent hover:underline"
                        >
                          Track Live Status →
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="glow-border rounded-2xl bg-card p-6 sm:p-10">
        <div className="mb-8 flex gap-2 border-b border-line pb-5" role="tablist" aria-label="Account mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => {
              setMode("login");
              setAuthError("");
            }}
            className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition ${
              mode === "login"
                ? "border-accent bg-accent text-ink"
                : "border-line bg-ink text-silver hover:border-accent"
            }`}
          >
            <LogIn size={14} /> Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            onClick={() => {
              setMode("register");
              setAuthError("");
            }}
            className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition ${
              mode === "register"
                ? "border-accent bg-accent text-ink"
                : "border-line bg-ink text-silver hover:border-accent"
            }`}
          >
            <UserPlus size={14} /> Create Account
          </button>
        </div>

        {authError && (
          <p
            role="alert"
            className="mb-6 rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {authError}
          </p>
        )}

        <AnimatePresence mode="wait">
          {mode === "login" ? (
            <motion.form
              key="login"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.22 }}
              onSubmit={loginForm.handleSubmit(handleLogin)}
              noValidate
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold uppercase">Customer &amp; Admin Sign In</h2>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={fillDemo}
                    className="text-xs font-semibold uppercase tracking-[0.16em] text-accent hover:underline"
                  >
                    Demo Customer
                  </button>
                  <button
                    type="button"
                    onClick={fillAdminDemo}
                    className="text-xs font-semibold uppercase tracking-[0.16em] text-silver hover:text-accent hover:underline"
                  >
                    Demo Admin
                  </button>
                </div>
              </div>

              <Field
                label="Mobile Number or Email"
                required
                htmlFor="login-identifier"
                error={loginForm.formState.errors.identifier?.message}
              >
                <input
                  id="login-identifier"
                  autoComplete="username"
                  placeholder="10-digit mobile or email"
                  className={inputCls}
                  {...loginForm.register("identifier")}
                />
              </Field>

              <Field
                label="Password"
                required
                htmlFor="login-password"
                error={loginForm.formState.errors.password?.message}
              >
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPass ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter password"
                    className={`${inputCls} pr-12`}
                    {...loginForm.register("password")}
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

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-silver">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[#ff6a00]"
                    {...loginForm.register("remember")}
                  />
                  Keep me signed in
                </label>
                <span className="text-mute">
                  Customer: <code className="text-silver">{DEMO_LOGIN.identifier}</code> /{" "}
                  <code className="text-silver">{DEMO_LOGIN.password}</code>
                </span>
              </div>

              <div className="pt-2">
                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? <><Loader2 size={16} className="animate-spin" /> Signing In…</> : <><LogIn size={16} /> Sign In</>}
                </Button>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="register"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22 }}
              onSubmit={registerForm.handleSubmit(handleRegister)}
              noValidate
              className="space-y-5"
            >
              <h2 className="font-display text-2xl font-bold uppercase">Create Customer Account</h2>

              <Field
                label="Full Name"
                required
                htmlFor="reg-name"
                error={registerForm.formState.errors.name?.message}
              >
                <input
                  id="reg-name"
                  autoComplete="name"
                  placeholder="Your full name"
                  className={inputCls}
                  {...registerForm.register("name")}
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Mobile Number"
                  required
                  htmlFor="reg-mobile"
                  error={registerForm.formState.errors.mobile?.message}
                >
                  <input
                    id="reg-mobile"
                    inputMode="numeric"
                    maxLength={10}
                    autoComplete="tel-national"
                    placeholder="10-digit number"
                    className={inputCls}
                    {...registerForm.register("mobile")}
                  />
                </Field>
                <Field
                  label="Email"
                  htmlFor="reg-email"
                  error={registerForm.formState.errors.email?.message}
                >
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={inputCls}
                    {...registerForm.register("email")}
                  />
                </Field>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Password"
                  required
                  htmlFor="reg-pass"
                  error={registerForm.formState.errors.password?.message}
                >
                  <div className="relative">
                    <input
                      id="reg-pass"
                      type={showPass ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Minimum 6 characters"
                      className={`${inputCls} pr-12`}
                      {...registerForm.register("password")}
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
                <Field
                  label="Confirm Password"
                  required
                  htmlFor="reg-confirm"
                  error={registerForm.formState.errors.confirmPassword?.message}
                >
                  <div className="relative">
                    <input
                      id="reg-confirm"
                      type={showConfirm ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      className={`${inputCls} pr-12`}
                      {...registerForm.register("confirmPassword")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-mute hover:text-accent"
                    >
                      {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </Field>
              </div>

              <div className="pt-2">
                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? <><Loader2 size={16} className="animate-spin" /> Creating Account…</> : <><UserPlus size={16} /> Create Account &amp; Sign In</>}
                </Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      <aside className="glow-border space-y-6 rounded-2xl bg-panel p-6 sm:p-8">
        <div className="flex items-center gap-3 text-accent">
          <ShieldCheck size={22} />
          <p className="text-xs font-semibold uppercase tracking-[0.25em]">Customer Portal</p>
        </div>
        <h3 className="font-display text-3xl font-bold uppercase leading-tight">
          Manage Your Orders, Enquiries &amp; Repairs.
        </h3>
        <ul className="space-y-4 text-sm text-silver">
          <li className="flex gap-3 border-b border-line pb-3">
            <span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-accent" />
            <span>View all placed engine head orders and live confirmation status.</span>
          </li>
          <li className="flex gap-3 border-b border-line pb-3">
            <span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-accent" />
            <span>Track your repair quote requests and workshop stage progress.</span>
          </li>
          <li className="flex gap-3 border-b border-line pb-3">
            <span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-accent" />
            <span>Secure HttpOnly session cookie authenticated directly against the server.</span>
          </li>
        </ul>
        <div className="pt-2">
          <Button href={buildWaUrl(phone, WA_MESSAGES.general)} variant="whatsapp" size="md" className="w-full">
            <MessageCircle size={16} /> Direct WhatsApp Support
          </Button>
        </div>
      </aside>
    </div>
  );
}
