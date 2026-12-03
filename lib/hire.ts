/**
 * Copy and dated data for /hire-design-engineers.
 * Every figure is employer-posted and was read on the date stated next to it.
 * Pay rows: software design engineer postings on this board, 3 December 2026
 * (Supabase jobs table, status active). Three Oura hardware postings that match
 * the title (packaging, antenna, product hardware) are left out.
 * Skill counts: 22 distinct software design engineer roles from 392 public
 * Greenhouse, Lever, and Ashby boards, 1 December 2026 (same dataset as
 * /guides/design-engineer-resume).
 */

export const HIRE_PATH = "/hire-design-engineers";
export const HIRE_TITLE = "Hire design engineers: skills, posted pay and where to post";
export const HIRE_DESCRIPTION =
  "How to hire a software design engineer: what the role does, skills to screen for, pay from 18 live job posts, and a job post outline. Post a role for $129.";
export const HIRE_H1 = "How to hire a design engineer";
export const HIRE_PUBLISHED = "2026-12-03";
export const HIRE_DATA_DATE = "3 December 2026";

export const HIRE_LEDE =
  "To hire a design engineer, post a software role that names the product surface, the stack, and the level, and publish the pay. Then screen on shipped work: interfaces the candidate designed and built in code. On 3 December 2026, 18 of 27 live software design engineer postings on this board showed a yearly base range.";

export const HIRE_INTRO =
  "This page is for founders, design leads, and recruiters hiring a software design engineer: a person who designs product interfaces and writes the frontend code that ships them. It is not about mechanical, hardware, or chip design engineering, which share the title and fill most search results for it.";

export const HIRE_STATS = [
  { label: "Median posted midpoint (USD)", value: "$219,500" },
  { label: "Posted USD range", value: "$140k–$300k" },
  { label: "Postings with pay", value: "18 of 27" },
  { label: "Fully remote", value: "11 of 27" },
];

/** Answer-first sections. q is the H2, a is the 40–60 word answer shown right under it. */
export const HIRE_SECTIONS = {
  role: {
    id: "what-does-a-design-engineer-do",
    q: "What does a design engineer do?",
    a: "A design engineer designs product interfaces and builds them in production code. The same person takes a screen from a Figma exploration to a working prototype to the shipped component, and owns the details in between: states, motion, accessibility, and how the work fits the design system.",
  },
  skills: {
    id: "which-skills-should-you-screen-for",
    q: "Which skills should you screen for?",
    a: "Screen for the stack your team ships with and for design judgment shown in code. On 1 December 2026, React appeared in 18 of 22 software design engineer roles on public job boards, TypeScript in 17, Figma in 13, design systems in 12, and a portfolio request in 11. Ask for a link to something that runs.",
  },
  pay: {
    id: "what-do-teams-pay-design-engineers",
    q: "What do teams pay design engineers?",
    a: "On 3 December 2026, software design engineer postings on this board that published a yearly USD base ranged from $140,000 to $300,000. Across 9 distinct US roles, the median range midpoint was $219,500. The two staff roles posted $240,000–$300,000 and $250,000–$295,000. These are employer-written base ranges, not estimates, and they exclude equity.",
  },
  where: {
    id: "where-should-you-post-a-design-engineer-job",
    q: "Where should you post a design engineer job?",
    a: "Post where designers who code already look, and write the post so it reads as a software role. On 3 December 2026, the top Google results for “hire design engineers” were mostly freelance marketplaces and general job boards. A specialist board, your careers page, and LinkedIn can all run at once.",
  },
  jd: {
    id: "what-should-a-design-engineer-job-description-include",
    q: "What should a design engineer job description include?",
    a: "A design engineer job description should name the product surface, what the person will ship first, the stack, the proof you want to see, the level, a yearly base range for each location, and the workplace. Leave mechanical, hardware, and chip language out, or those applicants will apply.",
  },
} as const;

export const ROLE_DETAIL = [
  "Employers describe the job in those terms. Notion wants someone who can “take an idea from a rough sketch to a working prototype to a beautifully finished experience.” Baseten asks for the “Ability to move from Figma into code and own the final result in production.” The hire replaces a handoff, not a designer or a frontend engineer.",
  "Decide which seat you are filling before you write the post, because it changes the stack you ask for. The live board on 3 December 2026 had three kinds: product seats (Ashby, Warp, tldraw), brand and marketing web seats (Baseten’s Brand Team, Perplexity’s Growth & Marketing, WorkOS Web, Granola Web & Brand, Notion.com), and design infrastructure seats (Brex’s Design Infrastructure team). Brand seats lean on motion: Perplexity names “GSAP, Motion, Web Animations API.” System seats lean on tokens and documentation: in the 1 December postings, Brex, ClickHouse, and WRITER all name Storybook.",
];

