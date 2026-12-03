import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { Faq, SectionHeading, StatStrip } from "@/components/ui";
import {
  ADJACENT_PAY,
  HIRE_DATA_DATE,
  HIRE_DESCRIPTION,
  HIRE_FAQS,
  HIRE_H1,
  HIRE_INTRO,
  HIRE_LEDE,
  HIRE_PATH,
  HIRE_PUBLISHED,
  HIRE_SECTIONS,
  HIRE_STATS,
  HIRE_TITLE,
  JD_OUTLINE,
  PAY_DETAIL,
  PAY_ROWS_OTHER,
  PAY_ROWS_USD,
  ROLE_DETAIL,
  SCREEN_STEPS,
  SKILL_ROWS,
  SKILLS_DETAIL,
  WHERE_DETAIL,
} from "@/lib/hire";
import { articleLd, breadcrumbLd, faqLd } from "@/lib/jsonld";
import { filterJobs } from "@/lib/query";
import { pageMeta } from "@/lib/seo";
import { FEATURED_ADDON_USD, LISTING_DAYS, STANDARD_PRICE_USD } from "@/lib/site";
import { getAllJobs } from "@/lib/store";

export const revalidate = 3600;

const CRUMBS = [
  { name: "Jobs", path: "/" },
  { name: "Hire design engineers", path: HIRE_PATH },
];

const SECTIONS = Object.values(HIRE_SECTIONS);

const PAY_NOTE = `Yearly base pay as written on the posting, ${HIRE_DATA_DATE}. Brex posts the same range for San Francisco, New York and Seattle; it is listed once. Equity and bonus are excluded.`;

export const metadata = pageMeta({
  title: HIRE_TITLE,
  description: HIRE_DESCRIPTION,
  path: HIRE_PATH,
  index: true,
  ogType: "article",
});

