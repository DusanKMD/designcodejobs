import { describe, expect, it } from "vitest";
import { salaryFromAshbyPosting } from "@/lib/ingest";
import { stripTags } from "@/lib/html";
import { parseSalaryFromText } from "@/lib/salary";

function fromHtml(html: string) {
  return parseSalaryFromText(stripTags(html));
}

const redditStaff = `&lt;div class=&quot;title&quot;&gt;The base salary range for this position is:&lt;/div&gt;&lt;div class=&quot;pay-range&quot;&gt;&lt;span&gt;$217,000&lt;/span&gt;&lt;span class=&quot;divider&quot;&gt;&amp;mdash;&lt;/span&gt;&lt;span&gt;$303,900 USD&lt;/span&gt;&lt;/div&gt;`;
const pinterest = `&lt;div class=&quot;title&quot;&gt;US based applicants only&lt;/div&gt;&lt;div class=&quot;pay-range&quot;&gt;&lt;span&gt;$155,584&lt;/span&gt;&lt;span class=&quot;divider&quot;&gt;&amp;mdash;&lt;/span&gt;&lt;span&gt;$320,320 USD&lt;/span&gt;&lt;/div&gt;`;
const mercury = `&lt;div class=&quot;title&quot;&gt;The base salary range for this position is:&lt;/div&gt;&lt;div class=&quot;pay-range&quot;&gt;&lt;span&gt;$200,700&lt;/span&gt;&lt;span class=&quot;divider&quot;&gt;&amp;mdash;&lt;/span&gt;&lt;span&gt;$250,900 USD&lt;/span&gt;&lt;/div&gt;&lt;div class=&quot;pay-range&quot;&gt;&lt;span&gt;$189,700&lt;/span&gt;&lt;span class=&quot;divider&quot;&gt;&amp;mdash;&lt;/span&gt;&lt;span&gt;$237,100 CAD&lt;/span&gt;&lt;/div&gt;`;

describe("Greenhouse pay ranges", () => {
  it("decodes a double-escaped em dash instead of storing one side of the range", () => {
    const text = stripTags(redditStaff);
    expect(text).not.toMatch(/&mdash;|&amp;mdash;/);
    expect(text).toMatch(/\$217,000\s+\u2014\s+\$303,900 USD/);
    expect(fromHtml(redditStaff)).toMatchObject({ min: 217000, max: 303900, currency: "USD", unit: "YEAR" });
  });

  it("parses the same block when the markup is already unescaped", () => {
    const html = `<div class="pay-range"><span>$217,000</span><span class="divider">&mdash;</span><span>$303,900 USD</span></div>`;
    expect(fromHtml(html)).toMatchObject({ min: 217000, max: 303900, currency: "USD", unit: "YEAR" });
  });

  it("parses Pinterest's escaped pay-range block", () => {
    expect(fromHtml(pinterest)).toMatchObject({ min: 155584, max: 320320, currency: "USD", unit: "YEAR" });
  });

  it("keeps Mercury's USD range ahead of the following CAD range", () => {
    expect(fromHtml(mercury)).toMatchObject({ min: 200700, max: 250900, currency: "USD", unit: "YEAR" });
  });

  it("accepts an em dash, an en dash, a hyphen, and the word to", () => {
    expect(parseSalaryFromText("Base salary $200,000 \u2014 $250,000 per year")).toMatchObject({ min: 200000, max: 250000 });
    expect(parseSalaryFromText("Base salary $200,000 \u2013 $250,000 per year")).toMatchObject({ min: 200000, max: 250000 });
    expect(parseSalaryFromText("The annual salary range is $240,000 - $300,000.")).toMatchObject({
      min: 240000,
      max: 300000,
      currency: "USD",
      unit: "YEAR",
    });
    expect(parseSalaryFromText("Base salary $200,000 to $250,000 per year")).toMatchObject({ min: 200000, max: 250000 });
  });

  it("keeps an earlier two-sided range when a later single number sits next to the word salary", () => {
    const text = "Pay $217,000 \u2014 $303,900 USD. Later the salary is $303,900 for this level.";
    expect(parseSalaryFromText(text)).toMatchObject({ min: 217000, max: 303900, currency: "USD", unit: "YEAR" });
  });

  it("prefers a later two-sided range over an earlier single number at the same score", () => {
    const text = "The band is $194,000. For Bay Area hires the range is $185,000 - $254,000 a year.";
    expect(parseSalaryFromText(text)).toMatchObject({ min: 185000, max: 254000 });
  });

  it("keeps the first Cloudflare tier when a second city posts another range", () => {
    const text =
      "For Bay Area based hires: Estimated annual salary of $194,000 - $266,000. For New York City based hires: Estimated annual salary of $185,000 - $254,000.";
    expect(parseSalaryFromText(text)).toMatchObject({ min: 194000, max: 266000, currency: "USD", unit: "YEAR" });
  });
});

describe("Ashby description fallback", () => {
  it("reads Notion's hidden base range from the description", () => {
    const salary = salaryFromAshbyPosting({
      shouldDisplayCompensationOnJobPostings: false,
      compensation: {
        compensationTiers: [{ components: [{ compensationType: "Salary", minValue: 1, maxValue: 2, currencyCode: "USD", interval: "1 year" }] }],
      },
      descriptionHtml: "<p>...the estimated base salary range for this role is $200,000- $250,000 per year.</p>",
    });
    expect(salary).toMatchObject({ min: 200000, max: 250000, currency: "USD", unit: "YEAR" });
  });

  it("reads Gamma's base range written with K suffixes", () => {
    const salary = salaryFromAshbyPosting({
      shouldDisplayCompensationOnJobPostings: false,
      descriptionHtml:
        "<p>The base salary for this full-time position ... ranges between $180K - $310K plus benefits &amp; equity.</p>",
    });
    expect(salary).toMatchObject({ min: 180000, max: 310000, currency: "USD", unit: "YEAR", note: "Employer-posted range" });
  });

  it("keeps a displayed structured range, including one posted as OTE", () => {
    const shown = salaryFromAshbyPosting({
      shouldDisplayCompensationOnJobPostings: true,
      compensation: {
        compensationTiers: [
          { components: [{ compensationType: "Salary", minValue: 150000, maxValue: 180000, currencyCode: "USD", interval: "1 year", summary: "Base" }] },
        ],
      },
      descriptionHtml: "<p>the estimated base salary range for this role is $200,000- $250,000 per year.</p>",
    });
    expect(shown).toMatchObject({ min: 150000, max: 180000, unit: "YEAR" });

    const ote = salaryFromAshbyPosting({
      shouldDisplayCompensationOnJobPostings: true,
      compensation: {
        compensationTiers: [
          {
            components: [
              { compensationType: "Salary", minValue: 220000, maxValue: 280000, currencyCode: "USD", interval: "1 year", summary: "OTE $220,000 - $280,000" },
            ],
          },
        ],
      },
      descriptionHtml: "<p>The base salary range is $150,000 - $180,000 per year.</p>",
    });
    expect(ote).toMatchObject({ min: 220000, max: 280000, unit: null, note: "Posted as OTE, not base salary" });
  });

  it("still flags OTE when the only figure is in the description", () => {
    const salary = parseSalaryFromText("On-target earnings (OTE) of $220,000 - $280,000 per year.");
    expect(salary).toMatchObject({ min: 220000, max: 280000, unit: null, note: "Posted as OTE, not base salary" });
  });
});
