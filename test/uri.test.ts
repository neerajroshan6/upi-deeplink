import { describe, expect, it } from "vitest";
import { buildUpiUri, formatAmount, parseUpiAppResponse, parseUpiUri, UpiUriError, withScheme } from "../src/index.js";

const base = { pa: "test.merchant@okbank", pn: "Test Merchant & Co" };

describe("buildUpiUri", () => {
  it("encodes values, keeps '@' and orders known params", () => {
    expect(buildUpiUri({ ...base, am: 499, tn: "Policy 12/26", tr: "ORD-1" })).toBe(
      "upi://pay?pa=test.merchant@okbank&pn=Test%20Merchant%20%26%20Co&am=499.00&cu=INR&tn=Policy%2012%2F26&tr=ORD-1",
    );
  });
  it("omits amount and currency for payer-entered amounts", () => {
    expect(buildUpiUri(base)).toBe("upi://pay?pa=test.merchant@okbank&pn=Test%20Merchant%20%26%20Co");
  });
  it("appends extras without overriding known params", () => {
    const uri = buildUpiUri({ ...base, extra: { mode: "02", pa: "evil@bank" } });
    expect(uri).toContain("&mode=02");
    expect(uri.match(/pa=/g)).toHaveLength(1);
  });
  it.each([
    [{ ...base, pa: "no-at-sign" }, "INVALID_VPA"],
    [{ ...base, pn: "  " }, "MISSING_NAME"],
    [{ ...base, am: 0 }, "INVALID_AMOUNT"],
    [{ ...base, am: "10.999" }, "INVALID_AMOUNT"],
    [{ ...base, am: -5 }, "INVALID_AMOUNT"],
    [{ ...base, mc: "54" }, "INVALID_MCC"],
    [{ ...base, cu: "USD" as "INR" }, "INVALID_CURRENCY"],
  ])("rejects %o with %s", (params, code) => {
    expect(() => buildUpiUri(params)).toThrowError(expect.objectContaining({ code }));
  });
});

describe("formatAmount", () => {
  it("normalizes to 2 decimals", () => {
    expect(formatAmount(1)).toBe("1.00");
    expect(formatAmount("12.5")).toBe("12.50");
    expect(() => formatAmount(Number.NaN)).toThrow(UpiUriError);
    expect(() => formatAmount(1e21)).toThrow(UpiUriError);
  });
});

describe("parseUpiUri", () => {
  it("round-trips a built URI", () => {
    const uri = buildUpiUri({ ...base, am: "250.5", tr: "ORD-2", mc: "6300", extra: { mode: "02" } });
    expect(parseUpiUri(uri)).toEqual({ ...base, am: "250.50", cu: "INR", tr: "ORD-2", mc: "6300", extra: { mode: "02" } });
  });
  it("accepts an upper-case scheme and %40", () => {
    expect(parseUpiUri("UPI://pay?pa=a.b%40bank&pn=X").pa).toBe("a.b@bank");
  });
  it("keeps '+' literal", () => {
    expect(parseUpiUri("upi://pay?pa=ab@bank&pn=A+B").pn).toBe("A+B");
  });
  it("rejects non-pay URIs and missing payee", () => {
    expect(() => parseUpiUri("upi://mandate?pa=ab@bank")).toThrowError(expect.objectContaining({ code: "INVALID_URI" }));
    expect(() => parseUpiUri("upi://pay?pn=X")).toThrowError(expect.objectContaining({ code: "INVALID_VPA" }));
  });
});

describe("withScheme", () => {
  it("swaps the scheme", () => {
    expect(withScheme("upi://pay?pa=ab@bank&pn=X", "someapp")).toBe("someapp://pay?pa=ab@bank&pn=X");
    expect(() => withScheme("upi://pay", "bad scheme")).toThrow(UpiUriError);
  });
});

describe("parseUpiAppResponse", () => {
  it("reads keys case-insensitively", () => {
    const r = parseUpiAppResponse("txnId=T1&responseCode=00&Status=success&txnRef=ORD-1&ApprovalRefNo=A9");
    expect(r).toMatchObject({ txnId: "T1", responseCode: "00", status: "SUCCESS", txnRef: "ORD-1", approvalRefNo: "A9" });
  });
});
