import { formatMoney } from "@/lib/format";
import { articleLd, breadcrumbLd, faqLd } from "@/lib/jsonld";
import { longDate, monthLabel, monthName } from "@/lib/reports/month";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

/**
 * November 2026 salary and hiring report.
 * Leaf figures are the board jobs table as computed on 2026-12-01.
 * Hardcoded on purpose. Do not recompute from the live board, fill unnamed
 * companies, invent titles or dates, or convert currencies.
 */
export const NOVEMBER_2026_SOURCE = {
  month: "2026-11",
  asOf: "2026-12-01",
  openRoles: 42,
  openCompanies: 25,
  closedEarlier: 17,
  closedDuringNovember: 11,
  newRoles: 16,
  withYearlyRange: 31,
  withoutYearlyRange: 11,
  yearlySharePct: 74,
  smallSampleBelow: 5,
  openByRole: [
    { role: "Design engineer", count: 31 },
    { role: "Design systems engineer", count: 5 },
    { role: "Creative technologist", count: 3 },
    { role: "UX engineer", count: 2 },
    { role: "UI engineer", count: 1 },
  ],
  openWorkplace: [
    { workplace: "Remote", count: 19, sharePct: 45 },
    { workplace: "Hybrid", count: 10, sharePct: 24 },
    { workplace: "On-site", count: 13, sharePct: 31 },
  ],
  newByRole: [
    { role: "Design engineer", count: 12 },
    { role: "Design systems engineer", count: 2 },
    { role: "Creative technologist", count: 2 },
  ],
  newByWorkplace: [
    { workplace: "Hybrid", count: 6 },
    { workplace: "On-site", count: 6 },
    { workplace: "Remote", count: 4 },
  ],
  newByCompany: [
    { company: "Brex", count: 3 },
    { company: "Oura", count: 2 },
    { company: "Writer", count: 2 },
    { company: "Baseten", count: 1 },
    { company: "Ideogram", count: 1 },
    { company: "Mercury", count: 1 },
    { company: "Notion", count: 1 },
    { company: "OpusClip", count: 1 },
    { company: "Ramp", count: 1 },
    { company: "Stability AI", count: 1 },
    { company: "tldraw", count: 1 },
    { company: "WorkOS", count: 1 },
  ],
  openByCompany: [
    { company: "Ashby", count: 8 },
    { company: "Brex", count: 3 },
    { company: "Oura", count: 3, hardware: true },
    { company: "Granola", count: 2 },
    { company: "Lovable", count: 2 },
    { company: "Perplexity", count: 2 },
    { company: "Reddit", count: 2 },
    { company: "Restream", count: 2 },
    { company: "Writer", count: 2 },
  ],
  otherCompaniesWithOneRole: 16,
  salaryByCurrency: [
    { currency: "USD", listings: 24, medianMidpoint: 221250 },
    { currency: "CAD", listings: 2, medianMidpoint: 253500 },
    { currency: "GBP", listings: 3, medianMidpoint: 136000 },
    { currency: "EUR", listings: 2, medianMidpoint: 151500 },
  ],
  salaryByRole: [
    { role: "Design engineer", currency: "USD", listings: 15, medianMidpoint: 220000 },
    { role: "Design engineer", currency: "CAD", listings: 2, medianMidpoint: 253500 },
    { role: "Design engineer", currency: "GBP", listings: 3, medianMidpoint: 136000 },
    { role: "Design engineer", currency: "EUR", listings: 2, medianMidpoint: 151500 },
    { role: "Design systems engineer", currency: "USD", listings: 5, medianMidpoint: 223625 },
    { role: "Creative technologist", currency: "USD", listings: 2, medianMidpoint: 193338, unroundedMidpoint: 193337.5 },
    { role: "UX engineer", currency: "USD", listings: 2, medianMidpoint: 249842 },
  ],
  usdLow: { amount: 122850, company: "Stability AI", role: "creative technologist" },
  usdHigh: { amount: 405000, company: "Perplexity", role: "design systems engineer" },
};

export type HiringTable = {
  caption: string;
  columns: { label: string; numeric?: boolean }[];
  rows: string[][];
  footer?: string[];
};

export type HiringSection = {
  id: string;
  kicker: string;
  title: string;
  paragraphs: string[];
  tables: HiringTable[];
};

