/**
 * Copy for /salary ("design engineer salary"), refreshed 8 December 2026.
 * Numbers come from live board data passed in by the page; nothing here is
 * estimated. Dated, hand-verified research figures are marked with their date.
 */

import { formatMoney } from "@/lib/format";

export const SALARY_TITLE = "Design engineer salary: senior, staff and entry-level pay";
export const SALARY_DESCRIPTION =
  "Design engineer salary from live software job posts: median base, senior and staff ranges, entry-level options, and UI and UX engineer pay. Updated daily.";
export const SALARY_H1 = "Design engineer salary";

/** A USD summary for one group of listings. null when no USD yearly range exists. */
export type UsdSummary = {
  count: number; // listings with a yearly USD base range
  employers: number; // distinct employers among them
  min: number;
  max: number;
  median: number; // median of range midpoints
  examples: { company: string; title: string; min: number; max: number }[]; // up to 3, highest midpoint first
} | null;

export type LevelKey = "entry" | "unlevelled" | "senior" | "staff";

export const LEVEL_LABELS: Record<LevelKey, string> = {
  entry: "Entry level (intern, junior, new grad)",
  unlevelled: "No level in the title",
  senior: "Senior",
  staff: "Staff, principal and lead",
};

const usd = (n: number) => formatMoney(n, "USD");
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function salaryLede(input: { date: string; all: UsdSummary }) {
  const base =
    "Design engineer salary here is the yearly base pay employers wrote on software job posts. It is not a mechanical engineering average, and it is not estimated.";
  if (!input.all) return base;
  return `${base} On ${input.date}, ${plural(input.all.count, "US listing")} from ${plural(input.all.employers, "employer")} posted a range, with a median midpoint of ${usd(input.all.median)} a year.`;
}

export const LEVEL_SECTION = {
  id: "by-level",
  kicker: "By level",
  q: "How does design engineer salary change with level?",
};

export function levelAnswer(input: { date: string; levels: Record<LevelKey, UsdSummary> }) {
  const { levels } = input;
  const parts: string[] = [];
  if (levels.unlevelled) parts.push(`roles with no level in the title had a median midpoint of ${usd(levels.unlevelled.median)} (${levels.unlevelled.count})`);
  if (levels.senior) parts.push(`senior roles ${usd(levels.senior.median)} (${levels.senior.count})`);
  if (levels.staff) parts.push(`staff, principal and lead roles ${usd(levels.staff.median)} (${levels.staff.count})`);
  const lead = parts.length
    ? `On ${input.date}, US base ranges on this board split by the level in the job title: ${parts.join(", ")}.`
    : `On ${input.date}, no US listing on this board posted a yearly base range by level.`;
  const entry = levels.entry
    ? ` Entry-level titles posted ${usd(levels.entry.min)}–${usd(levels.entry.max)} (${levels.entry.count}).`
    : " No entry-level title posted a range.";
  return `${lead}${entry} Counts are small, so read each row with its listing count. The level is the one the employer put in the title.`;
}

export const LEVEL_NOTE =
  "Yearly USD base ranges on open software roles: design engineer, UX engineer, UI engineer, design technologist, design systems, creative technologist, and prototyper titles. Each listing counts once; the median is the median of range midpoints. Hardware and mechanical design engineer roles are left out.";

export const SENIOR = {
  id: "senior-design-engineer-salary",
  q: "What does a senior design engineer earn?",
};

export function seniorAnswer(input: { date: string; senior: UsdSummary; seniorDesignEngineer: number }) {
  const s = input.senior;
  if (!s) {
    return `No senior-titled software role on this board posted a yearly USD base on ${input.date}. Senior pay shows up here as soon as an employer publishes it; until then, the staff and no-level rows below are the nearest posted figures.`;
  }
  const examples = s.examples.map((e) => `${e.company} ${e.title} at ${usd(e.min)}–${usd(e.max)}`).join("; ");
  const de = input.seniorDesignEngineer
    ? ` ${plural(input.seniorDesignEngineer, "of these carries", "of these carry")} the design engineer title; the rest are senior UX engineer, design systems, and frontend design systems roles, which overlap with it.`
    : " None of them carries the design engineer title itself; they are senior UX engineer, design systems, and frontend design systems roles, which overlap with it.";
  return `On ${input.date}, ${plural(s.count, "senior-titled software role")} from ${plural(s.employers, "employer")} posted a yearly USD base from ${usd(s.min)} to ${usd(s.max)}, with a median midpoint of ${usd(s.median)}.${de} Examples: ${examples}.`;
}

export const STAFF = {
  id: "staff-design-engineer-salary",
  q: "What do staff and principal design engineers earn?",
};

export function staffAnswer(input: { date: string; staff: UsdSummary }) {
  const s = input.staff;
  if (!s) {
    return `No staff, principal, or lead software role on this board posted a yearly USD base on ${input.date}.`;
  }
  const examples = s.examples.map((e) => `${e.company} ${e.title} at ${usd(e.min)}–${usd(e.max)}`).join("; ");
  return `On ${input.date}, ${plural(s.count, "staff, principal, or lead listing")} from ${plural(s.employers, "employer")} posted a yearly USD base from ${usd(s.min)} to ${usd(s.max)}, with a median midpoint of ${usd(s.median)}. Examples: ${examples}.`;
}

