# Underwater Statues

Static site for underwaterstatues.com, built with Astro and deployed by Cloudflare Pages on every push to `main`.
The store lives on Shopify at store.underwaterstatues.com; products on the homepage come from its public Storefront API at build time.
The store theme is on the `shopify-theme` branch of this repo.

- `content/journal/*.md` — journal entries (file name = URL slug = Shopify product handle when about a product)
- `content/faq/*.md` — contact-page FAQ, ordered by file name
- `public/images/` — journal photos and placeholder product renders
- `src/` — the site

```
npm install
npm run dev
```