export type HiringReport = {
  month: string;
  asOf: string;
  asOfLabel: string;
  openRoles: number;
  title: string;
  description: string;
  navLabel: string;
  indexSummary: string;
  llmLine: string;
  kickerPrefix: string;
  lede: string;
  scope: string;
  stats: { label: string; value: string }[];
  sections: HiringSection[];
  citationKicker: string;
  citationTitle: string;
  citation: string;
  relatedKicker: string;
  relatedTitle: string;
  links: { href: string; label: string }[];
  faqKicker: string;
  faqTitle: string;
  faqs: { q: string; a: string }[];
  scrollHint: string;
};

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function expectTotal(label: string, values: number[], total: number) {
  const actual = sum(values);
  if (actual !== total) throw new Error(`${label} sums to ${actual}, expected ${total}`);
}

function joinClauses(parts: string[]) {
  if (parts.length <= 1) return parts[0] ?? "";
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}

function sampleLabel(listings: number) {
  return listings < NOVEMBER_2026_SOURCE.smallSampleBelow ? "Indicative" : "Larger sample";
}

function money(amount: number, currency: string) {
  return formatMoney(amount, currency);
}

/** "193,337.5" so the half-dollar the median was rounded from stays visible. */
function formatExact(amount: number) {
  const [whole, fraction] = String(amount).split(".");
  const grouped = Number(whole).toLocaleString("en-US");
  return fraction ? `${grouped}.${fraction}` : grouped;
}

function rolePhrase(role: string, count: number) {
  const name = role === "UX engineer" || role === "UI engineer" ? role : role.toLowerCase();
  return `${count} ${name} ${count === 1 ? "role" : "roles"}`;
}

function assertSource() {
  const source = NOVEMBER_2026_SOURCE;
  expectTotal("open roles by family", source.openByRole.map((row) => row.count), source.openRoles);
  expectTotal("open workplace", source.openWorkplace.map((row) => row.count), source.openRoles);
  expectTotal(
    "open companies",
    [...source.openByCompany.map((row) => row.count), source.otherCompaniesWithOneRole],
    source.openRoles,
  );
  if (source.openByCompany.length + source.otherCompaniesWithOneRole !== source.openCompanies) {
    throw new Error("Named companies plus the unnamed group must equal the company count");
  }
  expectTotal("new roles by family", source.newByRole.map((row) => row.count), source.newRoles);
  expectTotal("new roles by workplace", source.newByWorkplace.map((row) => row.count), source.newRoles);
  expectTotal("new roles by company", source.newByCompany.map((row) => row.count), source.newRoles);
  expectTotal("salary by currency", source.salaryByCurrency.map((row) => row.listings), source.withYearlyRange);
  expectTotal("salary by role", source.salaryByRole.map((row) => row.listings), source.withYearlyRange);
  if (source.withYearlyRange + source.withoutYearlyRange !== source.openRoles) {
    throw new Error("Yearly-range and missing-range counts must cover the open roles");
  }
  if (source.closedDuringNovember > source.closedEarlier) {
    throw new Error("November closures cannot exceed the closed set");
  }
  for (const row of source.openWorkplace) {
    if (Math.round((row.count / source.openRoles) * 100) !== row.sharePct) {
      throw new Error(`${row.workplace} share ${row.sharePct} does not match the rounded count`);
    }
  }
  if (Math.round((source.withYearlyRange / source.openRoles) * 100) !== source.yearlySharePct) {
    throw new Error("Yearly-range share does not match the rounded count");
  }
  for (const row of source.openByRole) {
    const posted = sum(source.salaryByRole.filter((item) => item.role === row.role).map((item) => item.listings));
    if (posted > row.count) throw new Error(`${row.role} salary rows exceed open roles`);
  }
  const rounded = source.salaryByRole.find((row) => row.unroundedMidpoint != null);
  if (!rounded?.unroundedMidpoint || Math.round(rounded.unroundedMidpoint) !== rounded.medianMidpoint) {
    throw new Error("Rounded median does not match the unrounded midpoint");
  }
  const hardware = source.openByCompany.filter((row) => row.hardware);
  if (hardware.length !== 1) throw new Error("Hardware note must name exactly one company");
}

assertSource();

