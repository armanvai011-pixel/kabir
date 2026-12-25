// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TestimonialsSection from "./TestimonialsSection";

const mocks = vi.hoisted(() => ({
  useSiteConfig: vi.fn(),
  testimonialService: {
    publicList: vi.fn(),
    adminList: vi.fn(),
    summary: vi.fn(),
  },
}));

vi.mock("@/hooks/useSiteConfig", () => ({ useSiteConfig: mocks.useSiteConfig }));
vi.mock("@/services/testimonials", () => ({ testimonialService: mocks.testimonialService }));
vi.mock("@/i18n/LanguageProvider", () => ({
  useLanguage: () => ({ language: "en", setLanguage: vi.fn() }),
}));
vi.mock("motion/react", () => {
  const MotionWrapper = ({ children }: { children: ReactNode }) => <>{children}</>;
  return { motion: { div: MotionWrapper } };
});

beforeEach(() => {
  mocks.useSiteConfig.mockReturnValue({
    config: { testimonialsSection: { heading: "Patient Feedback", headingBn: "রোগীদের মতামত" } },
    updateTestimonials: vi.fn(),
    isSaving: false,
  });
  mocks.testimonialService.publicList.mockResolvedValue([{
    id: "1",
    patientName: "Verified Patient",
    quote: "Excellent care",
    quoteBn: "চমৎকার সেবা",
    rating: 5,
  }]);
  mocks.testimonialService.adminList.mockResolvedValue({
    items: [{
      id: "1",
      patientName: "Verified Patient",
      quote: "Excellent care",
      rating: 5,
      status: "published",
      consentStatus: "granted",
    }],
    total: 1,
  });
  mocks.testimonialService.summary.mockResolvedValue({
    total: 1,
    published: 1,
    pending: 0,
    draft: 0,
    rejected: 0,
    archived: 0,
    trashed: 0,
  });
});

afterEach(cleanup);

describe("TestimonialsSection", () => {
  it("loads public database testimonials", async () => {
    render(<TestimonialsSection isAdmin={false} />);
    expect(await screen.findByText(/Excellent care/)).toBeTruthy();
  });

  it("shows database summary only to administrators", async () => {
    render(<TestimonialsSection isAdmin />);
    expect(await screen.findByText(/Excellent care/)).toBeTruthy();
    expect(screen.getByLabelText("Search testimonials")).toBeTruthy();
  });

  it("shows the public Write a Review call to action", async () => {
    render(<TestimonialsSection isAdmin={false} />);
    expect(await screen.findByRole("button", { name: "Write a Review" })).toBeTruthy();
  });
});
