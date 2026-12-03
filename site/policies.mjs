import { escapeHtml } from "@tanstack/highlight/core";
import { collectMarkdownHeadings } from "@tanstack/markdown/extensions/headings";
import { renderHtml } from "@tanstack/markdown/html";
import { parseMarkdown } from "@tanstack/markdown/parser";

/** @param {string} markdown */
export function renderPolicy(markdown) {
  const [, title, date, content] =
    /^# ([^\r\n]+) - Shikai\r?\n\r?\n\*\*Last updated:\*\* ([^\r\n]+)\r?\n\r?\n([\s\S]+)$/.exec(
      markdown,
    ) ?? [];
  if (!title || !date || !content)
    throw new Error("A Shikai policy is missing its title, date, or body.");

  const document = parseMarkdown(content);
  const childrenPrivacy = document.children.find(
    (block) => block.type === "heading" && block.id === "children-s-privacy",
  );
  if (childrenPrivacy?.type === "heading") childrenPrivacy.id = "childrens-privacy";
  const sections = collectMarkdownHeadings(document).filter(({ level }) => level === 2);
  if (sections.length === 0) throw new Error("A Shikai policy needs at least one section.");

  return {
    heading: `<header class="policy-heading"><h1>${escapeHtml(title)}</h1><p class="updated">Last updated: ${escapeHtml(date)}</p></header>`,
    contents: sections
      .map(({ id, text }) => `<li><a href="#${escapeHtml(id)}">${escapeHtml(text)}</a></li>`)
      .join(""),
    body: renderHtml(document),
  };
}
