import type { PassType } from "@/lib/access-pass-config";

/** Logos chrome officiels — pack access Mother Cards (aigle INVORA). */
export function accessChromeCompletPath(type: PassType | string): string {
  const key = String(type || "invite")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const safe = /^[a-z]+$/.test(key) ? key : "invite";
  return `/brand/access/${safe}/invora-logo-complet-chrome.png`;
}

export function accessChromeSymbolePath(type: PassType | string): string {
  const key = String(type || "invite")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const safe = /^[a-z]+$/.test(key) ? key : "invite";
  return `/brand/access/${safe}/invora-symbole-chrome.png`;
}
