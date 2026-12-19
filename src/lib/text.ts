// Plain-text paragraphs from an entry's markdown, for excerpts and meta descriptions.
// Skips headings, images and HTML blocks (photo carousels, wrapped images) and strips
// any stray tags or markdown so raw code can never show up in an excerpt.
const LIST = /^\s*(?:(\d+)[.)]|[-*+])\s+/;

function plain(p: string): string {
  return p
        .replace(/<[^>]*>/g, '')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[*_`]+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function textBlocks(body = ''): string[] {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p && !/^(#|!\[|<|>|\||```)/.test(p));
}

export function proseParagraphs(body = ''): string[] {
  return textBlocks(body).filter((p) => !LIST.test(p)).map(plain).filter(Boolean);
}

// Paragraphs and lists, in order, for the journal page previews. Consecutive list
// blocks (a "loose" list with blank lines between items) join into one list.
export type Block = { type: 'p'; text: string } | { type: 'ol' | 'ul'; items: string[]; start?: number };
export function previewBlocks(body = ''): Block[] {
  const out: Block[] = [];
  for (const raw of textBlocks(body)) {
    const m = raw.match(LIST);
    if (!m) {
      const text = plain(raw);
      if (text) out.push({ type: 'p', text });
      continue;
    }
    const type = m[1] ? 'ol' : 'ul';
    const items: string[] = [];
    for (const line of raw.split('\n')) {
      if (LIST.test(line)) items.push(line.replace(LIST, ''));
      else if (items.length) items[items.length - 1] += ' ' + line;
    }
    const clean = items.map(plain).filter(Boolean);
    const prev = out[out.length - 1];
    if (prev && prev.type === type) prev.items.push(...clean);
    else out.push({ type, items: clean, start: m[1] && m[1] !== '1' ? Number(m[1]) : undefined });
  }
  return out;
}
