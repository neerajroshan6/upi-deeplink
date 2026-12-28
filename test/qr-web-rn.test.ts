import { describe, expect, it, vi } from "vitest";
import { upiQrDataUrl, upiQrSvg } from "../src/qr.js";
import { choosePresentation, isUpiCapableDevice, openUpiLink } from "../src/web.js";
import { hasUpiApp, openUpiApp } from "../src/react-native.js";
import { Linking } from "react-native";

const params = { pa: "test.merchant@okbank", pn: "Test Merchant", am: 100 };

describe("qr", () => {
  it("renders SVG and PNG data URL", async () => {
    expect(await upiQrSvg(params)).toMatch(/^<svg[\s\S]*<\/svg>\s*$/);
    expect(await upiQrDataUrl("upi://pay?pa=ab@bank&pn=X", { width: 128 })).toMatch(/^data:image\/png;base64,/);
  });
  it("validates params before rendering", async () => {
    await expect(upiQrSvg({ ...params, pa: "bad" })).rejects.toThrow();
  });
});

describe("web", () => {
  it("detects mobile user agents", () => {
    expect(isUpiCapableDevice("Mozilla/5.0 (Linux; Android 14; Pixel 8)")).toBe(true);
    expect(isUpiCapableDevice("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe(false);
  });
  it("chooses link on mobile and QR on desktop", () => {
    expect(choosePresentation(params, "iPhone").kind).toBe("link");
    expect(choosePresentation(params, "Macintosh").kind).toBe("qr");
  });
  it("navigates when a location exists", () => {
    expect(openUpiLink("upi://pay?pa=ab@bank&pn=X")).toBe(false);
    const loc = { href: "" };
    vi.stubGlobal("location", loc);
    expect(openUpiLink("upi://pay?pa=ab@bank&pn=X")).toBe(true);
    expect(loc.href).toBe("upi://pay?pa=ab@bank&pn=X");
    vi.unstubAllGlobals();
  });
});

describe("react-native", () => {
  it("opens when an app can handle the URI", async () => {
    vi.spyOn(Linking, "canOpenURL").mockResolvedValue(true);
    const open = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    expect(await openUpiApp(params, { scheme: "someapp" })).toBe("opened");
    expect(open.mock.calls[0]![0]).toMatch(/^someapp:\/\/pay\?pa=test\.merchant@okbank/);
    expect(await hasUpiApp()).toBe(true);
  });
  it("reports no_app without opening", async () => {
    vi.spyOn(Linking, "canOpenURL").mockResolvedValue(false);
    const open = vi.spyOn(Linking, "openURL");
    open.mockClear();
    expect(await openUpiApp("upi://pay?pa=ab@bank&pn=X")).toBe("no_app");
    expect(open).not.toHaveBeenCalled();
  });
});
