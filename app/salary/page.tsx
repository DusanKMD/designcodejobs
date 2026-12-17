import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { Faq, SectionHeading, StatStrip } from "@/components/ui";
import { SALARY_ROLES } from "@/lib/catalog";
import { formatMoney, formatSalary } from "@/lib/format";
import { breadcrumbLd, datasetLd, faqLd } from "@/lib/jsonld";
import { listedJobs, salaryBands, type SalaryBand } from "@/lib/query";
import {
  ENTRY,
  ENTRY_DETAIL,
  FAQ_SECTION,
  LEVEL_LABELS,
  LEVEL_NOTE,
  LEVEL_SECTION,
  SALARY_DESCRIPTION,
  SALARY_H1,
  SALARY_TITLE,
  SENIOR,
  STAFF,
  entryAnswer,
  levelAnswer,
  salaryFaqs,
  salaryLede,
  seniorAnswer,
  staffAnswer,
  type LevelKey,
} from "@/lib/salary-copy";
import { levelOf, salaryAsOf, usdSummary } from "@/lib/salary-levels";
import { pageMeta } from "@/lib/seo";
import { getAllJobs } from "@/lib/store";
import type { Job } from "@/lib/types";

export const metadata = pageMeta({
  title: SALARY_TITLE,
  description: SALARY_DESCRIPTION,
  path: "/salary",
  index: true,
});

const SALARY_FAQS = [
  {
    q: "Which roles publish a range?",
    a: "Pay is split by the title on the posting, and each currency stays separate. A UX engineer range is not averaged into a design systems range. An empty cell means no employer published a yearly base for that role, not that the role is unpaid.",
  },
  {
    q: "Which listings include pay?",
    a: "Each row is an open software role with a yearly base the employer wrote on the posting. The figure is that range, not a midpoint invented for the table. Roles without a published yearly range are left off this list.",
  },
  {
    q: "How is this salary counted?",
    a: "A range is counted only when the employer published it as yearly base pay. Equity, OTE, and hidden compensation stay out. Each currency is counted on its own, and nothing is converted. The median is the median of the USD midpoints when a USD range exists.",
  },
];

const LEVEL_ORDER: LevelKey[] = ["entry", "unlevelled", "senior", "staff"];

function rangeLabel(bands: SalaryBand[]) {
  if (!bands.length) return "—";
  return bands.map((item) => `${formatMoney(item.min, item.currency)}–${formatMoney(item.max, item.currency)}`).join(", ");
}

function usdRange(summary: NonNullable<ReturnType<typeof usdSummary>> | null) {
  if (!summary) return "—";
  return `${formatMoney(summary.min, "USD")}–${formatMoney(summary.max, "USD")}`;
}

