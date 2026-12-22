// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import AboutPresentation from "./AboutPresentation";

afterEach(cleanup);

const about = {
	visible: true,
	clinicNameEn: "Dr. Arman Kabir Care",
	clinicNameBn: "ডা. আরমান কবির কেয়ার",
	descriptionEn: "English description",
	descriptionBn: "বাংলা বিবরণ",
	yearsExperience: 12,
	patientCount: "5000+",
	doctorCount: 3,
	specialties: ["Cardiology"],
	specialtiesBn: ["কার্ডিওলজি"],
	affiliations: ["Dhaka Medical College"],
	affiliationsBn: ["ঢাকা মেডিকেল কলেজ"],
};

describe("AboutPresentation", () => {
	it("renders English-only configured content", () => {
		render(<AboutPresentation about={about} language="en" />);
		expect(
			screen.getByRole("heading", { name: "Dr. Arman Kabir Care" }),
		).toBeTruthy();
		expect(screen.getByText("English description")).toBeTruthy();
		expect(screen.getByText("Cardiology")).toBeTruthy();
		expect(screen.getByText(/Dhaka Medical College/)).toBeTruthy();
		expect(screen.queryByText("বাংলা বিবরণ")).toBeNull();
	});

	it("renders Bangla-only configured content", () => {
		render(<AboutPresentation about={about} language="bn" />);
		expect(
			screen.getByRole("heading", { name: "ডা. আরমান কবির কেয়ার" }),
		).toBeTruthy();
		expect(screen.getByText("বাংলা বিবরণ")).toBeTruthy();
		expect(screen.getByText("কার্ডিওলজি")).toBeTruthy();
		expect(screen.getByText(/ঢাকা মেডিকেল কলেজ/)).toBeTruthy();
		expect(screen.queryByText("English description")).toBeNull();
	});

	it("falls back to the other language and retains statistics", () => {
		render(
			<AboutPresentation
				about={{
					...about,
					clinicNameBn: "",
					descriptionBn: "",
					specialtiesBn: [],
					affiliationsBn: [],
				}}
				language="bn"
			/>,
		);
		expect(
			screen.getByRole("heading", { name: "Dr. Arman Kabir Care" }),
		).toBeTruthy();
		expect(screen.getByText("English description")).toBeTruthy();
		expect(screen.getByText("5000+")).toBeTruthy();
		expect(screen.getByText("12+")).toBeTruthy();
		expect(screen.getByText("3")).toBeTruthy();
	});

	it("hides the section when unpublished outside preview", () => {
		render(
			<AboutPresentation about={{ ...about, visible: false }} language="en" />,
		);
		expect(screen.queryByRole("heading")).toBeNull();
	});

	it("shows hidden content in draft preview", () => {
		render(
			<AboutPresentation
				about={{ ...about, visible: false }}
				language="en"
				preview
			/>,
		);
		expect(
			screen.getByRole("heading", { name: "Dr. Arman Kabir Care" }),
		).toBeTruthy();
	});

	it("renders selected clinic photographs and opens the lightbox", async () => {
		const image = {
			id: 7,
			title: "Reception",
			caption: "Clinic reception",
			caption_bn: "ক্লিনিক রিসেপশন",
			alt_text: "Reception area",
			category_id: null,
			category: null,
			image_url: "/uploads/clinic-gallery/reception.jpg",
			thumbnail_url: "/uploads/clinic-gallery/reception-thumb.webp",
			width: 800,
			height: 600,
			is_featured: true,
			is_published: true,
		};
		render(<AboutPresentation about={about} language="en" galleryImages={[image]} />);
		const photo = await screen.findByRole("button", { name: /View Clinic reception/i });
		photo.click();
		await waitFor(() => expect(screen.getByRole("dialog")).toBeTruthy());
	});
});
