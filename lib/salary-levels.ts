import type { LevelKey, UsdSummary } from "@/lib/salary-copy";
import type { Job, Seniority } from "@/lib/types";

const ENTRY: ReadonlySet<Seniority> = new Set(["internship", "junior"]);
const STAFF: ReadonlySet<Seniority> = new Set(["staff", "lead"]);

function yearlyUsd(jobs: Job[]) {
  return jobs.filter(
    (job) => job.salaryUnit === "YEAR" && (job.salaryCurrency || "USD") === "USD" && job.salaryMin != null && job.salaryMax != null,
  );
}

function midpoint(job: Job) {
  return ((job.salaryMin as number) + (job.salaryMax as number)) / 2;
}

/** Median of midpoints. Same odd/even rule as salaryBands. */
function medianOf(points: number[]) {
  const sorted = [...points].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function usdSummary(jobs: Job[]): UsdSummary {
  const rows = yearlyUsd(jobs);
  if (!rows.length) return null;
  const examples = [...rows]
    .sort((a, b) => midpoint(b) - midpoint(a) || (b.salaryMax as number) - (a.salaryMax as number))
    .slice(0, 3)
    .map((job) => ({
      company: job.companyName,
      title: job.title,
      min: job.salaryMin as number,
      max: job.salaryMax as number,
    }));
  return {
    count: rows.length,
    employers: new Set(rows.map((job) => job.companySlug)).size,
    min: Math.min(...rows.map((job) => job.salaryMin as number)),
    max: Math.max(...rows.map((job) => job.salaryMax as number)),
    median: medianOf(rows.map(midpoint)),
    examples,
  };
}

/**
 * Level written on the posting. Seniority has internship and junior, not a separate
 * intern or new-grad value; principal is stored as staff. A new-grad title with no
 * seniority still counts as entry.
 */
export function levelOf(job: Pick<Job, "seniority" | "title">): LevelKey {
  if (job.seniority && ENTRY.has(job.seniority)) return "entry";
  if (job.seniority === "senior") return "senior";
  if (job.seniority && STAFF.has(job.seniority)) return "staff";
  if (/\bnew[\s-]?grad(?:uate)?\b/i.test(job.title || "")) return "entry";
  return "unlevelled";
}

/** Europe-style day month year, UTC, matching the source updatedLabel reads. */
export function salaryAsOf(jobs: Pick<Job, "updatedAt" | "datePosted">[], now = new Date()) {
  const newest = jobs
    .map((job) => job.updatedAt || job.datePosted)
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);
  const date = new Date(newest || now.toISOString());
  if (Number.isNaN(date.getTime())) return "today";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
