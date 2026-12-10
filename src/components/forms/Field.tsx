import type { ReactNode } from "react";

export const inputCls = "w-full rounded-sm border border-line bg-ink px-4 py-3 text-sm text-white outline-none transition placeholder:text-mute/50 focus:border-accent focus:shadow-[0_0_0_3px_rgba(255,106,0,0.15)]";

export function Field({ label, error, required, children, htmlFor }: { label: string; error?: string; required?: boolean; children: ReactNode; htmlFor: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-silver">
        {label} {required ? <span className="text-accent">*</span> : <span className="text-mute normal-case tracking-normal">(optional)</span>}
      </label>
      {children}
      {error && <p role="alert" className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}
