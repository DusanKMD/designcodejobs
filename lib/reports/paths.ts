import { getHiringReport, listHiringReports } from "@/lib/reports/hiring";
import { currentMonth, monthLabel } from "@/lib/reports/month";
import { getSnapshot, listSnapshots } from "@/lib/reports/registry";
import type { ReportSnapshot } from "@/lib/reports/types";

/** A past month with a snapshot is frozen. The current month stays live even if a file exists. */
export function frozenSnapshot(month: string, now = new Date()): ReportSnapshot | null {
  if (month === currentMonth(now)) return null;
  return getSnapshot(month);
}

/** A past month with a published aggregate report. The current month stays live. */
export function publishedHiringReport(month: string, now = new Date()) {
  if (month === currentMonth(now)) return null;
  return getHiringReport(month);
}

/** Indexable report URLs: the index, every frozen month, and the live current month. */
export function indexableReportPaths(now = new Date()) {
  const months = new Set<string>();
  for (const snapshot of listSnapshots()) months.add(snapshot.month);
  for (const report of listHiringReports()) months.add(report.month);
  months.add(currentMonth(now));
  const paths = ["/reports"];
  for (const month of [...months].sort()) paths.push(`/reports/${month}`);
  return paths;
}

export function reportNavLinks(now = new Date()) {
  const current = currentMonth(now);
  const links = [
    { href: "/reports", label: "Jobs reports" },
    { href: `/reports/${current}`, label: "Monthly jobs report" },
  ];
  const labels = new Map<string, string>();
  for (const snapshot of listSnapshots()) {
    labels.set(snapshot.month, `${monthLabel(snapshot.month)} jobs report`);
  }
  for (const report of listHiringReports()) {
    labels.set(report.month, report.navLabel);
  }
  const past = [...labels.keys()].filter((month) => month !== current).sort((a, b) => b.localeCompare(a));
  for (const month of past) {
    links.push({ href: `/reports/${month}`, label: labels.get(month) ?? monthLabel(month) });
  }
  return links;
}

export type ReportIndexEntry = {
  href: string;
  title: string;
  kicker: string;
  summary: string;
};

/** Live month first, then frozen reports, newest month first. */
export function reportIndexEntries(now = new Date()): ReportIndexEntry[] {
  const current = currentMonth(now);
  const frozen = new Map<string, ReportIndexEntry>();
  for (const snapshot of listSnapshots()) {
    if (snapshot.month === current) continue;
    frozen.set(snapshot.month, {
      href: `/reports/${snapshot.month}`,
      title: monthLabel(snapshot.month),
      kicker: "Frozen snapshot",
      summary: `${snapshot.openAtLastSync} open roles at ${snapshot.openCompanies} companies at last sync.`,
    });
  }
  for (const report of listHiringReports()) {
    if (report.month === current || frozen.has(report.month)) continue;
    frozen.set(report.month, {
      href: `/reports/${report.month}`,
      title: monthLabel(report.month),
      kicker: "Frozen snapshot",
      summary: report.indexSummary,
    });
  }
  const past = [...frozen.keys()].sort((a, b) => b.localeCompare(a)).map((month) => frozen.get(month)!);
  return [
    {
      href: `/reports/${current}`,
      title: monthLabel(current),
      kicker: "Live board",
      summary: "Calculated from the live board. Figures change as roles open and close.",
    },
    ...past,
  ];
}
