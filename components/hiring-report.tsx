import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { Faq, SectionHeading, StatStrip } from "@/components/ui";
import {
  hiringReportCrumbs,
  hiringReportJsonLd,
  type HiringReport as HiringReportData,
  type HiringTable,
} from "@/lib/reports/hiring-2026-11";

export function HiringReport({ report }: { report: HiringReportData }) {
  return (
    <article>
      {hiringReportJsonLd(report).map((data) => (
        <JsonLd key={String((data as { "@type": string })["@type"])} data={data} />
      ))}
      <PageHeader
        crumbs={hiringReportCrumbs(report)}
        kicker={
          <>
            {report.kickerPrefix} <time dateTime={report.asOf}>{report.asOfLabel}</time>
          </>
        }
        title={report.title}
        lede={<p>{report.lede}</p>}
      >
        <div className="mt-8 max-w-3xl">
          <StatStrip stats={report.stats} />
          <p className="mt-3 text-[13px] leading-5 text-muted">{report.scope}</p>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-3xl px-5 sm:px-6">
        {report.sections.map((section) => (
          <section key={section.id} className="reveal mt-14" aria-labelledby={`${section.id}-heading`}>
            <SectionHeading id={`${section.id}-heading`} kicker={section.kicker} title={section.title} />
            {section.paragraphs.map((paragraph, index) => (
              <p key={`${section.id}-${index}`} className="mt-3 text-[15.5px] leading-7 text-fg-2">
                {paragraph}
              </p>
            ))}
            {section.tables.map((table) => (
              <ReportTable key={table.caption} table={table} scrollHint={report.scrollHint} />
            ))}
          </section>
        ))}

        <section className="reveal mt-14" aria-labelledby="cite-heading">
          <SectionHeading id="cite-heading" kicker={report.citationKicker} title={report.citationTitle} />
          <p className="mt-3 text-[15.5px] leading-7 text-fg-2">{report.citation}</p>
        </section>

        <section className="reveal mt-14" aria-labelledby="related-heading">
          <SectionHeading id="related-heading" kicker={report.relatedKicker} title={report.relatedTitle} />
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {report.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="card block px-5 py-4 font-medium transition-colors hover:border-line-strong">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-14">
          <Faq id="faq-heading" kicker={report.faqKicker} title={report.faqTitle} items={report.faqs} />
        </div>
      </div>
    </article>
  );
}

function ReportTable({ table, scrollHint }: { table: HiringTable; scrollHint: string }) {
  const wide = table.columns.length >= 4;
  return (
    <div className="mt-5">
      <div className="card overflow-x-auto">
        <table className={`w-full text-left text-sm ${wide ? "min-w-[40rem]" : ""}`}>
          <caption className="caption-bottom border-t border-line px-5 py-3 text-left text-[13px] leading-6 text-muted">
            {table.caption}
          </caption>
          <thead className="border-b border-line bg-chip/60 text-[12px] text-muted">
            <tr>
              {table.columns.map((column) => (
                <th
                  key={column.label}
                  scope="col"
                  className={`px-5 py-3 font-medium ${column.numeric ? "text-right" : ""}`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {table.rows.map((row) => (
              <tr key={row.join("|")} className="transition-colors hover:bg-chip/50">
                {row.map((cell, index) =>
                  index === 0 ? (
                    <th key={`${cell}-row`} scope="row" className="px-5 py-3.5 font-medium">
                      {cell}
                    </th>
                  ) : (
                    <td
                      key={`${row[0]}-${index}`}
                      className={`px-5 py-3.5 ${table.columns[index]?.numeric ? "text-right font-mono text-[13px] tabular" : ""}`}
                    >
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
          {table.footer ? (
            <tfoot className="border-t border-line">
              <tr>
                {table.footer.map((cell, index) =>
                  index === 0 ? (
                    <th key="footer-label" scope="row" className="px-5 py-3.5 font-medium">
                      {cell}
                    </th>
                  ) : (
                    <td
                      key={`footer-${index}`}
                      className={`px-5 py-3.5 ${table.columns[index]?.numeric ? "text-right font-mono text-[13px] tabular" : ""}`}
                    >
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
      {wide ? <p className="mt-2 text-[12px] text-muted sm:hidden">{scrollHint}</p> : null}
    </div>
  );
}
