import { describe, expect, it } from "vitest";
import {
	isSafeHeroDestination,
	normalizeHeroSection,
	validateHeroSection,
} from "./heroSchema";

describe("Hero schema", () => {
	it("normalizes legacy and missing fields without exposing visual controls", () => {
		const hero = normalizeHeroSection({
			taglineEn: "Legacy heading",
			taglineBn: "লিগ্যাসি শিরোনাম",
			backgroundType: "image",
			primaryColor: "#ff0000",
			revision: 4,
		});

		expect(hero.taglineEn).toBe("Legacy heading");
		expect(hero.revision).toBe(4);
		expect(hero.schema_version).toBe(1);
		expect(hero).not.toHaveProperty("backgroundType");
		expect(hero).not.toHaveProperty("primaryColor");
	});

	it("accepts safe relative and HTTPS destinations", () => {
		expect(isSafeHeroDestination("#appointments")).toBe(true);
		expect(isSafeHeroDestination("/appointments")).toBe(true);
		expect(isSafeHeroDestination("https://example.com/appointments")).toBe(
			true,
		);
	});

	it("rejects executable and unsupported URL schemes", () => {
		expect(isSafeHeroDestination("javascript:alert(1)")).toBe(false);
		expect(isSafeHeroDestination("data:text/html,test")).toBe(false);
		const hero = normalizeHeroSection({
			cta1Destination: "javascript:alert(1)",
		});
		expect(validateHeroSection(hero)).toContain("cta1Destination");
	});

	it("accepts blank destinations as safe fallback values", () => {
		expect(isSafeHeroDestination("")).toBe(true);
		expect(isSafeHeroDestination("  ")).toBe(true);
	});

	it("rejects vbscript and malformed destinations", () => {
		expect(isSafeHeroDestination("vbscript:msgbox(1)")).toBe(false);
		expect(isSafeHeroDestination("https://")).toBe(false);
	});
});
