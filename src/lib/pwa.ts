"use client";

import { useSyncExternalStore } from "react";

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt: () => Promise<void>;
}

interface PwaSnapshot {
  canNativePrompt: boolean;
  installed: boolean;
  isIos: boolean;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installedFlag = false;
let initialized = false;
const listeners = new Set<() => void>();

let cachedSnapshot: PwaSnapshot = {
  canNativePrompt: false,
  installed: false,
  isIos: false,
};

function notify() {
  const isIos =
    typeof navigator !== "undefined" &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as Window & { MSStream?: unknown }).MSStream;

  const standalone =
    installedFlag ||
    (typeof window !== "undefined" &&
      (window.matchMedia?.("(display-mode: standalone)")?.matches ||
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone)));

  cachedSnapshot = {
    canNativePrompt: deferredPrompt !== null,
    installed: standalone,
    isIos,
  };
  for (const fn of listeners) fn();
}

export function initPwa(): () => void {
  if (typeof window === "undefined") return () => {};
  if (!initialized) {
    initialized = true;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPrompt = e as BeforeInstallPromptEvent;
      notify();
    };

    const onInstalled = () => {
      deferredPrompt = null;
      installedFlag = true;
      notify();
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // Non-fatal in unsupported private browsing modes
      });
    }
    notify();
  }
  return () => {};
}

export function usePwaState(): PwaSnapshot {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => cachedSnapshot,
    () => ({ canNativePrompt: false, installed: false, isIos: false }),
  );
}

export async function triggerPwaInstall(): Promise<"accepted" | "dismissed" | "manual"> {
  if (!deferredPrompt) return "manual";
  try {
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      deferredPrompt = null;
      installedFlag = true;
      notify();
      return "accepted";
    }
    return "dismissed";
  } catch {
    return "manual";
  }
}
