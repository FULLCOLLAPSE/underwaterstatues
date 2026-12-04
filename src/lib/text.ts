// Plain-text paragraphs from an entry's markdown, for excerpts and meta descriptions.
// Skips headings, images and HTML blocks (photo carousels, wrapped images) and strips
// any stray tags or markdown so raw code can never show up in an excerpt.
export function proseParagraphs(body = ''): string[] {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p && !/^(#|!\[|<|>|\||```)/.test(p))
    .map((p) =>
      p
        .replace(/<[^>]*>/g, '')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[*_`]+/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter(Boolean);
}
