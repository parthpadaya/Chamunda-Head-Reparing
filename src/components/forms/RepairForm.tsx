"use client";

import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Loader2, MessageCircle, X } from "lucide-react";
import { repairSchema, type RepairFormValues } from "@/lib/schemas";
import { submitRepairEnquiry } from "@/lib/enquiries";
import { BRANDS, REPAIR_SERVICES, YEARS, getBrandsForCategory, getModelsForBrand } from "@/data/vehicles";
import { WA_MESSAGES, waLink } from "@/data/business";
import { Field, inputCls } from "./Field";
import { Button } from "@/components/common/Button";
import { useNotifications } from "@/store/notifications";

const steps = ["Customer", "Vehicle", "Repair", "Confirm"];
const stepFields: (keyof RepairFormValues)[][] = [
  ["name", "mobile", "email"],
  ["vehicleType", "brand", "model", "year", "engineModel"],
  ["service", "problem", "contactMethod"],
  [],
];
const MAX_FILES = 5;
const MAX_SIZE = 5 * 1024 * 1024;

export function RepairForm() {
  const sp = useSearchParams();
  const t = sp.get("type");
  const initBrand = sp.get("brand") ?? "";
  const initModel = sp.get("model") ?? "";
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [customModel, setCustomModel] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const { register, control, handleSubmit, trigger, getValues, setValue, formState: { errors } } = useForm<RepairFormValues>({
    resolver: zodResolver(repairSchema),
    mode: "onTouched",
    defaultValues: {
      name: "", mobile: "", email: "", brand: initBrand, model: initModel, year: "", engineModel: "",
      vehicleType: t === "car" || t === "diesel" ? t : undefined,
      service: sp.get("service") ?? "",
      problem: "",
      contactMethod: "whatsapp",
    },
  });

  const selectedType = useWatch({ control, name: "vehicleType" });
  const selectedBrand = useWatch({ control, name: "brand" });
  const selectedModel = useWatch({ control, name: "model" });
  const availableBrands = selectedType ? getBrandsForCategory(selectedType) : BRANDS;
  const availableModels = selectedBrand ? getModelsForBrand(selectedBrand, selectedType) : [];
  const showTextModel = !selectedBrand || selectedBrand === "Other" || availableModels.length === 0 || customModel;

  const go = async (n: number) => {
    if (n > step) {
      const ok = await trigger(stepFields[step]);
      if (!ok) return;
    }
    setDir(n > step ? 1 : -1);
    setStep(n);
    const rect = formRef.current?.getBoundingClientRect();
    if (rect && rect.top < 90) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const onFiles = (list: FileList | null) => {
    if (!list) return;
    setFileError("");
    const next = [...files];
    for (const f of Array.from(list)) {
      if (!f.type.startsWith("image/")) { setFileError("Only image files are allowed."); continue; }
      if (f.size > MAX_SIZE) { setFileError(`${f.name} is larger than 5 MB.`); continue; }
      if (next.length >= MAX_FILES) { setFileError(`Maximum ${MAX_FILES} images.`); break; }
      next.push(f);
    }
    setFiles(next);
    if (fileRef.current) fileRef.current.value = "";
  };

  const onSubmit = async (v: RepairFormValues) => {
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await submitRepairEnquiry(v, files);
      setDone(res.reference);
      useNotifications.getState().pushToast({
        category: "enquiry",
        title: `Enquiry ${res.reference} Sent`,
        message: `Your ${v.brand} ${v.model} repair request was sent to the workshop admin.`,
        href: "/repair-tracking",
      });
      void useNotifications.getState().syncNotifications();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to submit repair request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    const v = getValues();
    const msg = `${WA_MESSAGES.repair}\nReference (demo): ${done}\nName: ${v.name}\nMobile: ${v.mobile}\nVehicle: ${v.brand} ${v.model} ${v.year} (${v.vehicleType})\nEngine: ${v.engineModel}\nService: ${v.service}\nProblem: ${v.problem}`;
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glow-border mx-auto max-w-2xl rounded-2xl bg-card p-8 text-center sm:p-12" role="status">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.2 }} className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-accent shadow-[0_0_50px_#ff6a00]">
          <svg viewBox="0 0 24 24" className="h-12 w-12 text-ink" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><motion.path d="M5 12l5 5L20 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 0.5 }} /></svg>
        </motion.div>
        <h2 className="font-display mt-6 text-3xl font-bold uppercase">Request Prepared</h2>
        <p className="mt-3 text-silver">Thank you, {v.name}. Your repair request has been recorded in this demo.</p>
        <div className="mx-auto mt-6 max-w-sm rounded-lg border border-dashed border-accent/60 bg-ink p-4">
          <p className="text-[11px] uppercase tracking-[0.25em] text-mute">Demo reference number</p>
          <p className="font-display text-3xl font-bold tracking-wider text-accent">{done}</p>
        </div>
        <p className="mx-auto mt-6 max-w-md text-sm text-mute">This website is a frontend demo – your details have <strong className="text-silver">not</strong> been sent to the shop yet. To reach the shop right now, tap WhatsApp below. The final repair quotation depends on physical inspection of the engine head.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href={waLink(msg)} variant="whatsapp" size="lg"><MessageCircle size={16} /> Send on WhatsApp</Button>
          <Button href="/repair-tracking" variant="secondary" size="lg">Repair Tracking</Button>
        </div>
      </motion.div>
    );
  }

  const v = getValues();
  const review: [string, string][] = [
    ["Name", v.name], ["Mobile", v.mobile], ["Email", v.email || "—"],
    ["Vehicle type", v.vehicleType === "car" ? "Car" : "Diesel"], ["Brand / Model", `${v.brand} ${v.model}`], ["Year", v.year], ["Engine model", v.engineModel],
    ["Service", v.service], ["Problem", v.problem], ["Contact via", v.contactMethod], ["Images", `${files.length} attached`],
  ];

  return (
    <form ref={formRef} onSubmit={handleSubmit(onSubmit)} noValidate className="glow-border mx-auto max-w-3xl scroll-mt-24 rounded-2xl bg-card p-6 sm:p-10">
      <ol className="mb-10 flex items-center" aria-label="Form progress">
        {steps.map((s, i) => (
          <li key={s} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <span className={`font-display flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold transition-all duration-500 ${i < step ? "border-accent bg-accent text-ink" : i === step ? "border-accent text-accent shadow-[0_0_18px_rgba(255,106,0,0.6)]" : "border-line text-mute"}`} aria-current={i === step ? "step" : undefined}>{i < step ? <Check size={16} /> : i + 1}</span>
              <span className={`hidden text-[10px] font-semibold uppercase tracking-widest sm:block ${i === step ? "text-white" : "text-mute"}`}>{s}</span>
            </div>
            {i < steps.length - 1 && <div className="mx-2 mb-5 h-[2px] flex-1 overflow-hidden bg-line sm:mb-6"><div className="h-full bg-accent transition-all duration-500" style={{ width: i < step ? "100%" : "0%" }} /></div>}
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait" initial={false} custom={dir}>
        <motion.div key={step} initial={{ opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -40 }} transition={{ duration: 0.3 }} className="space-y-5">
          {step === 0 && (
            <>
              <h2 className="font-display text-2xl font-bold uppercase">Customer Details</h2>
              <Field label="Full Name" required htmlFor="name" error={errors.name?.message}><input id="name" autoComplete="name" className={inputCls} {...register("name")} /></Field>
              <Field label="Mobile Number" required htmlFor="mobile" error={errors.mobile?.message}><input id="mobile" inputMode="numeric" maxLength={10} autoComplete="tel-national" placeholder="10-digit number" className={inputCls} {...register("mobile")} /></Field>
              <Field label="Email" htmlFor="email" error={errors.email?.message}><input id="email" type="email" autoComplete="email" className={inputCls} {...register("email")} /></Field>
            </>
          )}
          {step === 1 && (
            <>
              <h2 className="font-display text-2xl font-bold uppercase">Vehicle Details</h2>
              <Field label="Car or Diesel" required htmlFor="vehicleType" error={errors.vehicleType?.message}>
                <select
                  id="vehicleType"
                  className={inputCls}
                  {...register("vehicleType", {
                    onChange: () => {
                      setValue("brand", "");
                      setValue("model", "");
                      setCustomModel(false);
                    },
                  })}
                >
                  <option value="">Select</option>
                  <option value="car">Car (Petrol)</option>
                  <option value="diesel">Diesel</option>
                </select>
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Vehicle Brand" required htmlFor="brand" error={errors.brand?.message}>
                  <select
                    id="brand"
                    className={inputCls}
                    {...register("brand", {
                      onChange: () => {
                        setValue("model", "");
                        setCustomModel(false);
                      },
                    })}
                  >
                    <option value="">Select brand</option>
                    {availableBrands.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </Field>
                <Field label="Vehicle Model" required htmlFor="model" error={errors.model?.message}>
                  {showTextModel ? (
                    <div className="space-y-1.5">
                      <input id="model" placeholder="Enter vehicle model" className={inputCls} {...register("model")} />
                      {availableModels.length > 0 && (
                        <button type="button" onClick={() => { setCustomModel(false); setValue("model", ""); }} className="text-[11px] font-semibold uppercase tracking-wider text-accent hover:underline">
                          Choose from {selectedBrand} model list
                        </button>
                      )}
                    </div>
                  ) : (
                    <select
                      id="model"
                      className={inputCls}
                      value={selectedModel}
                      onChange={(e) => {
                        if (e.target.value === "__other__") {
                          setCustomModel(true);
                          setValue("model", "", { shouldValidate: false });
                        } else {
                          setValue("model", e.target.value, { shouldValidate: true, shouldTouch: true });
                        }
                      }}
                    >
                      <option value="">Select model</option>
                      {availableModels.map((m) => <option key={m} value={m}>{m}</option>)}
                      <option value="__other__">Other / Enter manually</option>
                    </select>
                  )}
                </Field>
                <Field label="Manufacturing Year" required htmlFor="year" error={errors.year?.message}>
                  <select id="year" className={inputCls} {...register("year")}><option value="">Select year</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
                </Field>
                <Field label="Engine Model" required htmlFor="engineModel" error={errors.engineModel?.message}><input id="engineModel" placeholder="e.g. 1.3 DDiS / D13A" className={inputCls} {...register("engineModel")} /></Field>
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <h2 className="font-display text-2xl font-bold uppercase">Repair Information</h2>
              <Field label="Required Service" required htmlFor="service" error={errors.service?.message}>
                <select id="service" className={inputCls} {...register("service")}><option value="">Select service</option>{REPAIR_SERVICES.map((s) => <option key={s}>{s}</option>)}</select>
              </Field>
              <Field label="Problem Description" required htmlFor="problem" error={errors.problem?.message}><textarea id="problem" rows={4} placeholder="Overheating, coolant loss, white smoke, noise…" className={inputCls} {...register("problem")} /></Field>
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-silver">Upload Engine Head Images <span className="normal-case tracking-normal text-mute">(optional, up to {MAX_FILES})</span></p>
                <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-md border-2 border-dashed border-line py-8 text-sm text-mute transition hover:border-accent hover:text-accent"><ImagePlus /> Click to choose images</button>
                <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} aria-label="Upload engine head images" />
                {fileError && <p role="alert" className="mt-1.5 text-xs text-red-400">{fileError}</p>}
                {files.length > 0 && (
                  <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {files.map((f, i) => (
                      <li key={f.name + i} className="relative aspect-square overflow-hidden rounded-md border border-line">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={URL.createObjectURL(f)} alt={f.name} className="h-full w-full object-cover" />
                        <button type="button" onClick={() => setFiles(files.filter((_, x) => x !== i))} aria-label={`Remove ${f.name}`} className="absolute right-1 top-1 rounded-full bg-ink/80 p-1 hover:text-accent"><X size={14} /></button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <fieldset>
                <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-silver">Preferred Contact Method <span className="text-accent">*</span></legend>
                <div className="flex flex-wrap gap-3">
                  {[["call", "Phone call"], ["whatsapp", "WhatsApp"], ["email", "Email"]].map(([val, l]) => (
                    <label key={val} className="cursor-pointer">
                      <input type="radio" value={val} className="peer sr-only" {...register("contactMethod")} />
                      <span className="block rounded-sm border border-line px-5 py-2.5 text-sm transition peer-checked:border-accent peer-checked:bg-accent peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent2">{l}</span>
                    </label>
                  ))}
                </div>
                {errors.contactMethod && <p role="alert" className="mt-1.5 text-xs text-red-400">{errors.contactMethod.message}</p>}
              </fieldset>
            </>
          )}
          {step === 3 && (
            <>
              <h2 className="font-display text-2xl font-bold uppercase">Confirmation</h2>
              <dl className="divide-y divide-line rounded-lg border border-line bg-ink text-sm">
                {review.map(([k, val]) => <div key={k} className="flex justify-between gap-6 px-4 py-3"><dt className="text-mute">{k}</dt><dd className="text-right capitalize">{val}</dd></div>)}
              </dl>
              <p className="rounded-md border border-accent/30 bg-accent/10 p-4 text-sm text-silver">The final repair quotation depends on <strong>physical inspection</strong> of your engine head. Your request will be logged in our workshop system with a trackable reference number.</p>
              {submitError && <p role="alert" className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{submitError}</p>}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-10 flex items-center justify-between gap-3">
        {step > 0 ? <Button variant="ghost" onClick={() => go(step - 1)} magnetic={false}><ArrowLeft size={15} /> Back</Button> : <span />}
        {step < 3 ? (
          <Button onClick={() => go(step + 1)}>Next <ArrowRight size={15} /></Button>
        ) : (
          <Button type="submit" disabled={submitting}>{submitting ? <><Loader2 size={15} className="animate-spin" /> Submitting…</> : "Submit Repair Request"}</Button>
        )}
      </div>
    </form>
  );
}
