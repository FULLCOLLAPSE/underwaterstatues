// Runs before the production build on Cloudflare only (CF_PAGES=1).
// Photos uploaded through the editor stay as full-size JPEGs in the repo;
// this scales copies down to 2000px wide so pages load fast. Originals in
// git are untouched — the resize only happens in the build container.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

if (!process.env.CF_PAGES) process.exit(0);

const MAX = 2000;
const dirs = ['public/images/journal', 'public/images/about'];

async function* walk(dir) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.jpe?g$/i.test(e.name)) yield p;
  }
}

for (const dir of dirs) {
  for await (const file of walk(dir)) {
    const input = await readFile(file);
    const img = sharp(input, { failOn: 'none' });
    const { width = 0 } = await img.metadata();
    const out = await img.rotate().resize({ width: Math.min(width, MAX), withoutEnlargement: true })
      .jpeg({ quality: 85, mozjpeg: true }).toBuffer();
    if (out.length < input.length) {
      await writeFile(file, out);
      console.log(`shrunk ${file}: ${(input.length / 1e6).toFixed(1)}MB → ${(out.length / 1e6).toFixed(1)}MB`);
    }
  }
}
