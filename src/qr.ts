import QRCode from "qrcode";
import { buildUpiUri, type UpiPayParams } from "./uri.js";

export interface UpiQrOptions {
  /** Module size in px for PNG / width in px for SVG. Default 256. */
  width?: number;
  /** Quiet-zone modules. Default 2. */
  margin?: number;
  /** Default "M": readable when printed and lightly damaged, without dense codes. */
  errorCorrectionLevel?: "L" | "M" | "Q" | "H";
  dark?: string;
  light?: string;
}

const toQrOptions = (o: UpiQrOptions = {}) => ({
  width: o.width ?? 256,
  margin: o.margin ?? 2,
  errorCorrectionLevel: o.errorCorrectionLevel ?? "M",
  color: { dark: o.dark ?? "#000000", light: o.light ?? "#ffffff" },
});

const asUri = (input: string | UpiPayParams) => (typeof input === "string" ? input : buildUpiUri(input));

/** SVG markup for a UPI QR code. Accepts a URI or params. */
export async function upiQrSvg(input: string | UpiPayParams, opts?: UpiQrOptions): Promise<string> {
  return QRCode.toString(asUri(input), { ...toQrOptions(opts), type: "svg" });
}

/** PNG data URL ("data:image/png;base64,...") for <img src> or React Native <Image>. */
export async function upiQrDataUrl(input: string | UpiPayParams, opts?: UpiQrOptions): Promise<string> {
  return QRCode.toDataURL(asUri(input), toQrOptions(opts));
}
