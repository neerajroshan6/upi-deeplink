import { buildUpiUri, type UpiPayParams } from "./uri.js";

const MOBILE_UA = /Android|iPhone|iPad|iPod|Mobile/i;

/** True on phones and tablets, where a UPI link can open an app; desktops should show a QR. */
export function isUpiCapableDevice(userAgent: string = globalThis.navigator?.userAgent ?? ""): boolean {
  return MOBILE_UA.test(userAgent);
}

export type PaymentPresentation = { kind: "link"; uri: string } | { kind: "qr"; uri: string };

/** Chooses a tap-to-pay link on mobile and a QR code on desktop. */
export function choosePresentation(params: UpiPayParams | string, userAgent?: string): PaymentPresentation {
  const uri = typeof params === "string" ? params : buildUpiUri(params);
  return isUpiCapableDevice(userAgent) ? { kind: "link", uri } : { kind: "qr", uri };
}

/**
 * Navigates to the UPI URI from a user gesture. Returns false outside a browser.
 * The page cannot learn whether an app opened or the payment succeeded: poll your
 * server for the payment status after calling this.
 */
export function openUpiLink(uri: string): boolean {
  const loc = (globalThis as { location?: { href: string } }).location;
  if (!loc) return false;
  loc.href = uri;
  return true;
}
