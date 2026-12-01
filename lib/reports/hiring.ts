import { NOVEMBER_2026 } from "@/lib/reports/hiring-2026-11";
import type { HiringReport } from "@/lib/reports/hiring-2026-11";

/**
 * Dated reports that publish aggregate board figures.
 * Listing-level snapshots stay in data/reports and the registry.
 * Add a month by exporting another HiringReport and appending it here.
 */
const REPORTS: HiringReport[] = [NOVEMBER_2026];

export function listHiringReports() {
  return REPORTS;
}

export function getHiringReport(month: string) {
  return REPORTS.find((report) => report.month === month) ?? null;
}