export const ENTRY = {
  id: "entry-level-design-engineer-salary",
  q: "What is the entry-level or graduate design engineer salary?",
};

export function entryAnswer(input: { date: string; entry: UsdSummary; lowestNoLevel: { company: string; min: number } | null }) {
  if (input.entry) {
    const e = input.entry;
    return `On ${input.date}, ${plural(e.count, "entry-level software listing")} on this board posted a yearly USD base from ${usd(e.min)} to ${usd(e.max)}, with a median midpoint of ${usd(e.median)}. Entry-level here means intern, junior, or new grad in the title.`;
  }
  const lowest = input.lowestNoLevel
    ? ` The lowest posted minimum on a design engineer role with no level in its title is ${usd(input.lowestNoLevel.min)} (${input.lowestNoLevel.company}), but that is not an entry-level offer.`
    : "";
  return `There is no posted entry-level design engineer salary on this board right now: no open software design engineer role has an intern, junior, or new grad title. A wider scan of 396 public Greenhouse, Lever, and Ashby boards on 24 November 2026 found the same, with zero software design engineer internships or new grad roles.${lowest}`;
}

/** Shown under the entry answer when there is no entry-level range. Dated research figures, verified 24 Nov and 1 Dec 2026. */
export const ENTRY_DETAIL =
  "Most employers hire design engineers after a first role elsewhere. In postings read on 1 December 2026, the lowest stated minimum was 2+ years of experience (Ashby and Warp). Graduates usually start in frontend engineering or product design and move across. Internships in those tracks do post pay: Figma listed $74 an hour for its PhD Intern, Software Engineer – Interaction Design role on 24 November 2026.";

export type SalaryFaq = { q: string; a: string };

export function salaryFaqs(input: {
  date: string;
  designEngineer: UsdSummary; // titleFamily design-engineer only
  designEngineerOpen: number; // open software design engineer listings, any pay
  designEngineerPaid: number; // of those, listings with any yearly base (any currency)
  ui: UsdSummary;
  ux: UsdSummary;
}): SalaryFaq[] {
  const de = input.designEngineer;
  const faqs: SalaryFaq[] = [];
  faqs.push({
    q: "What is the average design engineer salary?",
    a: de
      ? `For roles titled design engineer, the median posted midpoint was ${usd(de.median)} a year on ${input.date}, across ${plural(de.count, "US listing")} from ${plural(de.employers, "employer")}. Posted minimums started at ${usd(de.min)} and maximums reached ${usd(de.max)}. That is yearly base pay written on software postings; equity and bonus are not included.`
      : `No open role titled design engineer posted a yearly USD base on ${input.date}. The table above shows ranges in other currencies and for related titles.`,
  });
  faqs.push({
    q: "How many design engineer jobs publish a salary?",
    a: `${input.designEngineerPaid} of ${input.designEngineerOpen} open software design engineer listings on this board showed a yearly base range on ${input.date}, in USD, GBP, EUR, or CAD. Listings without a range stay on the board; they are just not counted here.`,
  });
  faqs.push({
    q: "Why do other design engineer salary sites show lower numbers?",
    a: "Most salary pages for this title mix in mechanical, hardware, and chip design engineers, because they share the name. This page counts only software postings: people who design interfaces and write the frontend code. Hardware roles, such as antenna or packaging design engineers, are filtered out, and nothing is estimated from self-reported pay.",
  });
  faqs.push({
    q: "What is the UI engineer salary?",
    a: input.ui
      ? `On ${input.date}, ${plural(input.ui.count, "UI engineer listing")} posted a yearly USD base from ${usd(input.ui.min)} to ${usd(input.ui.max)}. A user interface engineer builds product UI in code, and the title overlaps with design engineer. The UI engineer salary page tracks every new range.`
      : `No open UI engineer listing posted a yearly base range on ${input.date}. A user interface engineer builds product UI in code, and the title overlaps with design engineer. The UI engineer salary page shows ranges as soon as one is posted.`,
  });
  faqs.push({
    q: "How much does a UX engineer make?",
    a: input.ux
      ? `On ${input.date}, ${plural(input.ux.count, "UX engineer listing")} posted a yearly USD base from ${usd(input.ux.min)} to ${usd(input.ux.max)}, with a median midpoint of ${usd(input.ux.median)}. UX engineers prototype and build interfaces alongside design teams. The UX engineer salary page lists each posting.`
      : `No open UX engineer listing posted a yearly base range on ${input.date}. The UX engineer salary page lists each posting as soon as one is published.`,
  });
  faqs.push({
    q: "Does this salary include equity or bonus?",
    a: "No. Only yearly base pay counts. Many postings describe equity, bonus, or benefits next to the range, but those are not written in a comparable way across employers, so they are left out. Ranges posted as OTE or hourly pay are not counted either.",
  });
  faqs.push({
    q: "How often is this salary data updated?",
    a: `The board reads public Greenhouse, Lever, and Ashby job boards every day, and this page recalculates from the open listings. The figures on this page were read on ${input.date}. When a role closes, its range drops out; the monthly reports keep a dated record.`,
  });
  return faqs;
}

export const FAQ_SECTION = { id: "salary-faq", kicker: "FAQ", title: "Design engineer salary questions" };
