// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import HeroPresentation from "./HeroPresentation";

afterEach(cleanup);

const hero = {
	language: "en" as const,
	introBadgeEn: "COMPASSIONATE • PROFESSIONAL • PATIENT-FOCUSED",
	introBadgeBn: "সহানুভূতিশীল • পেশাদার • রোগীকেন্দ্রিক",
	taglineEn: "Dr. Arman Kabir Care",
	taglineBn: "ডা. আরমান কবির কেয়ার",
	subheadingEn: "Consultation and patient care",
	subheadingBn: "চিকিৎসা পরামর্শ ও রোগীসেবা",
	heroTaglineEn: "Your health is our commitment.",
	heroTaglineBn: "আপনার সুস্থতাই আমাদের অঙ্গীকার।",
	heroDescriptionEn: "English description",
	heroDescriptionBn: "বাংলা বিবরণ",
	cta1Label: "Book Appointment",
	cta1LabelBn: "অ্যাপয়েন্টমেন্ট নিন",
	cta2Label: "Emergency Contact",
	cta2LabelBn: "জরুরি যোগাযোগ",
	patientCareTextEn: "Trusted patient care",
	patientCareTextBn: "বিশ্বস্ত রোগীসেবা",
	service1LabelEn: "Professional consultation",
	service1LabelBn: "পেশাদার পরামর্শ",
	service2LabelEn: "Patient-focused approach",
	service2LabelBn: "রোগীকেন্দ্রিক পদ্ধতি",
	service3LabelEn: "Easy appointments",
	service3LabelBn: "সহজ অ্যাপয়েন্টমেন্ট",
	cta1Destination: "#appointments",
	cta2Destination: "#emergency",
	published: true,
};

describe("HeroPresentation", () => {
	it("renders English-only content and exactly three fixed services", () => {
		render(<HeroPresentation preview hero={hero} language="en" />);

		expect(screen.getByText("Dr. Arman Kabir Care")).toBeTruthy();
		expect(screen.getByText("Your health is our commitment.")).toBeTruthy();
		expect(screen.queryByText("ডা. আরমান কবির কেয়ার")).toBeNull();
		expect(screen.queryByText("বাংলা বিবরণ")).toBeNull();
		expect(screen.getAllByTestId("hero-service")).toHaveLength(3);
	});

	it("renders Bangla-only content", () => {
		render(<HeroPresentation preview hero={hero} language="bn" />);

		expect(screen.getByText("ডা. আরমান কবির কেয়ার")).toBeTruthy();
		expect(screen.getByText("আপনার সুস্থতাই আমাদের অঙ্গীকার।")).toBeTruthy();
		expect(screen.queryByText("Dr. Arman Kabir Care")).toBeNull();
		expect(screen.queryByText("English description")).toBeNull();
	});

	it("renders the fixed doctor illustration and calls the emergency action", () => {
		const onEmergency = vi.fn();
		render(
			<HeroPresentation hero={hero} onEmergency={onEmergency} language="en" />,
		);

		expect(
			screen.getByRole("img", { name: "Doctor illustration" }),
		).toBeTruthy();
		screen.getByRole("button", { name: "Emergency Contact" }).click();
		expect(onEmergency).toHaveBeenCalledOnce();
	});

	it("uses cta2Destination for the emergency action", () => {
		const onEmergency = vi.fn();
		render(
			<HeroPresentation
				hero={{ ...hero, cta2Destination: "#emergency" }}
				onEmergency={onEmergency}
				language="en"
			/>,
		);
		screen.getByRole("button", { name: "Emergency Contact" }).click();
		expect(onEmergency).toHaveBeenCalledOnce();
	});

	it("falls back safely for missing or unsafe emergency destinations", () => {
		const onEmergency = vi.fn();
		const { rerender } = render(
			<HeroPresentation hero={{ ...hero, cta2Destination: "" }} onEmergency={onEmergency} language="en" />,
		);
		screen.getByRole("button", { name: "Emergency Contact" }).click();
		expect(onEmergency).toHaveBeenCalledOnce();

		rerender(
			<HeroPresentation hero={{ ...hero, cta2Destination: "javascript:alert(1)" }} onEmergency={onEmergency} language="en" />,
		);
		screen.getByRole("button", { name: "Emergency Contact" }).click();
		expect(onEmergency).toHaveBeenCalledTimes(2);
	});

	it("does not execute emergency actions in preview mode", () => {
		const onEmergency = vi.fn();
		render(
			<HeroPresentation hero={{ ...hero, cta2Destination: "#emergency" }} preview onEmergency={onEmergency} language="en" />,
		);
		screen.getByRole("button", { name: "Emergency Contact" }).click();
		expect(onEmergency).not.toHaveBeenCalled();
	});

	it("opens a valid external emergency destination in public mode", () => {
		const open = vi.spyOn(window, "open").mockImplementation(() => null);
		render(
			<HeroPresentation
				hero={{ ...hero, cta2Destination: "https://example.com/emergency" }}
				language="en"
			/>,
		);
		screen.getByRole("button", { name: "Emergency Contact" }).click();
		expect(open).toHaveBeenCalledWith(
			"https://example.com/emergency",
			"_blank",
			"noopener,noreferrer",
		);
		open.mockRestore();
	});

	it("uses the configured safe appointment destination", () => {
		render(
			<HeroPresentation
				hero={{ ...hero, cta1Destination: "/appointments" }}
				language="en"
			/>,
		);

		expect(
			screen
				.getByRole("link", { name: "Book Appointment" })
				.getAttribute("href"),
		).toBe("/appointments");
	});

	it("falls back from an unsafe appointment destination", () => {
		render(
			<HeroPresentation
				hero={{ ...hero, cta1Destination: "javascript:alert(1)" }}
				language="en"
			/>,
		);

		expect(
			screen
				.getByRole("link", { name: "Book Appointment" })
				.getAttribute("href"),
		).toBe("#appointments");
	});
});
