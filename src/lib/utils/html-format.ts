const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

/**
 * Lightweight, dependency-free HTML pretty-printer for the note HTML editor.
 */
export function formatHtml(raw: string): string {
  const input = raw.trim();
  if (!input) return "";

  const tokens = input
    .replace(/>\s+</g, "><")
    .match(/(<!--[\s\S]*?-->|<\/?[^>]+>|[^<]+)/g);

  if (!tokens) return input;

  let indent = 0;
  const lines: string[] = [];

  for (const rawToken of tokens) {
    const token = rawToken.trim();
    if (!token) continue;

    if (token.startsWith("<!--")) {
      lines.push(`${"  ".repeat(indent)}${token}`);
      continue;
    }

    if (token.startsWith("</")) {
      indent = Math.max(0, indent - 1);
      lines.push(`${"  ".repeat(indent)}${token}`);
      continue;
    }

    if (token.startsWith("<")) {
      const tagMatch = token.match(/^<([a-zA-Z0-9-]+)/);
      const tagName = tagMatch?.[1]?.toLowerCase() ?? "";
      const isSelfClosing =
        token.endsWith("/>") || VOID_TAGS.has(tagName);
      lines.push(`${"  ".repeat(indent)}${token}`);
      if (!isSelfClosing && tagName) {
        indent += 1;
      }
      continue;
    }

    lines.push(`${"  ".repeat(indent)}${token}`);
  }

  return lines.join("\n");
}

/**
 * Detects HTML constructs (inline styles, classes, divs, sections, spans)
 * that Tiptap's Visual mode would strip when parsing back into ProseMirror.
 */
export function hasCustomHtmlStyling(html: string): boolean {
  if (!html) return false;
  return (
    /\sstyle\s*=/i.test(html) ||
    /\sclass\s*=/i.test(html) ||
    /<\s*(div|section|article|aside|header|footer|span|mark|details|summary|figure|figcaption)\b/i.test(
      html
    )
  );
}

export interface HtmlSnippet {
  id: string;
  label: string;
  description: string;
  html: string;
}

export const HTML_NOTE_SNIPPETS: HtmlSnippet[] = [
  {
    id: "key-concept",
    label: "Key Concept Box",
    description: "Green highlight card for core definitions",
    html: `<div style="background:#ecfdf5; border-left:4px solid #15803d; padding:14px 16px; border-radius:8px; margin:14px 0;">
  <p style="margin:0 0 6px 0; font-weight:700; color:#14532d;">Key Concept</p>
  <p style="margin:0; color:#1e293b;">Write your main idea or definition clearly here.</p>
</div>`,
  },
  {
    id: "formula-box",
    label: "Formula Card",
    description: "Centered dark-bordered box for equations",
    html: `<div style="background:#f8fafc; border:1px solid #cbd5e1; padding:16px; border-radius:10px; text-align:center; margin:14px 0;">
  <p style="margin:0 0 4px 0; font-size:12px; text-transform:uppercase; letter-spacing:0.05em; color:#64748b; font-weight:600;">Formula</p>
  <p style="margin:0; font-size:20px; font-weight:700; color:#0f172a;">F = m × a</p>
  <p style="margin:6px 0 0 0; font-size:13px; color:#475569;">Where F = Force (N), m = Mass (kg), a = Acceleration (m s⁻²)</p>
</div>`,
  },
  {
    id: "exam-tip",
    label: "Exam Tip Box",
    description: "Amber warning box for common A/L mistakes",
    html: `<div style="background:#fffbeb; border:1px solid #fcd34d; border-left:4px solid #d97706; padding:14px 16px; border-radius:8px; margin:14px 0;">
  <p style="margin:0 0 6px 0; font-weight:700; color:#92400e;">Exam Tip</p>
  <p style="margin:0; color:#78350f;">Highlight a frequent exam trap or unit conversion reminder here.</p>
</div>`,
  },
  {
    id: "two-column-summary",
    label: "Comparison Cards",
    description: "Side-by-side summary table",
    html: `<table style="width:100%; border-collapse:collapse; margin:14px 0;">
  <thead>
    <tr>
      <th style="background:#15803d; color:#ffffff; padding:10px 12px; border:1px solid #15803d; text-align:left;">Feature</th>
      <th style="background:#15803d; color:#ffffff; padding:10px 12px; border:1px solid #15803d; text-align:left;">Concept A</th>
      <th style="background:#15803d; color:#ffffff; padding:10px 12px; border:1px solid #15803d; text-align:left;">Concept B</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:10px 12px; border:1px solid #cbd5e1; font-weight:600;">Definition</td>
      <td style="padding:10px 12px; border:1px solid #cbd5e1;">Description A</td>
      <td style="padding:10px 12px; border:1px solid #cbd5e1;">Description B</td>
    </tr>
    <tr style="background:#f8fafc;">
      <td style="padding:10px 12px; border:1px solid #cbd5e1; font-weight:600;">Example</td>
      <td style="padding:10px 12px; border:1px solid #cbd5e1;">Example A</td>
      <td style="padding:10px 12px; border:1px solid #cbd5e1;">Example B</td>
    </tr>
  </tbody>
</table>`,
  },
  {
    id: "summary-banner",
    label: "Lesson Header Banner",
    description: "Clean title banner for the top of a note",
    html: `<div style="background:#0f172a; color:#ffffff; padding:18px 20px; border-radius:10px; margin-bottom:16px;">
  <p style="margin:0 0 4px 0; font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:#86efac; font-weight:600;">Unit Summary</p>
  <h2 style="margin:0; font-size:20px; font-weight:700; color:#ffffff;">Topic Title Goes Here</h2>
  <p style="margin:6px 0 0 0; font-size:13px; color:#cbd5e1;">Short introduction covering the key learning outcomes.</p>
</div>`,
  },
];
