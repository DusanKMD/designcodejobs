import sanitizeHtml from "sanitize-html";

function decodeHtmlEntitiesOnce(value: string) {
  return value
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCharCode(Number(n)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&mdash;/gi, "\u2014")
    .replace(/&ndash;/gi, "\u2013")
    .replace(/&amp;/gi, "&");
}

/** Decode entities until the string stops changing. Greenhouse content is escaped twice, so one pass leaves `&mdash;`. */
export function decodeHtmlEntities(value: string) {
  if (!value || !value.includes("&")) return value;
  let current = value;
  for (let pass = 0; pass < 5; pass += 1) {
    const next = decodeHtmlEntitiesOnce(current);
    if (next === current) return current;
    current = next;
  }
  return current;
}

export function stripTags(html: string) {
  const decoded = decodeHtmlEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h\d|tr|blockquote|section|ul|ol|table)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  return decodeHtmlEntities(decoded)
    .replace(/&nbsp;/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/**
 * Shift heading levels so the highest one in the description becomes `top`.
 * The job page renders the description under its own h2, so employer h4s or
 * h2s would otherwise skip or collide with the page outline.
 */
export function normalizeHeadings(html: string, top = 3) {
  const levels = [...html.matchAll(/<h([1-6])\b/gi)].map((match) => Number(match[1]));
  if (!levels.length) return html;
  const offset = top - Math.min(...levels);
  if (offset === 0) return html;
  return html.replace(/<(\/?)h([1-6])\b/gi, (_, slash: string, level: string) => {
    const next = Math.min(6, Math.max(1, Number(level) + offset));
    return `<${slash}h${next}`;
  });
}

export function sanitizeJobHtml(html: string) {
  const decoded = decodeHtmlEntities(html || "");
  return sanitizeHtml(decoded, {
    allowedTags: [
      "p",
      "br",
      "ul",
      "ol",
      "li",
      "strong",
      "b",
      "em",
      "i",
      "a",
      "h2",
      "h3",
      "h4",
      "blockquote",
      "code",
      "pre",
      "div",
      "span",
      "hr",
    ],
    allowedAttributes: {
      a: ["href", "rel", "target"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      h1: "h2",
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          href: attribs.href || "",
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
    },
    disallowedTagsMode: "discard",
  }).trim();
}
