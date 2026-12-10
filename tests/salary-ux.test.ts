import { describe, expect, it } from "vitest";
import { generateMetadata } from "@/app/salary/[slug]/page";
import { SALARY_ROLES } from "@/lib/catalog";
import type { UsdSummary } from "@/lib/salary-copy";
import { indexablePagePaths } from "@/lib/sitemap-data";
import {
  GOOGLE_DESIGNER_POSTS,
  UX_SALARY_DESCRIPTION,
  UX_SALARY_TITLE,
  googleBand,
  uxIntro,
  uxLevelAnswer,
  uxSalaryFaqs,
  uxVsDesignEngineerAnswer,
} from "@/lib/salary-ux-copy";

const emptyLevels = { entry: null, unlevelled: null, senior: null, staff: null };

/** Pinterest senior 155584–320320 and Reddit staff 245800–344100, median midpoint 266451. */
const sampleBoard: NonNullable<UsdSummary> = {
  count: 2,
  employers: 2,
  min: 155584,
  max: 344100,
  median: 266451,
  examples: [
    { company: "Reddit", title: "Staff UX Engineer", min: 245800, max: 344100 },
    { company: "Pinterest", title: "Senior UX Engineer", min: 155584, max: 320320 },
  ],
};

describe("UX engineer salary copy", () => {
  it("keeps the title and description inside the search snippet limits", () => {
    expect(UX_SALARY_TITLE.length).toBeLessThanOrEqual(60);
    expect(UX_SALARY_TITLE).toContain("UX engineer salary");
    expect(UX_SALARY_DESCRIPTION.length).toBeLessThanOrEqual(160);
    const role = SALARY_ROLES.find((item) => item.slug === "ux-engineer");
    expect(role?.title).toBe(UX_SALARY_TITLE);
    expect(role?.description).toBe(UX_SALARY_DESCRIPTION);
    expect(role?.h1).toBe("UX engineer salary");
  });

  it("reads the Google UX engineer bands from the dated posts", () => {
    expect(googleBand("senior")).toEqual({ count: 4, min: 159000, max: 230000 });
    expect(googleBand("staff")).toEqual({ count: 1, min: 188000, max: 274000 });
    expect(googleBand("entry")).toEqual({ count: 1, min: 106000, max: 141000 });
    expect(googleBand("unlevelled")).toBeNull();
  });

  it("matches Google designer senior and staff bands to the UX engineer bands", () => {
    const senior = googleBand("senior");
    const staff = googleBand("staff");
    expect(googleBand("senior", GOOGLE_DESIGNER_POSTS)).toMatchObject({ min: senior?.min, max: senior?.max });
    expect(googleBand("staff", GOOGLE_DESIGNER_POSTS)).toMatchObject({ min: staff?.min, max: staff?.max });
  });

  it("opens with the Google ranges, and the board median only when a USD range exists", () => {
    const date = "10 December 2026";
    const empty = uxIntro({ date, board: null });
    const filled = uxIntro({ date, board: sampleBoard });
    for (const text of [empty, filled]) {
      expect(text).toContain("$159,000 to $230,000");
      expect(text).toContain("$188,000 to $274,000");
    }
    expect(empty).toContain("No open UX engineer post");
    expect(filled).toContain("$266,451");
    expect(empty).not.toContain("$266,451");
  });

  it("says when the board has no UX engineer post with pay", () => {
    const text = uxLevelAnswer({ date: "10 December 2026", levels: emptyLevels });
    expect(text).toContain("No open UX engineer post");
  });

  it("returns six unique FAQ answers with no empty or broken figures", () => {
    const faqs = uxSalaryFaqs({
      date: "10 December 2026",
      board: sampleBoard,
      levels: { ...emptyLevels, senior: sampleBoard },
      open: 4,
      paid: 2,
    });
    expect(faqs).toHaveLength(6);
    expect(new Set(faqs.map((faq) => faq.q)).size).toBe(6);
    for (const faq of faqs) {
      expect(faq.a.trim().length).toBeGreaterThan(0);
      expect(faq.a).not.toContain("NaN");
      expect(faq.a).not.toContain("undefined");
    }

    const bare = uxSalaryFaqs({ date: "10 December 2026", board: null, levels: emptyLevels, open: 0, paid: 0 });
    expect(bare).toHaveLength(6);
    for (const faq of bare) {
      expect(faq.a.trim().length).toBeGreaterThan(0);
      expect(faq.a).not.toContain("NaN");
      expect(faq.a).not.toContain("undefined");
    }
  });

  it("falls back when either side of the design engineer comparison has no USD pay", () => {
    const text = uxVsDesignEngineerAnswer({ date: "10 December 2026", ux: null, designEngineer: sampleBoard });
    expect(text).toContain("not enough posted USD pay");
    expect(text).not.toContain("NaN");
    expect(text).not.toContain("undefined");
    expect(uxVsDesignEngineerAnswer({ date: "10 December 2026", ux: sampleBoard, designEngineer: null })).toContain(
      "not enough posted USD pay",
    );
  });
});

describe("/salary/ux-engineer indexing", () => {
  it("stays in the page sitemap and keeps robots index when a yearly posting exists", async () => {
    const paths = await indexablePagePaths();
    expect(paths).toContain("/salary/ux-engineer");
    const meta = await generateMetadata({ params: Promise.resolve({ slug: "ux-engineer" }) });
    expect(meta.title).toBe(UX_SALARY_TITLE);
    expect(meta.description).toBe(UX_SALARY_DESCRIPTION);
    expect(meta.robots).toMatchObject({ index: true, follow: true });
    expect(meta.alternates?.canonical).toBe("https://designcodejobs.com/salary/ux-engineer");
  });
});
