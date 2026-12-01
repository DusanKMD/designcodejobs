import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { generateMetadata } from "@/app/reports/[month]/page";
import { GET as pagesSitemap } from "@/app/sitemap-pages.xml/route";
import { HiringReport } from "@/components/hiring-report";
import {
  NOVEMBER_2026,
  NOVEMBER_2026_SOURCE,
  hiringReportJsonLd,
  visibleHiringText,
} from "@/lib/reports/hiring-2026-11";
import { reportsIndexDescription } from "@/lib/reports/copy";
import { currentMonth } from "@/lib/reports/month";
import { indexableReportPaths, publishedHiringReport, reportIndexEntries, reportNavLinks } from "@/lib/reports/paths";
import { listSnapshots } from "@/lib/reports/registry";
import { absoluteUrl } from "@/lib/site";

vi.mock("next/link", () => {
  const React = require("react") as typeof import("react");
  return {
    default: ({ href, children }: { href: string; children: import("react").ReactNode }) => React.createElement("a", { href }, children),
  };
});

function numberTokens(value: string) {
  return [...value.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((match) => match[0].replace(/,/g, "").replace(/^0+(?=\d)/, ""));
}

function collectNumbers(value: unknown, into = new Set<string>()) {
  if (typeof value === "number") into.add(String(value));
  else if (typeof value === "string") for (const token of numberTokens(value)) into.add(token);
  else if (Array.isArray(value)) for (const item of value) collectNumbers(item, into);
  else if (value && typeof value === "object") for (const item of Object.values(value)) collectNumbers(item, into);
  return into;
}

function allowedNumbers() {
  const source = NOVEMBER_2026_SOURCE;
  const allowed = collectNumbers(source);
  for (const role of source.openByRole) {
    const posted = source.salaryByRole.filter((row) => row.role === role.role).reduce((total, row) => total + row.listings, 0);
    allowed.add(String(posted));
    allowed.add(String(role.count - posted));
  }
  return allowed;
}

describe("November 2026 salary and hiring report", () => {
  const source = NOVEMBER_2026_SOURCE;
  const text = visibleHiringText(NOVEMBER_2026).join("\n");

  it("keeps the supplied board figures and no others", () => {
    expect(source.openRoles).toBe(42);
    expect(source.openCompanies).toBe(25);
    expect(source.closedEarlier).toBe(17);
    expect(source.closedDuringNovember).toBe(11);
    expect(source.newRoles).toBe(16);
    expect(source.withYearlyRange).toBe(31);
    expect(source.withoutYearlyRange).toBe(11);
    expect(source.yearlySharePct).toBe(74);
    expect(source.openWorkplace).toEqual([
      { workplace: "Remote", count: 19, sharePct: 45 },
      { workplace: "Hybrid", count: 10, sharePct: 24 },
      { workplace: "On-site", count: 13, sharePct: 31 },
    ]);
    expect(source.salaryByCurrency.map((row) => [row.currency, row.listings, row.medianMidpoint])).toEqual([
      ["USD", 24, 221250],
      ["CAD", 2, 253500],
      ["GBP", 3, 136000],
      ["EUR", 2, 151500],
    ]);
    expect(source.salaryByRole.map((row) => [row.role, row.currency, row.listings, row.medianMidpoint])).toEqual([
      ["Design engineer", "USD", 15, 220000],
      ["Design engineer", "CAD", 2, 253500],
      ["Design engineer", "GBP", 3, 136000],
      ["Design engineer", "EUR", 2, 151500],
      ["Design systems engineer", "USD", 5, 223625],
      ["Creative technologist", "USD", 2, 193338],
      ["UX engineer", "USD", 2, 249842],
    ]);
    expect(source.usdLow).toEqual({ amount: 122850, company: "Stability AI", role: "creative technologist" });
    expect(source.usdHigh).toEqual({ amount: 405000, company: "Perplexity", role: "design systems engineer" });
    const stray = [...new Set(numberTokens(text).filter((token) => !allowedNumbers().has(token)))];
    expect(stray).toEqual([]);
  });

  it("labels samples under five listings as indicative and keeps currencies as posted", () => {
    const salary = NOVEMBER_2026.sections.find((section) => section.id === "salary");
    const rows = salary?.tables.flatMap((table) => table.rows) ?? [];
    for (const row of source.salaryByCurrency) {
      const rendered = rows.find((cells) => cells[0] === row.currency && cells[1] === String(row.listings));
      expect(rendered?.[rendered.length - 1]).toBe(row.listings < 5 ? "Indicative" : "Larger sample");
    }
    for (const row of source.salaryByRole) {
      const rendered = rows.find((cells) => cells[0] === row.role && cells[1] === row.currency);
      expect(rendered?.[rendered.length - 1]).toBe(row.listings < 5 ? "Indicative" : "Larger sample");
    }
    expect(text).toContain("CA$253,500");
    expect(text).toContain("£136,000");
    expect(text).toContain("€151,500");
    expect(text).toContain("$221,250");
    expect(text).toContain("193,337.5");
    expect(text).not.toMatch(/(?<![A-Za-z])\$253,500/);
    expect(text).not.toMatch(/(?<![A-Za-z])\$136,000/);
    expect(text).not.toMatch(/(?<![A-Za-z])\$151,500/);
    expect(text).toContain("Oura is a hardware company");
    expect(text).toContain("Ashby listings are an employer-posted sample on the board");
    expect(text).toContain("They are the ranges on the postings, and they are separate from accepted offers");
    for (const name of ["Sentry", "Cohere", "Replit", "Nubank", "Gamma", "Stripe", "Vercel"]) {
      expect(text).not.toContain(name);
    }
  });

  it("uses one title under 60 characters and a description under 160", () => {
    expect(NOVEMBER_2026.title).toBe("Design engineer salary and hiring report: November 2026");
    expect(NOVEMBER_2026.title.length).toBeLessThan(60);
    expect(NOVEMBER_2026.description.length).toBeLessThan(160);
    expect(NOVEMBER_2026.description).toContain("42 open roles at 25 companies");
    expect(NOVEMBER_2026.description).toContain("$221,250");
    expect(NOVEMBER_2026.faqs.length).toBeLessThanOrEqual(4);
    for (const faq of NOVEMBER_2026.faqs) {
      expect(faq.a.length).toBeLessThan(220);
    }
  });

  it("links the salary, remote, guide, and jobs pages and includes a citation", () => {
    expect(NOVEMBER_2026.links.map((link) => link.href)).toEqual([
      "/salary",
      "/remote",
      "/guides/design-engineer-salary",
      "/jobs",
    ]);
    expect(new Set(NOVEMBER_2026.links.map((link) => link.label)).size).toBe(NOVEMBER_2026.links.length);
    expect(NOVEMBER_2026.citationTitle).toBe("How to cite");
    expect(NOVEMBER_2026.citation).toContain("https://designcodejobs.com/reports/2026-11");
    expect(NOVEMBER_2026.citation).toContain(NOVEMBER_2026.title);
  });

  it("emits Article and BreadcrumbList structured data and leaves Dataset off", () => {
    const blocks = hiringReportJsonLd(NOVEMBER_2026);
    const types = blocks.map((block) => (block as { "@type": string })["@type"]);
    expect(types).toEqual(["BreadcrumbList", "Article", "FAQPage"]);
    expect(types).not.toContain("Dataset");
    const article = blocks[1] as { headline: string; datePublished: string; mainEntityOfPage: string; description: string };
    expect(article.headline).toBe(NOVEMBER_2026.title);
    expect(article.datePublished).toBe("2026-12-01");
    expect(article.mainEntityOfPage).toBe("https://designcodejobs.com/reports/2026-11");
    expect(article.description).toBe(NOVEMBER_2026.description);
    expect(JSON.stringify(blocks)).not.toContain("Dataset");
  });

  it("renders one h1, captions, and the related links", () => {
    const html = renderToStaticMarkup(createElement(HiringReport, { report: NOVEMBER_2026 }));
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain(NOVEMBER_2026.title);
    expect(html.match(/<caption[\s>]/g)?.length).toBeGreaterThanOrEqual(6);
    expect(html).toContain('href="/salary"');
    expect(html).toContain('href="/remote"');
    expect(html).toContain('href="/guides/design-engineer-salary"');
    expect(html).toContain('href="/jobs"');
    expect(html).toContain("How to cite");
    expect(html).not.toContain("Dataset");
    expect(html).toContain("<time");
  });

  it("publishes November after the month closes and lists reports newest first", async () => {
    expect(publishedHiringReport("2026-11", new Date("2026-12-01T00:00:00Z"))?.month).toBe("2026-11");
    expect(publishedHiringReport("2026-11", new Date("2026-11-15T00:00:00Z"))).toBeNull();
    expect(reportIndexEntries(new Date("2026-12-01T00:00:00Z")).map((entry) => entry.href)).toEqual([
      "/reports/2026-12",
      "/reports/2026-11",
      "/reports/2026-10",
    ]);
    expect(reportNavLinks(new Date("2026-12-01T00:00:00Z")).map((link) => link.href)).toEqual([
      "/reports",
      "/reports/2026-12",
      "/reports/2026-11",
      "/reports/2026-10",
    ]);
    expect(indexableReportPaths(new Date("2026-11-01T00:00:00Z"))).toEqual(["/reports", "/reports/2026-10", "/reports/2026-11"]);
    expect(reportsIndexDescription(listSnapshots(), new Date("2026-11-01T00:00:00Z"))).toContain("October 2026");
    const decemberIndex = reportsIndexDescription(listSnapshots(), new Date("2026-12-01T00:00:00Z"));
    expect(decemberIndex).toContain("November 2026");
    expect(decemberIndex).toContain("42");
    expect(decemberIndex.length).toBeLessThanOrEqual(165);

    const meta = await generateMetadata({ params: Promise.resolve({ month: "2026-11" }) });
    expect(meta.alternates?.canonical).toBe("https://designcodejobs.com/reports/2026-11");
    expect(meta.robots).toMatchObject({ index: true, follow: true });
    if (currentMonth() === "2026-11") {
      expect(meta.title).toBe("Design engineering jobs report 2026-11");
    } else {
      expect(meta.title).toBe(NOVEMBER_2026.title);
      expect(meta.description).toBe(NOVEMBER_2026.description);
      expect(meta.openGraph).toMatchObject({ type: "article", url: "https://designcodejobs.com/reports/2026-11" });
    }
  });

  it("adds the report and the index to the page sitemap and links them from salary", async () => {
    const paths = indexableReportPaths(new Date("2026-12-01T00:00:00Z"));
    expect(paths).toEqual(["/reports", "/reports/2026-10", "/reports/2026-11", "/reports/2026-12"]);
    const sitemap = await (await pagesSitemap()).text();
    expect(sitemap).toContain(absoluteUrl("/reports"));
    expect(sitemap).toContain(absoluteUrl("/reports/2026-11"));
    const salary = readFileSync("app/salary/page.tsx", "utf8");
    expect(salary).toContain('href="/reports/2026-11"');
    expect(salary).toContain('href="/reports"');
    const footer = readFileSync("components/footer.tsx", "utf8");
    expect(footer).toContain("reportNavLinks()");
  });
});