function buildNovemberReport(): HiringReport {
  const source = NOVEMBER_2026_SOURCE;
  const asOfLabel = longDate(source.asOf);
  const monthText = monthLabel(source.month);
  const remote = source.openWorkplace.find((row) => row.workplace === "Remote");
  const usd = source.salaryByCurrency.find((row) => row.currency === "USD");
  const hardware = source.openByCompany.find((row) => row.hardware);
  const rounded = source.salaryByRole.find((row) => row.unroundedMidpoint != null);
  if (!remote || !usd || !hardware || !rounded?.unroundedMidpoint) {
    throw new Error("November 2026 source is missing a required row");
  }

  const title = `Design engineer salary and hiring report: ${monthText}`;
  const description = `${monthText} salary and hiring report: ${source.openRoles} open roles at ${source.openCompanies} companies, ${source.newRoles} new posts, ${remote.sharePct}% remote. Median posted USD midpoint ${money(usd.medianMidpoint, "USD")}.`;
  if (title.length >= 60) throw new Error(`Title is ${title.length} characters`);
  if (description.length >= 160) throw new Error(`Description is ${description.length} characters`);

  const top = source.openByCompany[0];
  if (!top) throw new Error("November 2026 source has no hiring companies");
  const grouped = [...new Set(source.openByCompany.slice(1).map((row) => row.count))].map((count) => {
    const names = source.openByCompany.filter((row) => row.count === count).map((row) => row.company);
    return `${joinClauses(names)} each had ${count} open roles.`;
  });
  const unpaid = source.openByRole
    .map((row) => ({
      role: row.role,
      missing: row.count - sum(source.salaryByRole.filter((item) => item.role === row.role).map((item) => item.listings)),
    }))
    .filter((row) => row.missing > 0);

  const countTable = (
    caption: string,
    label: string,
    value: string,
    rows: { label: string; count: number }[],
    total: number,
  ): HiringTable => ({
    caption,
    columns: [
      { label },
      { label: value, numeric: true },
    ],
    rows: rows.map((row) => [row.label, String(row.count)]),
    footer: ["Total", String(total)],
  });

  const citation = `${SITE_NAME}. "${title}." ${SITE_NAME}, ${asOfLabel}, ${absoluteUrl(`/reports/${source.month}`)}.`;

  return {
    month: source.month,
    asOf: source.asOf,
    asOfLabel,
    openRoles: source.openRoles,
    title,
    description,
    navLabel: `${monthText} salary report`,
    indexSummary: `${source.openRoles} open roles at ${source.openCompanies} companies on ${asOfLabel}. Median posted USD midpoint ${money(usd.medianMidpoint, "USD")}.`,
    llmLine: `Frozen on ${asOfLabel}. ${source.openRoles} open roles at ${source.openCompanies} companies, ${source.newRoles} roles posted in ${monthName(source.month)}, ${remote.sharePct}% of open roles remote, median posted USD midpoint ${money(usd.medianMidpoint, "USD")} across roles with a yearly range. Each currency stays as posted.`,
    kickerPrefix: `${monthText} · counted`,
    lede: `On ${asOfLabel} the board listed ${source.openRoles} active roles at ${source.openCompanies} companies. ${source.newRoles} roles were posted during ${monthText}. ${remote.count} of the open roles were remote (${remote.sharePct}%). The median posted yearly USD midpoint, across roles with a yearly range, was ${money(usd.medianMidpoint, "USD")}.`,
    scope: `Counted from the jobs table on ${asOfLabel}. Active rows on that date are the open-role figures. This page keeps those figures.`,
    stats: [
      { label: "Open roles", value: String(source.openRoles) },
      { label: "Companies", value: String(source.openCompanies) },
      { label: "Remote share", value: `${remote.sharePct}%` },
      { label: "Posted in November", value: String(source.newRoles) },
    ],
    sections: [
      {
        id: "open-roles",
        kicker: "Open roles",
        title: "How many roles were open?",
        paragraphs: [
          `${source.openRoles} roles were active at ${source.openCompanies} companies. ${source.closedEarlier} other roles in the dataset had already expired or closed. ${source.closedDuringNovember} of those ${source.closedEarlier} closed during ${monthName(source.month)}.`,
          `The table splits the ${source.openRoles} open roles by title family.`,
        ],
        tables: [
          countTable(
            `Open roles by title family. Scope: ${source.openRoles} active listings on ${asOfLabel}.`,
            "Role",
            "Open roles",
            source.openByRole.map((row) => ({ label: row.role, count: row.count })),
            source.openRoles,
          ),
        ],
      },
      {
        id: "new-roles",
        kicker: "New roles",
        title: `What was posted in ${monthName(source.month)}?`,
        paragraphs: [
          `${source.newRoles} roles have a date posted in ${monthText}. A role posted in ${monthName(source.month)} is counted here whether or not it was still active on ${asOfLabel}. The tables give the title family, the workplace, and the company.`,
        ],
        tables: [
          countTable(
            `New roles by title family. Scope: roles with a date posted in ${monthText}.`,
            "Role",
            "New roles",
            source.newByRole.map((row) => ({ label: row.role, count: row.count })),
            source.newRoles,
          ),
          countTable(
            `Workplace of roles posted in ${monthText}. Hybrid is counted on its own.`,
            "Workplace",
            "New roles",
            source.newByWorkplace.map((row) => ({ label: row.workplace, count: row.count })),
            source.newRoles,
          ),
          countTable(
            `Companies that posted a role in ${monthText}. Scope: ${source.newRoles} roles. Counts are roles at that company.`,
            "Company",
            "New roles",
            source.newByCompany.map((row) => ({ label: row.company, count: row.count })),
            source.newRoles,
          ),
        ],
      },
      {
        id: "workplace",
        kicker: "Workplace",
        title: "Where were the open roles?",
        paragraphs: [
          `Of the ${source.openRoles} open roles, ${joinClauses(source.openWorkplace.map((row) => `${row.count} were ${row.workplace.toLowerCase()} (${row.sharePct}%)`))}.`,
        ],
        tables: [
          {
            caption: `Workplace of the ${source.openRoles} open roles on ${asOfLabel}. Shares are the rounded percentages for those counts. Hybrid is counted on its own.`,
            columns: [
              { label: "Workplace" },
              { label: "Open roles", numeric: true },
              { label: "Share", numeric: true },
            ],
            rows: source.openWorkplace.map((row) => [row.workplace, String(row.count), `${row.sharePct}%`]),
            footer: ["Total", String(source.openRoles), "—"],
          },
        ],
      },
      {
        id: "companies",
        kicker: "Companies",
        title: "Which companies had the most open roles?",
        paragraphs: [
          `${top.company} had ${top.count} open roles, the most of any company. ${grouped.join(" ")}`,
          `${source.otherCompaniesWithOneRole} other companies had 1 open role each.`,
          `${hardware.company} is a hardware company. Its ${hardware.count} open roles are included in the ${source.openRoles}.`,
          "Ashby listings are an employer-posted sample on the board.",
        ],
        tables: [
          {
            caption: `Companies with more than one open role on ${asOfLabel}. Scope: active roles. ${source.otherCompaniesWithOneRole} other companies had 1 open role each and are not named in this snapshot.`,
            columns: [
              { label: "Company" },
              { label: "Open roles", numeric: true },
            ],
            rows: source.openByCompany.map((row) => [row.company, String(row.count)]),
          },
        ],
      },
      {
        id: "salary",
        kicker: "Pay",
        title: "What yearly ranges were posted?",
        paragraphs: [
          `${source.withYearlyRange} of the ${source.openRoles} open roles post a yearly range (${source.yearlySharePct}%). ${source.withoutYearlyRange} post no yearly range. The median is the median of range midpoints. Where a posting has a minimum and a maximum, the midpoint is (minimum + maximum) / 2. A posting with a single value uses that value.`,
          `Individual USD ranges run from ${money(source.usdLow.amount, "USD")}, the low end of a ${source.usdLow.company} ${source.usdLow.role} posting, to ${money(source.usdHigh.amount, "USD")}, the high end of a ${source.usdHigh.company} ${source.usdHigh.role} posting.`,
          `The creative technologist USD median midpoint is ${money(rounded.medianMidpoint, "USD")}, rounded from ${formatExact(rounded.unroundedMidpoint)}. Rows with fewer than ${source.smallSampleBelow} listings are labelled indicative.`,
          `Among the ${source.withoutYearlyRange} roles with no yearly range: ${joinClauses(unpaid.map((row) => rolePhrase(row.role, row.missing)))}.`,
          "The figures are employer-posted yearly ranges. They are the ranges on the postings, and they are separate from accepted offers. Each currency stays as the employer posted it.",
        ],
        tables: [
          {
            caption: `Median posted yearly midpoint by currency for every open role with a yearly range. Scope: ${source.withYearlyRange} of ${source.openRoles} open roles on ${asOfLabel}. Currencies stay as posted. Fewer than ${source.smallSampleBelow} listings is indicative.`,
            columns: [
              { label: "Currency" },
              { label: "Listings", numeric: true },
              { label: "Median midpoint", numeric: true },
              { label: "Sample" },
            ],
            rows: source.salaryByCurrency.map((row) => [
              row.currency,
              String(row.listings),
              money(row.medianMidpoint, row.currency),
              sampleLabel(row.listings),
            ]),
            footer: ["Yearly ranges", String(source.withYearlyRange), "—", "—"],
          },
          {
            caption: `Median posted yearly midpoint by role and currency. Scope: the ${source.withYearlyRange} open roles with a yearly range on ${asOfLabel}. Currencies stay as posted. Fewer than ${source.smallSampleBelow} listings is indicative.`,
            columns: [
              { label: "Role" },
              { label: "Currency" },
              { label: "Listings", numeric: true },
              { label: "Median midpoint", numeric: true },
              { label: "Sample" },
            ],
            rows: source.salaryByRole.map((row) => [
              row.role,
              row.currency,
              String(row.listings),
              money(row.medianMidpoint, row.currency),
              sampleLabel(row.listings),
            ]),
            footer: ["Yearly ranges", "—", String(source.withYearlyRange), "—", "—"],
          },
        ],
      },
      {
        id: "method",
        kicker: "Method",
        title: "How were the figures counted?",
        paragraphs: [
          `The board aggregates public Greenhouse, Lever, and Ashby postings. These figures were computed from the jobs table on ${asOfLabel}. Active status on that date defines the ${source.openRoles} open roles. A new role is one whose date posted falls in ${monthName(source.month)} ${source.month.slice(0, 4)}.`,
          "Salary rows use yearly ranges only. The midpoint is (minimum + maximum) / 2. A posting that gives a single value uses that value. Each currency stays in the currency the employer posted.",
        ],
        tables: [],
      },
    ],
    citationKicker: "Citation",
    citationTitle: "How to cite",
    citation,
    relatedKicker: "Related",
    relatedTitle: "Related pages",
    links: [
      { href: "/salary", label: "Design engineer salary" },
      { href: "/remote", label: "Remote design engineer jobs" },
      { href: "/guides/design-engineer-salary", label: "Design engineer salary guide" },
      { href: "/jobs", label: "Open design engineer jobs" },
    ],
    faqKicker: "Questions",
    faqTitle: `Questions about ${monthText}`,
    faqs: [
      {
        q: "When was this report counted?",
        a: `On ${asOfLabel}, from the jobs table. ${monthText} new roles are those with a date posted in that month. ${source.closedDuringNovember} roles closed during ${monthName(source.month)}.`,
      },
      {
        q: "Why does a row say indicative?",
        a: `The sample has fewer than ${source.smallSampleBelow} listings. The median is the midpoint of the posted yearly ranges in that row.`,
      },
      {
        q: "Are the CAD, GBP, and EUR medians left in those currencies?",
        a: "Yes. Each median stays in the currency the employer posted. USD, CAD, GBP, and EUR are separate rows.",
      },
    ],
    scrollHint: "Scroll sideways for every column.",
  };
}

