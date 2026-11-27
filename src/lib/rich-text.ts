// Plain-text formatting used for job descriptions and company profiles.

export type Block = { type: "p"; text: string } | { type: "ul"; items: string[] } | { type: "h"; text: string };

/**
 * Turns plain text from forms into readable blocks without allowing HTML:
 * lines starting with "-" or "•" become bullet lists, a line ending with ":" becomes a small heading.
 */
export function parseRichText(text: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of text.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) {
      blocks.push({ type: "p", text: "" });
      continue;
    }
    const bullet = line.match(/^[-•*]\s+(.*)$/);
    const last = blocks[blocks.length - 1];
    if (bullet) {
      if (last?.type === "ul") last.items.push(bullet[1]);
      else blocks.push({ type: "ul", items: [bullet[1]] });
    } else if (line.endsWith(":") && line.length <= 60) {
      blocks.push({ type: "h", text: line.slice(0, -1) });
    } else if (last?.type === "p" && last.text) {
      last.text += `\n${line}`;
    } else {
      blocks.push({ type: "p", text: line });
    }
  }
  return blocks.filter((block) => block.type !== "p" || block.text);
}
