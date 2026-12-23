"use client";

import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Download, MoreVertical, Share, ShieldCheck, Smartphone, X } from "lucide-react";
import { triggerPwaInstall, usePwaState } from "@/lib/pwa";

interface InstallAppButtonProps {
  variant?: "nav-icon" | "menu" | "footer";
  onInstalledOrAction?: () => void;
}

export function InstallAppButton({
  variant = "footer",
  onInstalledOrAction,
}: InstallAppButtonProps) {
  const { installed, isIos } = usePwaState();
  const [guideOpen, setGuideOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const handleClick = async () => {
    const outcome = await triggerPwaInstall();
    if (outcome === "manual") {
      setGuideOpen(true);
    } else if (outcome === "accepted") {
      onInstalledOrAction?.();
    }
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  if (installed) {
    if (variant === "footer") {
      return (
        <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
          <Check size={14} /> Mobile App Installed
        </span>
      );
    }
    return null;
  }

  return (
    <>
      {variant === "nav-icon" && (
        <button
          type="button"
          onClick={() => void handleClick()}
          aria-label="Install Mobile App"
          title="Install Mobile App"
          className="relative rounded-full p-2 text-accent transition hover:bg-accent/15 sm:p-2.5"
        >
          <Download size={18} />
        </button>
      )}

      {variant === "menu" && (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="flex w-full items-center justify-center gap-2 rounded-sm border border-accent/60 bg-accent/15 px-5 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.14em] text-accent transition hover:bg-accent hover:text-ink"
        >
          <Smartphone size={17} /> Install Mobile App (Android / iOS)
        </button>
      )}

      {variant === "footer" && (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-accent/55 bg-accent/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent transition hover:bg-accent hover:text-ink"
        >
          <Download size={14} /> Download / Install Mobile App
        </button>
      )}

      {isClient &&
        createPortal(
          guideOpen ? (
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
              onClick={() => setGuideOpen(false)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Install Chamunda Mobile App"
                onClick={(e) => e.stopPropagation()}
                className="glow-border w-full max-w-md rounded-2xl bg-panel p-6 shadow-2xl"
              >
                <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/50 bg-accent/15 text-accent">
                      <Smartphone size={20} />
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-bold uppercase text-white">
                        Install Mobile App
                      </h3>
                      <p className="text-xs text-mute">
                        Add Chamunda Head Reparing to your Home Screen
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGuideOpen(false)}
                    aria-label="Close install guide"
                    className="rounded-full p-1 text-silver hover:bg-white/10 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="mt-4 space-y-4 text-sm text-silver">
                  {isIos ? (
                    <div className="rounded-xl border border-accent/40 bg-card p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-accent">
                        iPhone / iPad (Safari)
                      </p>
                      <ol className="mt-2.5 space-y-2 text-xs leading-relaxed">
                        <li className="flex items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-ink">
                            1
                          </span>
                          <span>
                            Tap the <Share size={13} className="mx-0.5 inline text-accent" />{" "}
                            <strong>Share</strong> button at the bottom of Safari.
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-ink">
                            2
                          </span>
                          <span>
                            Scroll and tap <strong>Add to Home Screen</strong>.
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-ink">
                            3
                          </span>
                          <span>
                            Tap <strong>Add</strong> at the top right — app appears with your Chamunda logo!
                          </span>
                        </li>
                      </ol>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-accent/40 bg-card p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-accent">
                        Android (Chrome / Edge)
                      </p>
                      <ol className="mt-2.5 space-y-2 text-xs leading-relaxed">
                        <li className="flex items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-ink">
                            1
                          </span>
                          <span>
                            Tap the <MoreVertical size={13} className="mx-0.5 inline text-accent" />{" "}
                            <strong>Menu (3 dots)</strong> at the top right of Chrome.
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-ink">
                            2
                          </span>
                          <span>
                            Tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-ink">
                            3
                          </span>
                          <span>
                            Tap <strong>Install</strong> — launches full-screen like a native app!
                          </span>
                        </li>
                      </ol>
                    </div>
                  )}

                  <p className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                    <ShieldCheck size={14} className="mr-1.5 inline text-emerald-400" />
                    <strong>Verified HTTPS App:</strong> Installs directly from Chrome or Safari with
                    encrypted sessions and zero unsafe APK file warnings. Your personal details stay on our
                    secured server—never saved in browser storage.
                  </p>

                  <p className="text-xs text-mute">
                    Opened inside WhatsApp or Instagram? Open the link in <strong>Chrome</strong>{" "}
                    (Android) or <strong>Safari</strong> (iPhone) first to install.
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void copyUrl()}
                      className="flex flex-1 items-center justify-center gap-2 rounded-sm border border-line bg-ink py-2.5 text-xs font-semibold uppercase tracking-wider text-silver transition hover:border-accent hover:text-white"
                    >
                      {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                      {copied ? "Link Copied!" : "Copy App Link"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuideOpen(false)}
                      className="rounded-sm bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink transition hover:bg-accent2"
                    >
                      Got It
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null,
          document.body,
        )}
    </>
  );
}
