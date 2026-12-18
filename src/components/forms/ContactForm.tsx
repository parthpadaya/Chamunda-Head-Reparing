"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { contactSchema, type ContactValues } from "@/lib/schemas";
import { Field, inputCls } from "./Field";
import { Button } from "@/components/common/Button";
import { useNotifications } from "@/store/notifications";
import { buildWaUrl, useSiteStore } from "@/store/site";

export function ContactForm() {
  const [sent, setSent] = useState<ContactValues | null>(null);
  const [submitError, setSubmitError] = useState("");
  const addMessage = useSiteStore((s) => s.addMessage);
  const phone = useSiteStore((s) => s.business.phone);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
  });

  const onSubmit = async (v: ContactValues) => {
    setSubmitError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setSubmitError(err.error ?? "Unable to send message. Please try again.");
        return;
      }
      addMessage(v);
      setSent(v);
      useNotifications.getState().pushToast({
        category: "message",
        title: "Message Sent",
        message: "Your message has been delivered to the workshop admin.",
      });
      void useNotifications.getState().syncNotifications();
    } catch {
      setSubmitError("Network error. Please try again or contact us on WhatsApp.");
    }
  };

  if (sent) {
    return (
      <div className="glow-border rounded-xl bg-card p-8 text-center" role="status">
        <CheckCircle2 className="mx-auto text-accent" size={48} />
        <h3 className="font-display mt-4 text-2xl uppercase">Message Sent</h3>
        <p className="mt-2 text-sm text-mute">
          Thank you, {sent.name}. Your message has been received by the workshop team. You can also continue directly on WhatsApp.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            href={buildWaUrl(phone, `Hello Chamunda Head Reparing, this is ${sent.name} (${sent.mobile}). ${sent.message}`)}
            variant="whatsapp"
          >
            <MessageCircle size={15} /> Open WhatsApp
          </Button>
          <Button variant="secondary" onClick={() => setSent(null)}>
            Send Another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="glow-border space-y-5 rounded-xl bg-card p-6 sm:p-8">
      <h3 className="font-display text-2xl font-bold uppercase">Send a message</h3>
      {submitError && (
        <p role="alert" className="rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {submitError}
        </p>
      )}
      <Field label="Name" required htmlFor="c-name" error={errors.name?.message}>
        <input id="c-name" className={inputCls} {...register("name")} />
      </Field>
      <Field label="Mobile Number" required htmlFor="c-mobile" error={errors.mobile?.message}>
        <input id="c-mobile" inputMode="numeric" maxLength={10} className={inputCls} {...register("mobile")} />
      </Field>
      <Field label="Message" required htmlFor="c-msg" error={errors.message?.message}>
        <textarea id="c-msg" rows={4} className={inputCls} {...register("message")} />
      </Field>
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending…" : "Send Message"}</Button>
    </form>
  );
}