export const NOVEMBER_2026 = buildNovemberReport();

export function hiringReportCrumbs(report: HiringReport) {
  return [
    { name: "Jobs", path: "/" },
    { name: "Reports", path: "/reports" },
    { name: monthLabel(report.month), path: `/reports/${report.month}` },
  ];
}

export function hiringReportJsonLd(report: HiringReport) {
  const path = `/reports/${report.month}`;
  return [
    breadcrumbLd(hiringReportCrumbs(report)),
    articleLd({
      headline: report.title,
      description: report.description,
      path,
      datePublished: report.asOf,
      dateModified: report.asOf,
    }),
    faqLd(report.faqs),
  ];
}

/** Every string the page renders, used to prove the copy stays inside the source figures. */
export function visibleHiringText(report: HiringReport) {
  return [
    report.title,
    report.description,
    report.kickerPrefix,
    report.asOfLabel,
    report.lede,
    report.scope,
    ...report.stats.flatMap((stat) => [stat.label, stat.value]),
    ...hiringReportCrumbs(report).flatMap((crumb) => [crumb.name, crumb.path]),
    ...report.sections.flatMap((section) => [
      section.kicker,
      section.title,
      ...section.paragraphs,
      ...section.tables.flatMap((table) => [
        table.caption,
        ...table.columns.map((column) => column.label),
        ...table.rows.flat(),
        ...(table.footer ?? []),
      ]),
    ]),
    report.citationKicker,
    report.citationTitle,
    report.citation,
    report.relatedKicker,
    report.relatedTitle,
    ...report.links.flatMap((link) => [link.label, link.href]),
    report.faqKicker,
    report.faqTitle,
    ...report.faqs.flatMap((faq) => [faq.q, faq.a]),
    report.scrollHint,
  ];
}