export default async function HireDesignEngineersPage() {
  const openDesignEngineers = filterJobs(await getAllJobs(), { title: "design-engineer" }).length;

  return (
    <article>
      <JsonLd data={breadcrumbLd(CRUMBS)} />
      <JsonLd
        data={articleLd({
          headline: HIRE_H1,
          description: HIRE_DESCRIPTION,
          path: HIRE_PATH,
          datePublished: HIRE_PUBLISHED,
        })}
      />
      <JsonLd data={faqLd([...SECTIONS.map((section) => ({ q: section.q, a: section.a })), ...HIRE_FAQS])} />

      <PageHeader crumbs={CRUMBS} kicker="For employers" title={HIRE_H1} lede={HIRE_LEDE}>
        <div className="mt-8 max-w-3xl">
          <StatStrip stats={[...HIRE_STATS]} />
          <p className="mt-3 text-[13px] leading-5 text-muted">Employer-posted figures, read {HIRE_DATA_DATE}.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/post-a-job" className="btn btn-primary btn-lg">
              Post a job for ${STANDARD_PRICE_USD}
              <ArrowRight className="arrow" />
            </Link>
            <a href={`#${HIRE_SECTIONS.pay.id}`} className="btn btn-secondary btn-lg">
              See posted pay
            </a>
          </div>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-3xl px-5 sm:px-6">
        <p className="mt-10 text-[15.5px] leading-7 text-fg-2">{HIRE_INTRO}</p>

        <nav className="mt-8" aria-label="On this page">
          <p className="text-[13px] font-semibold text-fg">On this page</p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[14.5px] leading-6 marker:text-subtle">
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="link">
                  {section.q}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <HireSection section={HIRE_SECTIONS.role}>
          <Detail paragraphs={ROLE_DETAIL} />
          <p className="mt-4 text-[13px] leading-6 text-muted">
            More on the role: <Link href="/guides/what-is-a-design-engineer" className="link">what is a design engineer</Link>, and how it differs from{" "}
            <Link href="/guides/design-engineer-vs-frontend-engineer" className="link">a frontend engineer</Link>.
          </p>
        </HireSection>

        <HireSection section={HIRE_SECTIONS.skills}>
          <div className="card mt-5 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <caption className="sr-only">Skills named in 22 software design engineer postings, 1 December 2026</caption>
              <thead className="border-b border-line bg-chip/60 text-[12px] text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Skill or ask</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Roles (of 22)</th>
                  <th scope="col" className="px-5 py-3 font-medium">Example employers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {SKILL_ROWS.map((row) => (
                  <tr key={row.skill} className="transition-colors hover:bg-chip/50">
                    <th scope="row" className="px-5 py-3.5 font-medium">{row.skill}</th>
                    <td className="px-5 py-3.5 text-right font-mono text-[13px] tabular">{row.roles}</td>
                    <td className="px-5 py-3.5 text-fg-2">{row.examples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[13px] leading-5 text-muted">
            Distinct roles that mention the term anywhere in the posting, from 392 public Greenhouse, Lever, and Ashby boards on 1 December 2026.
          </p>
          <p className="mt-4 text-[15.5px] leading-7 text-fg-2">{SKILLS_DETAIL}</p>
          <h3 className="mt-8 text-lg font-semibold tracking-tight text-fg">How to screen candidates</h3>
          <ol className="mt-4 grid gap-4 sm:grid-cols-2">
            {SCREEN_STEPS.map((step, index) => (
              <li key={step.title} className="card p-5">
                <span className="font-mono text-[12px] text-accent-text">0{index + 1}</span>
                <p className="mt-2 text-[15px] font-semibold tracking-tight">{step.title}</p>
                <p className="mt-1.5 text-[13.5px] leading-6 text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[13px] leading-6 text-muted">
            Question ideas are in the <Link href="/guides/design-engineer-interview-questions" className="link">design engineer interview questions</Link> guide. What candidates are told to put on a resume is in{" "}
            <Link href="/guides/design-engineer-resume" className="link">how to write a design engineer resume</Link>, and the{" "}
            <Link href="/tools/design-engineer-portfolio-checklist" className="link">portfolio checklist</Link> shows the proof listings ask for.
          </p>
        </HireSection>

        <HireSection section={HIRE_SECTIONS.pay}>
          <PayTable caption="US roles (USD)" rows={PAY_ROWS_USD} />
          <PayTable caption="UK, EU and Canada" rows={PAY_ROWS_OTHER} />
          <Detail paragraphs={PAY_DETAIL} />
          <h3 className="mt-8 text-lg font-semibold tracking-tight text-fg">Pay for nearby roles</h3>
          <div className="mt-4 grid gap-4">
            {ADJACENT_PAY.map((family) => (
              <div key={family.family} className="card p-5">
                <h4 className="text-[15px] font-semibold tracking-tight">
                  <Link href={family.href} className="link">{family.family}</Link>
                </h4>
                <ul className="mt-3 divide-y divide-line">
                  {family.rows.map((row) => (
                    <li key={`${row.company}-${row.role}`} className="py-2.5 text-sm leading-6 text-fg-2">
                      {row.company}
                      <span className="text-subtle"> – </span>
                      {row.role}
                      <span className="text-subtle"> – </span>
                      <span className="font-mono text-[13px] tabular text-fg">{row.range}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] leading-6 text-muted">
            Live ranges by title are on <Link href="/salary" className="link">design engineer salary</Link>,{" "}
            <Link href="/salary/ux-engineer" className="link">UX engineer salary</Link> and{" "}
            <Link href="/salary/design-systems-engineer" className="link">design systems engineer salary</Link>. The{" "}
            <Link href="/tools/design-engineer-salary-calculator" className="link">salary calculator</Link> gives a p25, median and p75, and the{" "}
            <Link href="/reports/2026-11" className="link">November 2026 salary and hiring report</Link> records the board month by month.
          </p>
        </HireSection>

        <HireSection section={HIRE_SECTIONS.where}>
          <Detail paragraphs={WHERE_DETAIL} />
          <div className="card mt-6 p-6 sm:p-7">
            <h3 className="text-lg font-semibold tracking-tight text-fg">Post a software design engineer role</h3>
            <p className="mt-2 max-w-xl text-[15px] leading-7 text-muted">
              ${STANDARD_PRICE_USD} for {LISTING_DAYS} days, paid once. Featured placement is ${FEATURED_ADDON_USD} more and highlights the role above the open list for the same {LISTING_DAYS} days. Applicants go straight to your ATS or careers page.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/post-a-job" className="btn btn-primary">
                Post a job
                <ArrowRight className="arrow" />
              </Link>
              <Link href="/post-a-job#pricing" className="btn btn-secondary">
                Compare plans
              </Link>
            </div>
          </div>
          {openDesignEngineers > 0 ? (
            <p className="mt-4 text-sm text-muted">
              <Link href="/roles/design-engineer" className="link">
                {openDesignEngineers} software design engineer roles are open on the board right now
              </Link>
            </p>
          ) : null}
        </HireSection>

        <HireSection section={HIRE_SECTIONS.jd}>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-[15px] leading-7 text-fg-2 marker:font-mono marker:text-[12px] marker:text-subtle">
            {JD_OUTLINE.map((item) => (
              <li key={item.title} className="pl-1">
                <span className="font-semibold text-fg">{item.title}.</span> {item.body}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[15.5px] leading-7 text-fg-2">
            The full <Link href="/guides/design-engineer-job-description" className="link">design engineer job description guide</Link> adds a UX engineer version and the lines that attract the wrong applicants. The free{" "}
            <Link href="/tools/job-description-generator" className="link">job description generator</Link> drafts a post you can edit, then publish here.
          </p>
        </HireSection>

        <div className="mt-14">
          <Faq id="hire-faq" kicker="FAQ" title="Questions from hiring teams" items={HIRE_FAQS} />
        </div>

        <p className="mt-8 text-center text-sm text-muted">
          Ready to post? <Link href="/post-a-job" className="link">Post a design engineer job</Link> for ${STANDARD_PRICE_USD}.
        </p>
      </div>
    </article>
  );
}

function HireSection({
  section,
  children,
}: {
  section: { id: string; q: string; a: string };
  children: React.ReactNode;
}) {
  return (
    <section id={section.id} className="reveal mt-14 scroll-mt-24" aria-labelledby={`${section.id}-heading`}>
      <SectionHeading id={`${section.id}-heading`} title={section.q} />
      <p className="mt-3 text-[15px] leading-7 text-muted">{section.a}</p>
      {children}
    </section>
  );
}

function Detail({ paragraphs }: { paragraphs: readonly string[] }) {
  return (
    <div className="mt-4 space-y-4 text-[15.5px] leading-7 text-fg-2">
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{withRemoteLink(paragraph)}</p>
      ))}
    </div>
  );
}

function withRemoteLink(paragraph: string) {
  const phrase = "remote design engineer jobs page";
  const index = paragraph.indexOf(phrase);
  if (index === -1) return paragraph;
  return (
    <>
      {paragraph.slice(0, index)}
      <Link href="/remote" className="link">{phrase}</Link>
      {paragraph.slice(index + phrase.length)}
    </>
  );
}

function PayTable({
  caption,
  rows,
}: {
  caption: string;
  rows: readonly { company: string; role: string; workplace: string; range: string }[];
}) {
  return (
    <div className="mt-5">
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[42rem] text-left text-sm">
          <caption className="border-b border-line px-5 py-3 text-left text-[13px] font-semibold text-fg">{caption}</caption>
          <thead className="border-b border-line bg-chip/60 text-[12px] text-muted">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Employer</th>
              <th scope="col" className="px-5 py-3 font-medium">Role</th>
              <th scope="col" className="px-5 py-3 font-medium">Workplace</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Posted yearly base</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={`${row.company}-${row.role}`} className="transition-colors hover:bg-chip/50">
                <th scope="row" className="px-5 py-3.5 font-medium">{row.company}</th>
                <td className="px-5 py-3.5 text-fg-2">{row.role}</td>
                <td className="px-5 py-3.5 text-fg-2">{row.workplace}</td>
                <td className="px-5 py-3.5 text-right font-mono text-[13px] tabular whitespace-nowrap">{row.range}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[13px] leading-5 text-muted">{PAY_NOTE}</p>
    </div>
  );
}