/** 1 December 2026, 22 distinct software design engineer roles. Same counts as the resume guide. */
export const SKILL_ROWS = [
  { skill: "React", roles: 18, examples: "Ashby, Granola, Notion, WRITER" },
  { skill: "TypeScript", roles: 17, examples: "Brex, Cloudflare, Palantir, tldraw" },
  { skill: "Figma", roles: 13, examples: "Baseten, Perplexity, Warp, WorkOS" },
  { skill: "Design systems", roles: 12, examples: "ClickHouse, LiveKit, Samsara, WRITER" },
  { skill: "Portfolio", roles: 11, examples: "Lovable, Samsara, tldraw, WorkOS" },
  { skill: "Prototyping", roles: 11, examples: "Brex, IDEO, Notion, Warp" },
  { skill: "CSS", roles: 10, examples: "Ashby, ClickHouse, Notion, Warp" },
  { skill: "Motion or animation", roles: 10, examples: "Baseten, Lovable, Perplexity, WRITER" },
  { skill: "Accessibility", roles: 9, examples: "ClickHouse, Notion, Palantir, WorkOS" },
  { skill: "Tailwind", roles: 6, examples: "Granola, Lovable, Perplexity, WorkOS" },
];

export const SKILLS_DETAIL =
  "Years matter less than the work. Only 8 of the 22 roles stated a minimum in years, from 2+ at Ashby and Warp to 10+ at Lovable, and only 2 mentioned a degree. None had junior in the title. Brex’s posting says, “We look at the work before the résumé.” Samsara’s says, “We cannot consider applications without a portfolio at this time.”";

export const SCREEN_STEPS = [
  { title: "A shipped interface with a link", body: "Ask for one piece of work they designed and built, live or in a recording. A Figma file alone shows half the job; a repo alone shows the other half." },
  { title: "A walkthrough of the code", body: "Have them explain the component: its states, how it uses the design system’s tokens, and what they would change. This shows whether the design decisions survived the build." },
  { title: "A decision they made", body: "Ask what they cut, what they argued for, and why. A design engineer should own design calls, not only implement them." },
  { title: "Craft that users never see", body: "Keyboard support, screen-reader labels, loading and empty states, and performance on a slow device. Postings name accessibility in 9 of 22 roles." },
];

/** 3 December 2026. Yearly base exactly as posted. Brex posts the same range for San Francisco, New York, and Seattle. */
export const PAY_ROWS_USD = [
  { company: "Warp", role: "Design Engineer", workplace: "On-site", range: "$140,000–$230,000" },
  { company: "WRITER", role: "Design engineer (US)", workplace: "Hybrid", range: "$143,000–$234,000" },
  { company: "WorkOS", role: "Design Engineer, Web", workplace: "Remote", range: "$170,000–$220,000" },
  { company: "Perplexity", role: "Design Engineer, Growth & Marketing", workplace: "On-site", range: "$180,000–$300,000" },
  { company: "Cloudflare", role: "Senior Design Engineer", workplace: "Hybrid", range: "$185,000–$254,000" },
  { company: "Baseten", role: "Design Engineer (Brand Team)", workplace: "Hybrid", range: "$190,000–$240,000" },
  { company: "Ashby", role: "Design Engineer, Americas", workplace: "Remote", range: "$210,000–$250,000" },
  { company: "Brex", role: "Staff Design Engineer, Design Infrastructure", workplace: "On-site", range: "$240,000–$300,000" },
  { company: "Ashby", role: "Staff Design Engineer, Americas", workplace: "Remote", range: "$250,000–$295,000" },
];

export const PAY_ROWS_OTHER = [
  { company: "Granola", role: "Design Engineer", workplace: "On-site, London", range: "£100,000–£130,000" },
  { company: "Ashby", role: "Design Engineer, UK", workplace: "Remote", range: "£123,000–£149,000" },
  { company: "Ashby", role: "Staff Design Engineer, UK", workplace: "Remote", range: "£151,000–£184,000" },
  { company: "Ashby", role: "Design Engineer, EU", workplace: "Remote", range: "€119,000–€145,000" },
  { company: "Ashby", role: "Staff Design Engineer, EU", workplace: "Remote", range: "€154,000–€188,000" },
  { company: "Ashby", role: "Design Engineer, Canada", workplace: "Remote", range: "CA$210,000–CA$248,000" },
  { company: "Ashby", role: "Staff Design Engineer, Canada", workplace: "Remote", range: "CA$256,000–CA$300,000" },
];

export const PAY_DETAIL = [
  "Location moves the number more than the title does. Ashby posts the same Design Engineer role at $210,000–$250,000 in the US, CA$210,000–CA$248,000 in Canada, £123,000–£149,000 in the UK, and €119,000–€145,000 in the EU. Each currency stays as posted; nothing here is converted.",
  "Publishing pay is the norm, not the exception. 18 of the 27 software design engineer postings on the board showed a yearly base range, from 9 of the 15 employers hiring for the title. The other 9 postings showed none.",
];

