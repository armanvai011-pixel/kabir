import { describe, expect, it } from "vitest";
import { emergencyTelephoneUrl, isSafeExternalUrl, isSafeInternalUrl, whatsappUrl } from "./publicNavigation";

describe("public navigation destination safety", () => {
  it("accepts only safe external protocols", () => {
    expect(isSafeExternalUrl("https://example.com/page")).toBe(true);
    expect(isSafeExternalUrl("javascript:alert(1)")).toBe(false);
  });

  it("accepts internal routes and section hashes only", () => {
    expect(isSafeInternalUrl("/appointments")).toBe(true);
    expect(isSafeInternalUrl("#appointments")).toBe(true);
    expect(isSafeInternalUrl("//evil.example")).toBe(false);
  });

  it("formats valid telephone and WhatsApp values", () => {
    expect(emergencyTelephoneUrl("+8801712345678")).toBe("tel:+8801712345678");
    expect(emergencyTelephoneUrl("not-a-phone")).toBeNull();
    expect(whatsappUrl("+8801712345678")).toBe("https://wa.me/8801712345678");
  });
});
