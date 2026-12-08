import { describe, expect, it } from "vitest";
import { salaryBands } from "@/lib/query";
import { levelOf, salaryAsOf, usdSummary } from "@/lib/salary-levels";
import type { Job } from "@/lib/types";

function job(partial: Partial<Job>): Job {
  return {
    companySlug: partial.companySlug || "acme",
    companyName: partial.companyName || "Acme",
    title: partial.title || "Design Engineer",
    titleFamily: partial.titleFamily || "design-engineer",
    seniority: partial.seniority ?? null,
    salaryCurrency: partial.salaryCurrency === undefined ? "USD" : partial.salaryCurrency,
    salaryMin: partial.salaryMin === undefined ? 100000 : partial.salaryMin,
    salaryMax: partial.salaryMax === undefined ? 140000 : partial.salaryMax,
    salaryUnit: partial.salaryUnit === undefined ? "YEAR" : partial.salaryUnit,
    updatedAt: partial.updatedAt || "2026-12-01T00:00:00.000Z",
    datePosted: partial.datePosted || "2026-11-01T00:00:00.000Z",
  } as Job;
}

describe("usdSummary", () => {
  it("counts yearly USD ranges, distinct employers, and the same median as salaryBands", () => {
    const jobs = [
      job({ companySlug: "a", companyName: "A", title: "Low", salaryMin: 100000, salaryMax: 120000 }),
      job({ companySlug: "a", companyName: "A", title: "Mid", salaryMin: 180000, salaryMax: 220000 }),
      job({ companySlug: "b", companyName: "B", title: "High", salaryMin: 240000, salaryMax: 300000 }),
      job({ companySlug: "c", companyName: "C", title: "Sterling", salaryCurrency: "GBP", salaryMin: 80000, salaryMax: 100000 }),
      job({ companySlug: "d", companyName: "D", title: "Hourly", salaryUnit: "HOUR", salaryMin: 70, salaryMax: 90 }),
      job({ companySlug: "e", companyName: "E", title: "Missing", salaryMax: null }),
    ];
    const summary = usdSummary(jobs);
    const band = salaryBands(jobs).find((item) => item.currency === "USD");
    expect(summary).toMatchObject({
      count: 3,
      employers: 2,
      min: 100000,
      max: 300000,
      median: band?.median,
    });
    expect(summary?.examples.map((item) => item.title)).toEqual(["High", "Mid", "Low"]);
    expect(summary?.median).toBe(band?.median);
  });

  it("returns null when no yearly USD range is posted", () => {
    expect(usdSummary([job({ salaryCurrency: "EUR" })])).toBeNull();
    expect(usdSummary([])).toBeNull();
  });

  it("uses the even-count midpoint median", () => {
    const jobs = [
      job({ salaryMin: 100000, salaryMax: 100000 }),
      job({ companySlug: "b", salaryMin: 200000, salaryMax: 300000 }),
    ];
    expect(usdSummary(jobs)?.median).toBe(salaryBands(jobs)[0].median);
    expect(usdSummary(jobs)?.median).toBe(175000);
  });
});

describe("levelOf", () => {
  it("maps the seniority values that exist", () => {
    expect(levelOf(job({ seniority: "internship", title: "Design Engineer Intern" }))).toBe("entry");
    expect(levelOf(job({ seniority: "junior", title: "Junior Design Engineer" }))).toBe("entry");
    expect(levelOf(job({ seniority: "senior", title: "Senior Design Engineer" }))).toBe("senior");
    expect(levelOf(job({ seniority: "staff", title: "Staff Design Engineer" }))).toBe("staff");
    expect(levelOf(job({ seniority: "lead", title: "Lead Design Engineer" }))).toBe("staff");
    expect(levelOf(job({ seniority: "founding", title: "Founding Design Engineer" }))).toBe("unlevelled");
    expect(levelOf(job({ seniority: "manager", title: "Manager, Design Engineering" }))).toBe("unlevelled");
    expect(levelOf(job({ seniority: null, title: "Design Engineer" }))).toBe("unlevelled");
  });

  it("treats a new-grad title as entry when seniority has no new-grad value", () => {
    expect(levelOf(job({ seniority: null, title: "Design Engineer, New Grad" }))).toBe("entry");
    expect(levelOf(job({ seniority: null, title: "New-Grad Design Engineer" }))).toBe("entry");
  });
});

describe("salaryAsOf", () => {
  it("formats the newest sync as day month year", () => {
    const label = salaryAsOf([
      job({ updatedAt: "2026-11-02T00:00:00.000Z" }),
      job({ updatedAt: "2026-12-08T18:30:00.000Z" }),
    ]);
    expect(label).toBe("8 December 2026");
  });

  it("falls back to the supplied date when the list is empty", () => {
    expect(salaryAsOf([], new Date("2026-12-08T00:00:00.000Z"))).toBe("8 December 2026");
  });
});
