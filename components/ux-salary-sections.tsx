import Link from "next/link";
import { SectionHeading } from "@/components/ui";
import { formatMoney } from "@/lib/format";
import type { LevelKey, UsdSummary } from "@/lib/salary-copy";
import {
  GOOGLE_CHECKED,
  GOOGLE_DESIGNER_POSTS,
  GOOGLE_SEARCH_URL,
  GOOGLE_UX_POSTS,
  UX_LEVEL_LABELS,
  UX_LEVEL_NOTE,
  UX_LEVEL_ORDER,
  UX_LEVEL_SECTION,
  UX_VS_DESIGN_ENGINEER,
  UX_VS_DESIGNER,
  googleBand,
  uxLevelAnswer,
  uxVsDesignEngineerAnswer,
  uxVsDesignerAnswer,
  type GooglePost,
} from "@/lib/salary-ux-copy";

function postsLabel(count: number) {
  return `${count} ${count === 1 ? "post" : "posts"}`;
}

function moneyBand(min: number, max: number, count: number) {
  return `${formatMoney(min, "USD")}\u2013${formatMoney(max, "USD")} (${postsLabel(count)})`;
}

export function UxLevelSection({ date, levels }: { date: string; levels: Record<LevelKey, UsdSummary> }) {
  return (
    <section id={UX_LEVEL_SECTION.id} className="reveal mt-12" aria-labelledby={`${UX_LEVEL_SECTION.id}-heading`}>
      <SectionHeading id={`${UX_LEVEL_SECTION.id}-heading`} kicker={UX_LEVEL_SECTION.kicker} title={UX_LEVEL_SECTION.q} />
      <p className="mt-3 text-[15px] leading-7 text-fg-2">{uxLevelAnswer({ date, levels })}</p>
      <div className="card mt-5 max-w-full overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">UX engineer base salary by level</caption>
          <thead className="border-b border-line bg-chip/60 text-[12px] text-muted">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Level</th>
              <th scope="col" className="px-5 py-3 font-medium">Google posts ({GOOGLE_CHECKED})</th>
              <th scope="col" className="px-5 py-3 font-medium">Open posts on this board</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {UX_LEVEL_ORDER.map((level) => {
              const google = googleBand(level);
              const board = levels[level];
              return (
                <tr key={level} className="transition-colors hover:bg-chip/50">
                  <th scope="row" className="px-5 py-3.5 text-left font-medium">{UX_LEVEL_LABELS[level]}</th>
                  <td className="px-5 py-3.5 tabular text-fg-2">{google ? moneyBand(google.min, google.max, google.count) : "No open post"}</td>
                  <td className="px-5 py-3.5 tabular text-fg-2">{board ? moneyBand(board.min, board.max, board.count) : "None with pay"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm leading-7 text-muted">{UX_LEVEL_NOTE}</p>
    </section>
  );
}

export function UxCompareSections({
  date,
  ux,
  designEngineer,
}: {
  date: string;
  ux: UsdSummary;
  designEngineer: UsdSummary;
}) {
  return (
    <>
      <section id={UX_VS_DESIGNER.id} className="reveal mt-12" aria-labelledby={`${UX_VS_DESIGNER.id}-heading`}>
        <SectionHeading id={`${UX_VS_DESIGNER.id}-heading`} kicker={UX_VS_DESIGNER.kicker} title={UX_VS_DESIGNER.q} />
        <p className="mt-3 text-[15px] leading-7 text-fg-2">{uxVsDesignerAnswer()}</p>
        <p className="mt-3 text-[15px] leading-7 text-fg-2">
          The <Link href="/guides/ux-engineer" className="link">UX engineer guide</Link> covers the role, skills and tools.
        </p>
      </section>

      <section id={UX_VS_DESIGN_ENGINEER.id} className="reveal mt-12" aria-labelledby={`${UX_VS_DESIGN_ENGINEER.id}-heading`}>
        <SectionHeading id={`${UX_VS_DESIGN_ENGINEER.id}-heading`} kicker={UX_VS_DESIGN_ENGINEER.kicker} title={UX_VS_DESIGN_ENGINEER.q} />
        <p className="mt-3 text-[15px] leading-7 text-fg-2">{uxVsDesignEngineerAnswer({ date, ux, designEngineer })}</p>
        <p className="mt-3 text-[15px] leading-7 text-fg-2">
          See the <Link href="/salary" className="link">design engineer salary</Link> page for every title by level, or estimate a number with the{" "}
          <Link href="/tools/design-engineer-salary-calculator" className="link">salary calculator</Link>.
        </p>
      </section>
    </>
  );
}

function SourceItem({ post }: { post: GooglePost }) {
  return (
    <li className="px-5 py-3.5">
      <a href={post.url} className="link font-medium" rel="nofollow noopener" target="_blank">
        {post.title}
      </a>
      <span className="mt-0.5 block text-[13px] text-muted">
        {post.location} · {formatMoney(post.min, "USD")}–{formatMoney(post.max, "USD")} · {post.bonus}
      </span>
    </li>
  );
}

export function UxSourcesSection() {
  return (
    <section id="ux-engineer-salary-sources" className="reveal mt-12" aria-labelledby="ux-engineer-salary-sources-heading">
      <SectionHeading id="ux-engineer-salary-sources-heading" title="Sources" />
      <p className="mt-3 text-[15px] leading-7 text-fg-2">
        Google figures are the US base ranges printed on each post, read on {GOOGLE_CHECKED} from a{" "}
        <a href={GOOGLE_SEARCH_URL} className="link" rel="nofollow noopener" target="_blank">
          Google Careers search
        </a>{" "}
        for UX Engineer in the United States (6 posts).
      </p>
      <ul className="card mt-5 divide-y divide-line">
        {GOOGLE_UX_POSTS.map((post) => (
          <SourceItem key={post.url} post={post} />
        ))}
        {GOOGLE_DESIGNER_POSTS.map((post) => (
          <SourceItem key={post.url} post={post} />
        ))}
      </ul>
    </section>
  );
}
