/**
 * Copy for /salary/ux-engineer ("ux engineer salary"), refreshed 10 December 2026.
 * Board numbers are computed from live listings passed in by the page. The Google
 * figures are dated research: the US base ranges printed on Google Careers posts,
 * read on 10 December 2026. Nothing here is estimated.
 */

import { formatMoney } from "@/lib/format";
import type { LevelKey, UsdSummary } from "@/lib/salary-copy";

export const UX_SALARY_SLUG = "ux-engineer";
export const UX_SALARY_TITLE = "UX engineer salary: senior, staff and intern base pay";
export const UX_SALARY_DESCRIPTION =
  "UX engineer salary from employer job posts: senior, staff and intern base pay by level, and how user experience engineer pay compares with UX designers.";

export const GOOGLE_CHECKED = "10 December 2026";
export const GOOGLE_SEARCH_URL =
  "https://www.google.com/about/careers/applications/jobs/results/?q=%22UX%20Engineer%22&location=United%20States";

export type GooglePost = {
  level: LevelKey;
  title: string;
  location: string;
  min: number;
  max: number;
  bonus: string;
  url: string;
};

const G = "https://www.google.com/about/careers/applications/jobs/results/";

/** Every US UX engineer post on Google Careers on 10 December 2026 (6 of 6), with its printed US base range. */
export const GOOGLE_UX_POSTS: GooglePost[] = [
  { level: "entry", title: "User Experience Engineer Intern, PhD, Summer 2027", location: "Mountain View, CA", min: 106000, max: 141000, bonus: "0% bonus target", url: `${G}117572151191446214-user-experience-engineer-intern-phd-summer-2027` },
  { level: "senior", title: "Senior UX Engineer", location: "San Francisco, CA", min: 159000, max: 230000, bonus: "15% bonus target + equity", url: `${G}72855872014820038-senior-ux-engineer` },
  { level: "senior", title: "Senior UX Engineer, Design Systems", location: "Kirkland, WA", min: 159000, max: 230000, bonus: "15% bonus target + equity", url: `${G}101358120025891526-senior-ux-engineer-design-systems` },
  { level: "senior", title: "Senior UX Engineer, Search Ads", location: "New York, NY", min: 159000, max: 230000, bonus: "15% bonus target + equity", url: `${G}117776161869570758-senior-ux-engineer-search-ads` },
  { level: "senior", title: "Senior UX Engineer, Cloud Learning Services", location: "Austin, TX", min: 159000, max: 230000, bonus: "15% bonus target + equity", url: `${G}110204507115135686-senior-ux-engineer-cloud-learning-services` },
  { level: "staff", title: "Staff UX Engineer, Search Design System", location: "Mountain View, CA", min: 188000, max: 274000, bonus: "20% bonus target + equity", url: `${G}90526836349379270-staff-ux-engineer-search-design-system` },
];

/** Google UX designer posts read the same day, for the same-company, same-level comparison. */
export const GOOGLE_DESIGNER_POSTS: GooglePost[] = [
  { level: "senior", title: "Senior UX Designer, Payments Platform Design System", location: "US", min: 159000, max: 230000, bonus: "15% bonus target + equity", url: `${G}89317060026213062-senior-ux-designer-payments-platform-design-system` },
  { level: "staff", title: "Staff UX Designer", location: "US", min: 188000, max: 274000, bonus: "20% bonus target + equity", url: `${G}75567065825452742-staff-ux-designer` },
  { level: "staff", title: "Staff Interaction Designer, Agentic", location: "US", min: 188000, max: 274000, bonus: "20% bonus target + equity", url: `${G}76502826456359622-staff-interaction-designer-agentic` },
];

export const UX_LEVEL_LABELS: Record<LevelKey, string> = {
  entry: "Entry level and intern",
  unlevelled: "No level in the title",
  senior: "Senior",
  staff: "Staff and principal",
};

export const UX_LEVEL_ORDER: LevelKey[] = ["entry", "unlevelled", "senior", "staff"];

