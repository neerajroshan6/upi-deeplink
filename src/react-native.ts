import { Linking } from "react-native";
import { buildUpiUri, withScheme, type UpiPayParams } from "./uri.js";

export type OpenUpiResult = "opened" | "no_app";

export interface OpenUpiOptions {
  /** App-specific scheme to target one app instead of the system chooser. */
  scheme?: string;
}

/**
 * Opens a UPI app for the payment. Android 11+ needs a `<queries>` entry for the `upi`
 * scheme in AndroidManifest.xml, and iOS needs `upi` (plus any app scheme) in
 * LSApplicationQueriesSchemes, or `canOpenURL` reports no app.
 * The result says whether an app opened, not whether the payment succeeded: confirm
 * that from your server.
 */
export async function openUpiApp(input: UpiPayParams | string, opts: OpenUpiOptions = {}): Promise<OpenUpiResult> {
  const base = typeof input === "string" ? input : buildUpiUri(input);
  const uri = opts.scheme ? withScheme(base, opts.scheme) : base;
  if (!(await Linking.canOpenURL(uri))) return "no_app";
  await Linking.openURL(uri);
  return "opened";
}

/** True when at least one app handles `upi://` links. */
export const hasUpiApp = (): Promise<boolean> => Linking.canOpenURL("upi://pay");
