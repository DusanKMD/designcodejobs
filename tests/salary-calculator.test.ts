import { describe, expect, it } from "vitest";
import { calcLevel, calcRole, calculate, percentile, summarizeBy, type SalaryRow } from "@/lib/salary-calculator";

function row(over: Partial<SalaryRow>): SalaryRow {
  return { id: Math.random().toString(), title: "Design Engineer", company: "Acme", slug: "x", role: "design-engineer", level: "mid", remote: true, regions: ["us"], currency: "USD", min: 100000, max: 140000, ...over };
}

describe("salary calculator", () => {
  it("maps titles to roles and levels", () => {
    expect(calcRole("ui-engineer")).toBe("ux-engineer");
    expect(calcRole("creative-developer")).toBe("creative-technologist");
    expect(calcRole(null)).toBe("design-engineer");
    expect(calcLevel(null)).toBe("mid");
    expect(calcLevel("principal" as never)).toBe("mid");
    expect(calcLevel("lead")).toBe("staff");
    expect(calcLevel("internship")).toBe("junior");
  });

  it("computes percentiles from posted midpoints only", () => {
    expect(percentile([1, 2, 3, 4, 5], 0.25)).toBe(2);
    const rows = [row({ min: 100000, max: 120000 }), row({ min: 140000, max: 160000 }), row({ min: 180000, max: 200000 }), row({ currency: "GBP", min: 1, max: 2 })];
    const result = calculate(rows, { role: "design-engineer", level: "mid", location: "us", currency: "USD" });
    expect(result.rows).toHaveLength(3);
    expect(result.median).toBe(150000);
    expect(result.p25).toBe(130000);
    expect(result.p75).toBe(170000);
    expect(result.widened).toEqual([]);
  });

  it("widens filters when fewer than three ranges match and says which", () => {
    const rows = [row({ level: "senior" }), row({ level: "mid" }), row({ level: "junior" })];
    const result = calculate(rows, { role: "design-engineer", level: "senior", location: "all", currency: "USD" });
    expect(result.widened).toEqual(["level"]);
    expect(result.rows).toHaveLength(3);
  });

  it("returns nulls rather than inventing a figure", () => {
    const result = calculate([], { role: "all", level: "all", location: "all", currency: "EUR" });
    expect(result.median).toBeNull();
    expect(result.rows).toHaveLength(0);
  });

  it("groups by role in catalog order and counts distinct companies", () => {
    const rows = [
      row({ role: "ux-engineer", company: "A", min: 100000, max: 120000 }),
      row({ role: "ux-engineer", company: "A", min: 140000, max: 160000 }),
      row({ role: "ux-engineer", company: "B", min: 180000, max: 220000 }),
      row({ role: "design-engineer", company: "C", min: 90000, max: 110000 }),
      row({ role: "ux-engineer", company: "D", currency: "GBP", min: 1, max: 2 }),
    ];
    const byRole = summarizeBy(rows, "role");
    expect(byRole.map((item) => item.value)).toEqual(["design-engineer", "ux-engineer"]);
    const ux = byRole.find((item) => item.value === "ux-engineer");
    expect(ux).toMatchObject({ label: "UX engineer", count: 3, companies: 2, min: 100000, max: 220000 });
    expect(ux?.p25).toBe(130000);
    expect(ux?.median).toBe(150000);
    expect(ux?.p75).toBe(175000);
    expect(byRole[0]).toMatchObject({ count: 1, companies: 1, p25: null, median: null, p75: null, min: 90000, max: 110000 });
  });

  it("nulls percentiles under three ranges, labels levels, and filters currency", () => {
    const rows = [
      row({ level: "junior", company: "A", min: 80000, max: 100000 }),
      row({ level: "junior", company: "B", min: 90000, max: 120000 }),
      row({ level: "junior", company: "B", currency: "EUR", min: 1, max: 2 }),
      row({ level: "staff", company: "C", min: 200000, max: 300000 }),
      row({ level: "mid", company: "D", min: 100000, max: 140000 }),
      row({ level: "mid", company: "D", min: 120000, max: 160000 }),
      row({ level: "mid", company: "E", min: 140000, max: 180000 }),
    ];
    const byLevel = summarizeBy(rows, "level");
    expect(byLevel.map((item) => item.value)).toEqual(["junior", "mid", "staff"]);
    expect(byLevel[0]).toMatchObject({
      label: "Junior",
      count: 2,
      companies: 2,
      p25: null,
      median: null,
      p75: null,
      min: 80000,
      max: 120000,
    });
    expect(byLevel[1]).toMatchObject({ label: "Mid-level (no level in title)", count: 3, companies: 2, median: 140000 });
    expect(byLevel[2]).toMatchObject({
      label: "Staff and above",
      count: 1,
      companies: 1,
      p25: null,
      median: null,
      p75: null,
      min: 200000,
      max: 300000,
    });
    expect(summarizeBy(rows, "level", "EUR").map((item) => item.value)).toEqual(["junior"]);
    expect(summarizeBy(rows, "level", "EUR")[0]).toMatchObject({ count: 1, companies: 1, median: null, min: 1, max: 2 });
    expect(summarizeBy(rows, "role", "CAD")).toEqual([]);
  });
});