/** 3 December 2026. Ranges as written on the employer's posting. */
export const ADJACENT_PAY = [
  { family: "UX engineer", href: "/salary/ux-engineer", rows: [
    { company: "Pinterest", role: "Sr. UX Engineer", range: "$155,584–$320,320" },
    { company: "Reddit", role: "Principal UX Engineer, Ads", range: "$245,800–$344,100" },
  ] },
  { family: "Design systems engineer", href: "/salary/design-systems-engineer", rows: [
    { company: "LangChain", role: "Senior Frontend Platform Engineer, Design Systems", range: "$180,000–$240,000" },
    { company: "Ramp", role: "Senior Design Systems Engineer", range: "$188,000–$259,250" },
    { company: "Mercury", role: "Senior Frontend Engineer, Design Systems", range: "$200,700–$250,900" },
    { company: "Reddit", role: "Staff Software Engineer, Android Design System", range: "$217,000–$303,900" },
  ] },
  { family: "Creative technologist", href: "/guides/creative-technologist", rows: [
    { company: "Stability AI", role: "Creative Technologist, Audio", range: "$122,850–$175,500" },
    { company: "OpusClip", role: "Lead Creative Technologist", range: "$195,000–$280,000" },
  ] },
];

export const WHERE_DETAIL = [
  "The title is the problem. “Design engineer” also means mechanical, electrical, and chip work, so a general board shows your post next to CAD roles and sends you applicants from them. A board that lists only software design roles keeps the audience narrow: designers who code, UX engineers, design technologists, and design systems engineers.",
  "Decide on remote before you post. On 3 December 2026, 11 of the 27 software design engineer postings on this board were fully remote, 6 were hybrid, and 10 were on-site. Remote roles also appear on the remote design engineer jobs page; hybrid roles do not.",
];

export const JD_OUTLINE = [
  { title: "Title", body: "“Design Engineer” plus the surface, such as Web, Brand, or Design Infrastructure. Add the level if it is set." },
  { title: "The surface and the team", body: "One paragraph on the product area, who the person works with, and who they report to." },
  { title: "What they will ship first", body: "Two or three concrete things from the first months: a flow, a site, a component set." },
  { title: "Stack", body: "Framework, language, styling, design tool, and design system, written out in plain text." },
  { title: "Proof you want to see", body: "Portfolio, live work, GitHub, or a recording. Say which you accept." },
  { title: "Level and scope", body: "Whether the person implements a system or sets one, and how much they decide alone." },
  { title: "Pay", body: "A yearly base range for each location you hire in, in that location’s currency." },
  { title: "Workplace and time zones", body: "Remote, hybrid, or on-site, with the countries or time zones you can employ in." },
  { title: "Process", body: "The interview steps, including any take-home or paid exercise, and roughly how long it takes." },
];

export const HIRE_FAQS = [
  {
    q: "Is a design engineer the same as a frontend engineer?",
    a: "No. Both write the same React and TypeScript; the difference is who makes the design call. A frontend engineer usually builds from a designer’s spec and owns more of the platform: data, state, and scale. A design engineer is hired to decide how the interface looks, moves, and feels, then ship it.",
  },
  {
    q: "What level should a first design engineer be?",
    a: "Most teams hire experienced people for the title. None of the 22 software design engineer roles open on 1 December 2026 had junior in the title, and the stated minimums ran from 2+ years at Ashby and Warp to 10+ at Lovable. A first hire usually sets patterns others follow, which favors someone who has shipped a system before.",
  },
  {
    q: "Should you publish the salary range?",
    a: "Yes, if you have decided it. 18 of the 27 software design engineer postings on this board on 3 December 2026 showed a yearly base range, so a post without one stands out for the wrong reason. Publish base pay for each location and currency you hire in. Equity can be described separately.",
  },
  {
    q: "Do design engineers need a degree?",
    a: "Rarely, by the postings. Only 2 of 22 software design engineer roles on 1 December 2026 mentioned a degree, and Samsara accepts equivalent practical experience. Employers ask for a portfolio far more often: 11 of the 22 roles named one.",
  },
  {
    q: "Should a design engineer role be remote?",
    a: "It can be. On 3 December 2026, 11 of 27 software design engineer postings on this board were fully remote, including Ashby, WorkOS, and Restream. Remote widens the pool but changes the paperwork: say which countries or time zones you can employ in.",
  },
  {
    q: "How much does it cost to post a design engineer job here?",
    a: "A post costs $129 for 30 days, paid once, with no subscription. Featured placement is $99 more and highlights the role above the open list for the same 30 days. The role goes live after payment is confirmed, usually within a minute, and the apply button sends candidates to your own ATS or careers page.",
  },
];
