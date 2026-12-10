"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { contactSchema, type ContactValues } from "@/lib/schemas";
import { Field, inputCls } from "./Field";
import { Button } from "@/components/common/Button";
import { waLink } from "@/data/business";

export function ContactForm() {
  const [sent, setSent] = useState<ContactValues | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ContactValues>({ resolver: zodResolver(contactSchema), mode: "onTouched" });

  // BACKEND INTEGRATION POINT: POST values to an API route here.
  const onSubmit = async (v: ContactValues) => {
    await new Promise((r) => setTimeout(r, 700));
    setSent(v);
  };

  if (sent) {
    return (
      <div className="glow-border rounded-xl bg-card p-8 text-center" role="status">
        <CheckCircle2 className="mx-auto text-accent" size={48} />
        <h3 className="font-display mt-4 text-2xl uppercase">Message prepared</h3>
        <p className="mt-2 text-sm text-mute">This demo form does not send messages yet. To reach the shop now, send it via WhatsApp.</p>
        <div className="mt-6"><Button href={waLink(`Hello Chamunda Head Reparing, this is ${sent.name} (${sent.mobile}). ${sent.message}`)} variant="whatsapp"><MessageCircle size={15} /> Send on WhatsApp</Button></div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="glow-border space-y-5 rounded-xl bg-card p-6 sm:p-8">
      <h3 className="font-display text-2xl font-bold uppercase">Send a message</h3>
      <Field label="Name" required htmlFor="c-name" error={errors.name?.message}><input id="c-name" className={inputCls} {...register("name")} /></Field>
      <Field label="Mobile Number" required htmlFor="c-mobile" error={errors.mobile?.message}><input id="c-mobile" inputMode="numeric" maxLength={10} className={inputCls} {...register("mobile")} /></Field>
      <Field label="Message" required htmlFor="c-msg" error={errors.message?.message}><textarea id="c-msg" rows={4} className={inputCls} {...register("message")} /></Field>
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Preparing…" : "Send Message"}</Button>
    </form>
  );
}
