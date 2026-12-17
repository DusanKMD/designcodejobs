import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { SalaryCalculator } from "@/components/salary-calculator";
import { Faq, SectionHeading } from "@/components/ui";
import { SALARY_ROLES } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { breadcrumbLd, faqLd, webApplicationLd } from "@/lib/jsonld";
import { calculate, currenciesIn, DEFAULT_INPUT, percentile, salaryRows, summarizeBy, type SalaryGroup, type SalaryRow } from "@/lib/salary-calculator";
import { listedJobs } from "@/lib/query";
import { salaryAsOf } from "@/lib/salary-levels";
import { pageMeta } from "@/lib/seo";
import { getAllJobs } from "@/lib/store";

const PATH = "/tools/design-engineer-salary-calculator";
const TITLE = "Design engineer salary calculator";

const ROLE_HREFS: Record<string, string> = {
  "design-engineer": "/roles/design-engineer",
  "ux-engineer": "/salary/ux-engineer",
  "design-technologist": "/salary/design-technologist",
  "design-systems-engineer": "/salary/design-systems-engineer",
  "creative-technologist": "/salary/creative-technologist",
};

export const metadata = pageMeta({
  title: "Design engineer salary calculator: live posted pay by role and level",
  description:
    "Free design engineer salary calculator built on employer-posted pay. See p25, median and p75 base salary by role, level, location and currency from open job listings.",
  path: PATH,
  index: true,
});

function roleHref(value: string) {
  const href = ROLE_HREFS[value];
  if (!href) return null;
  if (href.startsWith("/salary/") && !SALARY_ROLES.some((role) => role.slug === href.slice("/salary/".length))) return null;
  return href;
}

function levelPhrase(groups: SalaryGroup[], value: string) {
  const group = groups.find((item) => item.value === value);
  return {
    count: group?.count ?? 0,
    median: group?.median == null ? "too few posted ranges to give a median" : formatMoney(group.median, "USD"),
  };
}

function postedMedian(sample: SalaryRow[]) {
  if (sample.length < 3) return null;
  const points = sample.map((row) => (row.min + row.max) / 2).sort((a, b) => a - b);
  return percentile(points, 0.5);
}

function otherCurrencyLine(rows: SalaryRow[]) {
  const parts = currenciesIn(rows)
    .filter((item) => item.code !== "USD")
    .map((item) => {
      const group = rows.filter((row) => row.currency === item.code);
      const min = Math.min(...group.map((row) => row.min));
      const max = Math.max(...group.map((row) => row.max));
      return `${item.code} ${item.count} ranges, ${formatMoney(min, item.code)}–${formatMoney(max, item.code)}`;
    });
  if (!parts.length) return "Ranges posted in other currencies are not converted. Pick that currency in the calculator to see them.";
  return `Ranges posted in other currencies are not converted: ${parts.join("; ")}. Pick that currency in the calculator to see them.`;
}

function faqs(input: {
  count: number;
  median: string | null;
  levels: SalaryGroup[];
  remoteCount: number;
  remoteMedian: number | null;
  allMedian: number | null;
  allCount: number;
}) {
  const senior = levelPhrase(input.levels, "senior");
  const staff = levelPhrase(input.levels, "staff");
  const mid = levelPhrase(input.levels, "mid");
  const remote =
    input.remoteCount < 3 || input.remoteMedian == null || input.allMedian == null
      ? "Fewer than three remote listings post a USD range right now, so there is no remote median yet."
      : `${input.remoteCount} open remote listings post a yearly USD range, with a median midpoint of ${formatMoney(input.remoteMedian, "USD")}, against ${formatMoney(input.allMedian, "USD")} across all ${input.allCount} USD listings. Pick Remote only in the calculator to see them.`;
  return [
    {
      q: "How much does a design engineer make?",
      a: input.median
        ? `Across ${input.count} open software design engineering listings that post a yearly USD base, the median midpoint is ${input.median}. That figure comes from employer-posted ranges on Design Code Jobs, not a survey. Use the calculator to narrow it by role, seniority, location and currency.`
        : "No open listing posts a yearly USD base right now, so there is no median to show. The calculator fills in as soon as employers publish ranges. Nothing is estimated in the meantime.",
    },
    {
      q: "Where does the salary calculator get its numbers?",
      a: "Every number comes from a yearly base salary range an employer wrote on an open job post we list: Ashby compensation, Lever salary ranges, or a range in a Greenhouse description. Equity, OTE and hidden pay are left out. It is posted pay, not self-reported survey data.",
    },
    {
      q: "How are role and seniority decided?",
      a: "Both come from the job title. UI engineer counts as UX engineer, prototyper as design technologist, and creative developer as creative technologist. Senior, staff, principal, lead and junior are read from the title. A title with no level word counts as mid-level.",
    },
    {
      q: "Why did the calculator widen my filters?",
      a: "A percentile from one or two listings would be noise. When fewer than three posted ranges match, the calculator drops seniority first, then location, then role, and tells you which filters it widened. It never fills the gap with an invented figure.",
    },
    {
      q: "Are salaries converted between currencies?",
      a: "No. Each currency is counted on its own, in the currency the employer posted. A GBP range is never converted into USD or mixed into a USD median. Pick a currency to see only the ranges posted in it.",
    },
    {
      q: "How much does a senior or staff design engineer make?",
      a: `On open listings with a yearly USD range, senior titles have a median midpoint of ${senior.median} (${senior.count} listings) and staff, principal and lead titles ${staff.median} (${staff.count} listings). Titles with no level word count as mid-level, median ${mid.median} (${mid.count}). Levels come from the job title, so treat small counts as a guide, not a market rate.`,
    },
    {
      q: "Do remote design engineers earn less?",
      a: remote,
    },
    {
      q: "Do design engineers earn more than product designers?",
      a: "Roughly the same at the median. In a 15 December 2026 pull of public Greenhouse, Ashby and Lever boards, 90 US product designer ranges at 42 companies had a median midpoint of $229,750; the board's design engineer ranges that day had a median midpoint of $230,000. At Brex and Faire the two roles posted identical staff bands. The full comparison is in design engineer vs product designer.",
    },
  ];
}

