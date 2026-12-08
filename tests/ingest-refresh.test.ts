import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildJob } from "@/lib/model";
import type { ParsedSalary } from "@/lib/salary";
import { clearJobCache, getAllJobs, saveIngestedJobs } from "@/lib/store";

const software = "<p>Build product UI in React and TypeScript. Partner with design in Figma.</p>";

function listing(externalId: string, salary: ParsedSalary, title = "Design Engineer") {
  return buildJob({
    source: "greenhouse",
    externalId,
    boardToken: "salary-fix-test",
    companySlug: "mercury",
    companyName: "Mercury",
    title,
    descriptionHtml: software,
    location: { text: "Remote, USA", workplace: "remote" },
    applyUrl: `https://example.com/jobs/${externalId}`,
    salary,
    now: new Date("2026-12-01T00:00:00.000Z"),
  });
}

describe("ingest refresh", () => {
  let storeFile = "";

  beforeEach(() => {
    storeFile = path.join(os.tmpdir(), `dcj-ingest-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
    process.env.RUNTIME_STORE_PATH = storeFile;
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.INDEXNOW_KEY;
    delete process.env.GOOGLE_INDEXING_CREDENTIALS;
    clearJobCache();
  });

  afterEach(() => {
    delete process.env.RUNTIME_STORE_PATH;
    clearJobCache();
    fs.rmSync(storeFile, { force: true });
  });

  it("overwrites salary fields on an existing row and expires a still-listed reject", async () => {
    const stale = listing("6252006004", {
      min: 200700,
      max: 200700,
      currency: "CAD",
      unit: "HOUR",
      note: "stale",
    }, "Senior Frontend Engineer - Design Systems");
    const kept = listing("keep-1", {
      min: 180000,
      max: 220000,
      currency: "USD",
      unit: "YEAR",
      note: "Employer-posted range",
    });
    await saveIngestedJobs([stale, kept], {
      source: "greenhouse",
      token: "salary-fix-test",
      seenExternalIds: ["6252006004", "keep-1"],
    });

    const refreshed = listing("6252006004", {
      min: 200700,
      max: 250900,
      currency: "USD",
      unit: "YEAR",
      note: "Employer-posted range",
    }, "Senior Frontend Engineer - Design Systems");
    const result = await saveIngestedJobs([refreshed], {
      source: "greenhouse",
      token: "salary-fix-test",
      seenExternalIds: ["6252006004", "keep-1"],
      rejectedExternalIds: ["keep-1"],
    });

    expect(result).toMatchObject({ upserted: 1, expired: 1 });
    clearJobCache();
    const jobs = await getAllJobs();
    const mercury = jobs.find((job) => job.externalId === "6252006004" && job.boardToken === "salary-fix-test");
    const closed = jobs.find((job) => job.externalId === "keep-1" && job.boardToken === "salary-fix-test");
    expect(mercury).toMatchObject({
      status: "active",
      salaryMin: 200700,
      salaryMax: 250900,
      salaryCurrency: "USD",
      salaryUnit: "YEAR",
      salaryNote: "Employer-posted range",
      slug: stale.slug,
    });
    expect(closed?.status).toBe("expired");
    expect(closed?.expiredAt).toBeTruthy();
  });
});