export default async function SalaryPage() {
  const jobs = listedJobs(await getAllJobs());
  const paid = jobs.filter((job) => job.salaryUnit === "YEAR");
  const bands = salaryBands(jobs);
  const usd = bands.find((item) => item.currency === "USD") || null;
  const others = bands.filter((item) => item.currency !== "USD");
  const families = SALARY_ROLES.map((role) => ({
    role,
    bands: salaryBands(jobs.filter((job) => job.titleFamily === role.family)),
  }));
  const design = salaryBands(jobs.filter((job) => job.titleFamily === "design-engineer"));
  const date = salaryAsOf(jobs);
  const allUsd = usdSummary(jobs);
  const levels = {
    entry: usdSummary(jobs.filter((job) => levelOf(job) === "entry")),
    unlevelled: usdSummary(jobs.filter((job) => levelOf(job) === "unlevelled")),
    senior: usdSummary(jobs.filter((job) => levelOf(job) === "senior")),
    staff: usdSummary(jobs.filter((job) => levelOf(job) === "staff")),
  };
  const seniorDesignEngineer = jobs.filter(
    (job) => levelOf(job) === "senior" && job.titleFamily === "design-engineer" && isUsdYear(job),
  ).length;
  const unlevelledDesign = jobs.filter(
    (job) => levelOf(job) === "unlevelled" && job.titleFamily === "design-engineer" && isUsdYear(job),
  );
  const lowest = [...unlevelledDesign].sort((a, b) => (a.salaryMin as number) - (b.salaryMin as number))[0];
  const lowestNoLevel = lowest ? { company: lowest.companyName, min: lowest.salaryMin as number } : null;
  const designJobs = jobs.filter((job) => job.titleFamily === "design-engineer");
  const levelText = levelAnswer({ date, levels });
  const seniorText = seniorAnswer({ date, senior: levels.senior, seniorDesignEngineer });
  const staffText = staffAnswer({ date, staff: levels.staff });
  const entryText = entryAnswer({ date, entry: levels.entry, lowestNoLevel });
  const faqs = salaryFaqs({
    date,
    designEngineer: usdSummary(designJobs),
    designEngineerOpen: designJobs.length,
    designEngineerPaid: designJobs.filter((job) => job.salaryUnit === "YEAR").length,
    ui: usdSummary(jobs.filter((job) => job.titleFamily === "ui-engineer")),
    ux: usdSummary(jobs.filter((job) => job.titleFamily === "ux-engineer")),
  });

  return (
    <article>
      <JsonLd data={breadcrumbLd([{ name: "Jobs", path: "/" }, { name: "Design engineer salary", path: "/salary" }])} />
      <JsonLd
        data={faqLd([
          ...SALARY_FAQS,
          { q: LEVEL_SECTION.q, a: levelText },
          { q: SENIOR.q, a: seniorText },
          { q: STAFF.q, a: staffText },
          { q: ENTRY.q, a: entryText },
          ...faqs,
        ])}
      />
      <JsonLd
        data={datasetLd({
          name: "Design engineer salary",
          description: "Employer-posted base salary ranges for software design engineer, UX engineer, UI engineer, and related roles.",
          path: "/salary",
        })}
      />
      <PageHeader
        crumbs={[{ name: "Jobs", path: "/" }, { name: "Design engineer salary", path: "/salary" }]}
        kicker="Salary data"
        title={SALARY_H1}
        lede={salaryLede({ date, all: allUsd })}
      >
        {usd ? (
          <div className="mt-8 max-w-3xl">
            <StatStrip
              stats={[
                { label: "Median posted midpoint", value: formatMoney(usd.median, "USD") },
                { label: "Lowest posted minimum", value: formatMoney(usd.min, "USD") },
                { label: "Highest posted maximum", value: formatMoney(usd.max, "USD") },
                { label: "USD ranges counted", value: String(usd.count) },
              ]}
            />
          </div>
        ) : null}
        <div className="card mt-6 max-w-3xl px-5 py-4">
          <p className="text-[15px] leading-7 text-fg-2">
            Want a number for your level and location?{" "}
            <Link href="/tools/design-engineer-salary-calculator" className="link">Open the design engineer salary calculator</Link>
            {" →"}
          </p>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-3xl px-5 sm:px-6">
        <div className="mt-10 space-y-4 text-[15.5px] leading-7 text-fg-2">
          <p>
            Design engineer salary on the open web is mostly mechanical and hardware data. This page uses only base pay that employers wrote on software postings: design engineers who ship UI, plus UX engineer, UI engineer, design technologist, and design systems roles. Nothing here is estimated, crowdsourced, or converted from total compensation.
          </p>
          <p>
            {usd
              ? `${usd.count} open listings include a yearly USD range, from ${formatMoney(usd.min, "USD")} to ${formatMoney(usd.max, "USD")}, with a median midpoint near ${formatMoney(usd.median, "USD")}.`
              : "None of the open listings publish a yearly USD range yet. The table stays empty until an employer includes pay. Check back after the next board sync."}
            {others.length
              ? ` ${others.map((item) => `${item.currency} ranges run ${formatMoney(item.min, item.currency)}–${formatMoney(item.max, item.currency)} (${item.count})`).join(". ")}. Those figures stay in the currency the employer posted.`
              : ""}
          </p>
          {design.length ? (
            <p>
              Software design engineer postings with pay: {rangeLabel(design)} ({design.reduce((sum, item) => sum + item.count, 0)} listings).
            </p>
          ) : null}
        </div>

        <p className="mt-6 text-[15px] leading-7 text-fg-2">
          Want a number for your role, level and location? The <Link href="/tools/design-engineer-salary-calculator" className="link">design engineer salary calculator</Link> gives a p25, median and p75 from these same posted ranges.
        </p>

        <section className="reveal mt-14" aria-labelledby={LEVEL_SECTION.id}>
          <SectionHeading id={LEVEL_SECTION.id} kicker={LEVEL_SECTION.kicker} title={LEVEL_SECTION.q} />
          <p className="mt-3 text-[15px] leading-7 text-muted">{levelText}</p>
          <div className="card mt-5 max-w-full overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Posted yearly USD base by level</caption>
              <thead className="border-b border-line bg-chip/60 text-[12px] text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Level</th>
                  <th scope="col" className="px-5 py-3 font-medium">Posted range</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Median midpoint</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Listings</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Employers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {LEVEL_ORDER.map((key) => {
                  const summary = levels[key];
                  return (
                    <tr key={key} className="transition-colors hover:bg-chip/50">
                      <th scope="row" className="px-5 py-3.5 text-left font-medium">{LEVEL_LABELS[key]}</th>
                      <td className="px-5 py-3.5 tabular text-fg-2">{usdRange(summary)}</td>
                      <td className="px-5 py-3.5 text-right tabular text-fg-2">{summary ? formatMoney(summary.median, "USD") : "—"}</td>
                      <td className="px-5 py-3.5 text-right font-mono text-[13px] tabular">{summary?.count ?? 0}</td>
                      <td className="px-5 py-3.5 text-right font-mono text-[13px] tabular">{summary?.employers ?? 0}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-7 text-muted">{LEVEL_NOTE}</p>

          <h3 id={SENIOR.id} className="mt-10 text-xl tracking-tight">{SENIOR.q}</h3>
          <p className="mt-3 text-[15px] leading-7 text-fg-2">{seniorText}</p>
          <h3 id={STAFF.id} className="mt-10 text-xl tracking-tight">{STAFF.q}</h3>
          <p className="mt-3 text-[15px] leading-7 text-fg-2">{staffText}</p>
          <h3 id={ENTRY.id} className="mt-10 text-xl tracking-tight">{ENTRY.q}</h3>
          <p className="mt-3 text-[15px] leading-7 text-fg-2">{entryText}</p>
          {levels.entry ? null : (
            <>
              <p className="mt-3 text-[15px] leading-7 text-fg-2">{ENTRY_DETAIL}</p>
              <p className="mt-3 text-[15px] leading-7 text-fg-2">
                Where the early-career roles are: the <Link href="/guides/design-engineer-internship" className="link">design engineer internship guide</Link>.
              </p>
            </>
          )}
        </section>

        <section className="reveal mt-14" aria-labelledby="by-role-heading">
          <SectionHeading id="by-role-heading" kicker="By role" title={SALARY_FAQS[0].q} />
          <p className="mt-3 text-[15px] leading-7 text-muted">{SALARY_FAQS[0].a}</p>
          <div className="card mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Posted yearly salary by role</caption>
              <thead className="border-b border-line bg-chip/60 text-[12px] text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Role</th>
                  <th scope="col" className="px-5 py-3 font-medium">Posted range</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Listings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr className="transition-colors hover:bg-chip/50">
                  <td className="px-5 py-3.5"><Link href="/roles/design-engineer" className="font-medium hover:text-accent-text">Design engineer</Link></td>
                  <td className="px-5 py-3.5 tabular text-fg-2">{rangeLabel(design)}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-[13px] tabular">{design.reduce((sum, item) => sum + item.count, 0)}</td>
                </tr>
                {families.map(({ role, bands: roleBands }) => (
                  <tr key={role.slug} className="transition-colors hover:bg-chip/50">
                    <td className="px-5 py-3.5"><Link href={`/salary/${role.slug}`} className="font-medium hover:text-accent-text">{role.h1.replace(" salary", "")}</Link></td>
                    <td className="px-5 py-3.5 tabular text-fg-2">{rangeLabel(roleBands)}</td>
                    <td className="px-5 py-3.5 text-right font-mono text-[13px] tabular">{roleBands.reduce((sum, item) => sum + item.count, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="reveal mt-14" aria-labelledby="listings-heading">
          <SectionHeading id="listings-heading" kicker="Source listings" title={SALARY_FAQS[1].q} />
          <p className="mt-3 text-[15px] leading-7 text-muted">{SALARY_FAQS[1].a}</p>
          <ul className="card mt-5 divide-y divide-line">
            {paid.length ? (
              paid.map((job) => (
                <li key={job.id}>
                  <Link href={`/jobs/${job.slug}`} className="group flex flex-col gap-1 px-5 py-3.5 transition-colors hover:bg-chip/50 sm:flex-row sm:items-center sm:justify-between">
                    <span>
                      <span className="block font-medium text-fg">{job.title}</span>
                      <span className="text-[13px] text-muted">{job.companyName}</span>
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="chip chip-salary tabular">{formatSalary(job)}</span>
                      <ArrowRight className="arrow hidden text-subtle sm:block" />
                    </span>
                  </Link>
                </li>
              ))
            ) : (
              <li className="px-5 py-6 text-sm text-muted">No posted ranges yet.</li>
            )}
          </ul>
        </section>

        <section className="reveal mt-14" aria-labelledby="method-heading">
          <SectionHeading id="method-heading" kicker="Method" title={SALARY_FAQS[2].q} />
          <p className="mt-3 text-[15px] leading-7 text-muted">{SALARY_FAQS[2].a}</p>
          <p className="mt-3 text-sm leading-7 text-muted">
            A range is included only when the source board exposes it as salary (Ashby compensation, Lever salary range, or a figure written in the Greenhouse description) and it is yearly base pay. Equity, OTE, and hidden compensation are left out of the schema and this table. Each currency is counted on its own. The median is the median of USD range midpoints when a USD range exists, otherwise the currency with a posted range. Nothing is converted. The <Link href="/guides/design-engineer-salary" className="link">salary guide</Link> explains the method. Per-role pages: {SALARY_ROLES.map((role, index) => (
              <span key={role.slug}>
                {index > 0 ? ", " : null}
                <Link href={`/salary/${role.slug}`} className="link">{role.h1}</Link>
              </span>
            ))}.
          </p>
          <p className="mt-3 text-sm leading-7 text-muted">
            The <Link href="/reports/2026-11" className="link">November 2026 design engineer salary and hiring report</Link> records the board on 1 December 2026. Dated months are listed on the <Link href="/reports" className="link">reports index</Link>.
          </p>
        </section>

        <div className="mt-14">
          <Faq id={FAQ_SECTION.id} kicker={FAQ_SECTION.kicker} title={FAQ_SECTION.title} items={faqs} />
        </div>
      </div>
    </article>
  );
}

function isUsdYear(job: Job) {
  return job.salaryUnit === "YEAR" && (job.salaryCurrency || "USD") === "USD" && job.salaryMin != null && job.salaryMax != null;
}