function moneyOrFew(value: number | null) {
  return value == null ? "Too few ranges" : formatMoney(value, "USD");
}

function PayTable({ caption, groups, linkFor }: { caption: string; groups: SalaryGroup[]; linkFor?: (value: string) => string | null }) {
  return (
    <div className="card mt-5 max-w-full overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-line bg-chip/60 text-[12px] text-muted">
          <tr>
            <th scope="col" className="px-5 py-3 font-medium">Role</th>
            <th scope="col" className="px-5 py-3 text-right font-medium">Listings</th>
            <th scope="col" className="px-5 py-3 text-right font-medium">Companies</th>
            <th scope="col" className="px-5 py-3 text-right font-medium">25th pct</th>
            <th scope="col" className="px-5 py-3 text-right font-medium">Median</th>
            <th scope="col" className="px-5 py-3 text-right font-medium">75th pct</th>
            <th scope="col" className="px-5 py-3 text-right font-medium">Posted range (min–max)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {groups.map((group) => {
            const href = linkFor?.(group.value) ?? null;
            return (
              <tr key={group.value} className="transition-colors hover:bg-chip/50">
                <th scope="row" className="px-5 py-3.5 text-left font-medium">
                  {href ? <Link href={href} className="hover:text-accent-text">{group.label}</Link> : group.label}
                </th>
                <td className="px-5 py-3.5 text-right font-mono text-[13px] tabular">{group.count}</td>
                <td className="px-5 py-3.5 text-right font-mono text-[13px] tabular">{group.companies}</td>
                <td className="px-5 py-3.5 text-right tabular text-fg-2">{moneyOrFew(group.p25)}</td>
                <td className="px-5 py-3.5 text-right tabular text-fg-2">{moneyOrFew(group.median)}</td>
                <td className="px-5 py-3.5 text-right tabular text-fg-2">{moneyOrFew(group.p75)}</td>
                <td className="px-5 py-3.5 text-right tabular text-fg-2">{formatMoney(group.min, "USD")}–{formatMoney(group.max, "USD")}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default async function SalaryCalculatorPage() {
  const rows = salaryRows(listedJobs(await getAllJobs()));
  const currencies = currenciesIn(rows);
  const initial = calculate(rows, { ...DEFAULT_INPUT, currency: currencies[0]?.code || "USD" });
  const usdRows = rows.filter((row) => row.currency === "USD");
  const usd = calculate(rows, { ...DEFAULT_INPUT, currency: "USD" });
  const median = usdRows.length >= 3 && usd.median != null ? formatMoney(usd.median, "USD") : null;
  const byRole = summarizeBy(rows, "role");
  const byLevel = summarizeBy(rows, "level");
  const remoteRows = usdRows.filter((row) => row.remote);
  const remoteMedian = postedMedian(remoteRows);
  const items = faqs({
    count: usdRows.length,
    median,
    levels: byLevel,
    remoteCount: remoteRows.length,
    remoteMedian,
    allMedian: usd.median,
    allCount: usdRows.length,
  });
  const usdCompanies = new Set(usdRows.map((row) => row.company)).size;
  const date = salaryAsOf([]);
  const shortAnswer =
    usdRows.length >= 3 && usd.median != null && usd.p25 != null && usd.p75 != null
      ? `Employers hiring software design engineers right now post a median yearly base of ${formatMoney(usd.median, "USD")} (USD midpoint). The middle half of posted ranges sits between ${formatMoney(usd.p25, "USD")} and ${formatMoney(usd.p75, "USD")}, across ${usdRows.length} open listings at ${usdCompanies} companies with a yearly USD range. Updated ${date}.`
      : "No open listing posts a yearly USD base right now, so there is no median to show. The calculator fills in as soon as employers publish ranges. Nothing is estimated in the meantime.";
  const crumbs = [
    { name: "Jobs", path: "/" },
    { name: "Design engineer salary", path: "/salary" },
    { name: TITLE, path: PATH },
  ];

  return (
    <article>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={faqLd(items)} />
      <JsonLd
        data={webApplicationLd({
          name: "Design Engineer Salary Calculator",
          description: "Estimate design engineer, UX engineer, design technologist, design systems engineer and creative technologist pay from employer-posted salary ranges.",
          path: PATH,
        })}
      />
      <PageHeader
        crumbs={crumbs}
        kicker="Free tool"
        title={TITLE}
        lede={
          <p>
            This design engineer salary calculator estimates yearly base pay from salary ranges employers posted on {rows.length} open listings. Choose a role, level, location and currency to see the 25th percentile, median and 75th percentile, plus the jobs behind them.
          </p>
        }
      />

      <div className="mx-auto max-w-4xl px-5 sm:px-6">
        <div role="note" aria-labelledby="short-answer-heading" className="card mt-10 border-l-[3px] border-l-accent bg-accent-soft p-5 sm:p-6">
          <h2 id="short-answer-heading" className="text-[22px] tracking-tight sm:text-2xl">How much does a design engineer make?</h2>
          <p className="mt-3 text-[15.5px] leading-7 text-fg-2">{shortAnswer}</p>
          <p className="mt-3 text-[15px] leading-7 text-muted">Pick a role, level and location below to narrow it. Every figure is an employer-posted range, not a survey.</p>
        </div>

        <section className="mt-10" aria-labelledby="calculator-heading">
          <h2 id="calculator-heading" className="sr-only">Calculate a design engineer salary</h2>
          <SalaryCalculator rows={rows} />
          {initial.median == null ? null : (
            <p className="mt-3 text-[13px] text-muted">Data refreshes with every board sync. Figures are posted ranges, not a salary survey.</p>
          )}
        </section>

        <section id="pay-by-role" className="reveal mt-14" aria-labelledby="pay-by-role-heading">
          <SectionHeading id="pay-by-role-heading" kicker="Live data" title="Design engineer pay by role" />
          <PayTable caption="Posted yearly USD base by role, open listings" groups={byRole} linkFor={roleHref} />
        </section>

        <section id="pay-by-level" className="reveal mt-14" aria-labelledby="pay-by-level-heading">
          <SectionHeading id="pay-by-level-heading" title="Design engineer pay by seniority" />
          <PayTable caption="Posted yearly USD base by seniority, open listings" groups={byLevel} />
        </section>

        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">{otherCurrencyLine(rows)}</p>

        <section className="reveal mt-14 max-w-3xl" aria-labelledby="how-heading">
          <SectionHeading id="how-heading" kicker="Method" title="How does the design engineer salary calculator work?" />
          <p className="mt-3 text-[15.5px] leading-7 text-fg-2">
            The calculator takes the yearly base range on each open listing, finds its midpoint, and reports the 25th, 50th and 75th percentile of those midpoints for your filters. It counts only software design engineering roles, never mechanical or hardware ones. With fewer than three matches it widens the filters and says so.
          </p>
          <p className="mt-3 text-[15px] leading-7 text-muted">
            Because it uses posted ranges, it reflects what companies hiring right now say they will pay, which can differ from what people already in the job earn. Bonus, equity and OTE are not included. For the full table by role, see <Link href="/salary" className="link">design engineer salary</Link>, and for how posted pay is collected read the <Link href="/guides/design-engineer-salary" className="link">design engineer salary guide</Link>. To compare with product designer pay, read <Link href="/guides/design-engineer-vs-product-designer" className="link">design engineer vs product designer</Link>. To compare with frontend engineer pay, read <Link href="/guides/design-engineer-vs-frontend-engineer" className="link">design engineer vs frontend engineer</Link>.
          </p>
          <p className="mt-3 text-[15px] leading-7 text-muted">The tables above use the same rows as the calculator and refresh on every board sync.</p>
        </section>

        <div className="mt-14 max-w-3xl">
          <Faq id="faq-heading" kicker="Questions" title="Design engineer salary questions" items={items} />
        </div>
      </div>
    </article>
  );
}