const usd = (n: number) => formatMoney(n, "USD");
const range = (min: number, max: number) => `${usd(min)} to ${usd(max)}`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Google's posted band for one level: min of mins, max of maxes, and the post count. null when Google had no post at that level. */
export function googleBand(level: LevelKey, posts: GooglePost[] = GOOGLE_UX_POSTS) {
  const rows = posts.filter((post) => post.level === level);
  if (!rows.length) return null;
  return {
    count: rows.length,
    min: Math.min(...rows.map((row) => row.min)),
    max: Math.max(...rows.map((row) => row.max)),
  };
}

function boardExamples(summary: NonNullable<UsdSummary>) {
  return summary.examples.map((e) => `${e.company} ${e.title}, ${range(e.min, e.max)}`).join("; ");
}

/** Answer-first opening paragraph. */
export function uxIntro(input: { date: string; board: UsdSummary }) {
  const senior = googleBand("senior")!;
  const staff = googleBand("staff")!;
  const entry = googleBand("entry")!;
  const google = `A UX engineer (user experience engineer) in the US is offered a base salary of ${range(senior.min, senior.max)} at senior level and ${range(staff.min, staff.max)} at staff level on Google's own job posts, read on ${GOOGLE_CHECKED}. Google's PhD intern post lists ${range(entry.min, entry.max)}.`;
  const board = input.board
    ? ` On this board, ${plural(input.board.count, "open UX engineer post")} ${input.board.count === 1 ? "publishes" : "publish"} a yearly USD base from ${range(input.board.min, input.board.max)}, with a median midpoint of ${usd(input.board.median)} (${input.date}).`
    : ` No open UX engineer post on this board publishes a yearly USD base on ${input.date}.`;
  return `${google}${board} Every figure is base pay copied from the employer's post; bonus and equity are extra.`;
}

export const UX_LEVEL_SECTION = {
  id: "ux-engineer-salary-by-level",
  kicker: "By level",
  q: "What does a UX engineer earn at each level?",
};

export function uxLevelAnswer(input: { date: string; levels: Record<LevelKey, UsdSummary> }) {
  const senior = googleBand("senior")!;
  const staff = googleBand("staff")!;
  const lead = `Posted base pay rises with level. At Google, the senior UX engineer band is ${range(senior.min, senior.max)} with a 15% bonus target, and the staff band is ${range(staff.min, staff.max)} with a 20% bonus target, both plus equity.`;
  const parts = UX_LEVEL_ORDER.flatMap((key) => {
    const s = input.levels[key];
    if (!s) return [];
    return [`${UX_LEVEL_LABELS[key].toLowerCase()}: ${boardExamples(s)}`];
  });
  const board = parts.length
    ? ` Open UX engineer posts on this board on ${input.date}: ${parts.join(". ")}.`
    : ` No open UX engineer post on this board publishes a yearly USD base on ${input.date}.`;
  const mid = !googleBand("unlevelled") && !input.levels.unlevelled
    ? " Neither Google nor this board has an open mid-level UX engineer post with pay right now."
    : "";
  return `${lead}${board}${mid}`;
}

export const UX_LEVEL_NOTE = `Google column: US base range printed on every UX engineer post on Google Careers on ${GOOGLE_CHECKED}, with the number of posts. Board column: yearly USD base on open UX engineer posts on this board, updated at each sync. The level is the one in the job title.`;

export const UX_VS_DESIGNER = {
  id: "ux-engineer-vs-ux-designer-salary",
  kicker: "Compared",
  q: "Do UX engineers earn more than UX designers?",
};

export function uxVsDesignerAnswer() {
  const senior = googleBand("senior", GOOGLE_DESIGNER_POSTS)!;
  const staff = googleBand("staff", GOOGLE_DESIGNER_POSTS)!;
  return `Not at the same company and level. On ${GOOGLE_CHECKED}, Google posted the same US base band for both titles: Senior UX Engineer and Senior UX Designer roles both list ${range(senior.min, senior.max)} with a 15% bonus target, and Staff UX Engineer, Staff UX Designer and Staff Interaction Designer roles all list ${range(staff.min, staff.max)} with a 20% bonus target. When a salary site shows a gap, check which companies and levels sit behind each number first; many UX engineer results also mix in UX designer pay. The real difference is the work: a UX engineer ships production front-end code and design-system components, while a UX designer owns research, flows and interaction design.`;
}

export const UX_VS_DESIGN_ENGINEER = {
  id: "ux-engineer-vs-design-engineer-salary",
  kicker: "Compared",
  q: "How does UX engineer pay compare with design engineer pay?",
};

