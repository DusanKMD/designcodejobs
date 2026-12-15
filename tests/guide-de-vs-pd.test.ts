import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GUIDES, ROLES, SALARY_ROLES } from "@/lib/catalog";
import { guideFaqs } from "@/lib/guide-faqs";

const SLUG = "design-engineer-vs-product-designer";

function words(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function guideMdx() {
  return readFileSync(join(process.cwd(), "content/guides", `${SLUG}.mdx`), "utf8");
}

describe("design engineer vs product designer guide", () => {
  const guide = GUIDES.find((item) => item.slug === SLUG);

  it("keeps the title, h1, updated date, and description length", () => {
    expect(guide).toBeDefined();
    expect(guide?.title).toBe("Design engineer vs product designer: skills, work and salary");
    expect(guide?.h1).toBe("Design engineer vs product designer: skills, work and salary");
    expect(guide?.updated).toBe("2026-12-15");
    expect(guide?.description.length).toBeLessThanOrEqual(160);
  });

  it("publishes 13 unique answers of 40 to 60 words", () => {
    const faqs = guideFaqs[SLUG];
    expect(faqs).toHaveLength(13);
    expect(new Set(faqs.map((item) => item.q)).size).toBe(faqs.length);
    for (const item of faqs) {
      const count = words(item.a);
      expect(count, `${item.q} (${count} words)`).toBeGreaterThanOrEqual(40);
      expect(count, `${item.q} (${count} words)`).toBeLessThanOrEqual(60);
      expect(item.a, item.q).not.toContain("NaN");
      expect(item.a, item.q).not.toContain("undefined");
    }
  });

  it("mirrors every FAQ question and answer in the MDX", () => {
    const mdx = guideMdx();
    const plain = mdx.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    for (const item of guideFaqs[SLUG]) {
      const heading = mdx.split("\n").some((line) => line === `## ${item.q}` || line === `### ${item.q}`);
      expect(heading, item.q).toBe(true);
      expect(plain.includes(item.a), item.q).toBe(true);
    }
    expect(mdx).toContain("$230,000");
    expect(mdx).toContain("$229,750");
    expect(mdx).toContain("## Frequently asked questions");
  });

  it("points every internal markdown link at an existing route", () => {
    const mdx = guideMdx();
    const urls = [...mdx.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)]
      .map((match) => match[1])
      .filter((url) => url.startsWith("/"));
    expect(urls.length).toBeGreaterThan(0);

    const roleSlugs = new Set(ROLES.map((role) => role.slug));
    const guideSlugs = new Set(GUIDES.map((item) => item.slug));
    const salarySlugs = new Set(SALARY_ROLES.map((role) => role.slug));
    const appRoutes = new Set([
      "/salary",
      "/tools/design-engineer-salary-calculator",
      "/tools/design-engineer-resume-checker",
      "/tools/design-engineer-portfolio-checklist",
    ]);

    for (const url of urls) {
      const path = url.split(/[?#]/)[0];
      if (path.startsWith("/roles/")) {
        expect(roleSlugs.has(path.slice("/roles/".length)), url).toBe(true);
      } else if (path.startsWith("/guides/")) {
        expect(guideSlugs.has(path.slice("/guides/".length)), url).toBe(true);
      } else if (path.startsWith("/salary/")) {
        expect(salarySlugs.has(path.slice("/salary/".length)), url).toBe(true);
      } else if (appRoutes.has(path)) {
        expect(existsSync(join(process.cwd(), "app", path.slice(1), "page.tsx")), url).toBe(true);
      } else {
        expect.fail(`internal link has no existing route: ${url}`);
      }
    }
  });
});
