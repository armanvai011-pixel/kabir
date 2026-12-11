// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import ClinicPage from "./ClinicPage";
import type { ClinicPageContent } from "@/services/publicContent";

afterEach(cleanup);

const page: ClinicPageContent = {
	visible: true,
	pageTitleEn: "Our Clinic",
	pageTitleBn: "আমাদের ক্লিনিক",
	introEn: "Published clinic introduction.",
	introBn: "প্রকাশিত পরিচিতি.",
	sections: [
		{
			type: "story",
			visible: true,
			headingEn: "Our Story",
			headingBn: "আমাদের গল্প",
			descriptionEn: "Approved story.",
			descriptionBn: "অনুমোদিত গল্প.",
			galleryImageIds: [],
			items: [],
		},
		{
			type: "services",
			visible: false,
			headingEn: "Services",
			headingBn: "সেবা",
			descriptionEn: "Unpublished services.",
			descriptionBn: "অপ্রকাশিত সেবা.",
			galleryImageIds: [],
			items: [],
		},
	],
};

describe("ClinicPage", () => {
	it("renders only visible published sections and the existing appointment route", async () => {
		render(
			<LanguageProvider>
				<ClinicPage previewContent={page} previewImages={[]} />
			</LanguageProvider>,
		);

		expect(await screen.findByRole("heading", { name: "Our Clinic" })).toBeTruthy();
		expect(screen.getByText("Approved story.")).toBeTruthy();
		expect(screen.queryByText("Unpublished services.")).toBeNull();
		expect(
			screen.getAllByRole("link", { name: /appointment/i }).every(
				(link) => link.getAttribute("href") === "/Appointments",
			),
		).toBe(true);
	});
});