export function uxVsDesignEngineerAnswer(input: { date: string; ux: UsdSummary; designEngineer: UsdSummary }) {
  const { ux, designEngineer: de } = input;
  if (!ux || !de) {
    return `Both titles describe people who design interfaces and write the production code. On ${input.date} there is not enough posted USD pay on this board to compare the two medians; the design engineer salary page has the wider dataset.`;
  }
  const small = ux.count < 5 ? ` With only ${plural(ux.count, "UX engineer range")}, treat that median as a pointer, not a benchmark.` : "";
  return `On ${input.date}, ${plural(de.count, "open design engineer post")} on this board ${de.count === 1 ? "publishes" : "publish"} a yearly USD base with a median midpoint of ${usd(de.median)}, against ${usd(ux.median)} for ${plural(ux.count, "UX engineer post")}.${small} Level mix drives much of any gap, so compare like for like in the by-level table on the design engineer salary page. Both titles describe designers who write production interface code.`;
}

export type UxFaq = { q: string; a: string };

export function uxSalaryFaqs(input: {
  date: string;
  board: UsdSummary;
  levels: Record<LevelKey, UsdSummary>;
  open: number; // open UX engineer posts, any pay
  paid: number; // of those, posts with a yearly base in any currency
}): UxFaq[] {
  const senior = googleBand("senior")!;
  const staff = googleBand("staff")!;
  const entry = googleBand("entry")!;
  const b = input.board;
  const s = input.levels.senior;
  const e = input.levels.entry;
  const share = input.open ? Math.round((input.paid / input.open) * 100) : 0;
  return [
    {
      q: "What is the average UX engineer salary?",
      a: `Employer posts put a US UX engineer base between ${usd(senior.min)} and ${usd(staff.max)} at senior and staff level: Google's senior band is ${range(senior.min, senior.max)} and its staff band is ${range(staff.min, staff.max)} (${GOOGLE_CHECKED}).${b ? ` Open UX engineer posts on this board have a median midpoint of ${usd(b.median)} across ${plural(b.count, "range")} (${input.date}).` : ""} These are posted base ranges, not survey averages, and they leave out bonus and equity.`,
    },
    {
      q: "How much does a senior UX engineer make?",
      a: `Google's ${plural(senior.count, "Senior UX Engineer post")} list ${range(senior.min, senior.max)} US base plus a 15% bonus target and equity, and ask for 6 years of experience in front-end development, technical UX design or a related field.${s ? ` Senior UX engineer posts on this board list ${range(s.min, s.max)} (${boardExamples(s)}).` : ""}`,
    },
    {
      q: "What does an entry-level UX engineer earn?",
      a: `Entry-level UX engineer posts with pay are rare. Google's User Experience Engineer Intern (PhD, Summer 2027) post lists a US range of ${range(entry.min, entry.max)} with a 0% bonus target, read on ${GOOGLE_CHECKED}.${e ? ` On this board, entry-level UX engineer posts list ${range(e.min, e.max)}.` : " No intern, junior or new grad UX engineer post on this board publishes pay right now."} Most UX engineers start in front-end engineering or UX design and move across.`,
    },
    {
      q: "Is a UX engineer paid more than a UX designer?",
      a: `Not at Google, where both titles share one band per level on ${GOOGLE_CHECKED}: ${range(senior.min, senior.max)} at senior and ${range(staff.min, staff.max)} at staff. A gap on a salary site reflects which companies and levels are in each sample; at the same employer and level, the posted base is the same.`,
    },
    {
      q: "Does UX engineer salary include bonus and equity?",
      a: "No. Every range here is yearly base salary. Google adds a 15% bonus target at senior level and 20% at staff level, plus equity, on top of the posted base. Most other employers publish base only, so total compensation is not compared on this page.",
    },
    {
      q: "How often do UX engineer postings include salary?",
      a: `${input.paid} of ${input.open} open UX engineer ${input.open === 1 ? "role" : "roles"} on the board ${input.paid === 1 ? "publishes" : "publish"} a yearly range, about ${share}%. Pay transparency laws in states like New York, California, Colorado and Washington require a range on many US postings, so US roles publish pay more often.`,
    },
  ];
}
