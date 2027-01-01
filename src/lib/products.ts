// Products come from Shopify's public Storefront API at build time (no key needed).
// If it is unreachable (store not open yet, no products, network), the
// placeholders below keep the site building — nothing on the site hard-depends on it.

export interface Product {
  permalink: string;   // the join key shared with journal entries
  name: string;
  price: number;
  priceLabel: string;
  image: string;
  url: string;
  soldOut: boolean;
}

// Only used here, while the site builds. Visitors never see this address.
const SHOPIFY_API = 'https://underwaterstatues.myshopify.com/api/2026-10/graphql.json';
export const STORE_URL = 'https://store.underwaterstatues.com';

const PLACEHOLDERS: Product[] = [
  { permalink: 'knurled-thumbscrew-38', name: 'Knurled Thumbscrew 3/8', price: 36, image: '/images/products/knurled-thumbscrew-38.png' },
  { permalink: 'hollyland-adapter',     name: 'Hollyland Adapter',      price: 28, image: '/images/products/hollyland-adapter.png' },
  { permalink: 'cable-lock-b',          name: 'Cable Lock B',           price: 42, image: '/images/products/cable-lock-b.png' },
  { permalink: 'laptop-bracket',        name: 'Laptop Bracket',         price: 19, image: '/images/products/laptop-bracket.png' },
].map(finish);

function finish(p: { permalink: string; name: string; price: number; image: string; soldOut?: boolean }): Product {
  return {
    ...p,
    soldOut: p.soldOut ?? false,
    priceLabel: p.soldOut ? 'Sold out' : `$${Number.isInteger(p.price) ? p.price : p.price.toFixed(2)}`,
    url: `${STORE_URL}/products/${p.permalink}`,
  };
}

// Newest first. Photos come back as JPG.
const QUERY = `{
  products(first: 50, sortKey: CREATED_AT, reverse: true) {
    nodes {
      handle
      title
      availableForSale
      priceRange { minVariantPrice { amount } }
      featuredImage { url(transform: { maxWidth: 1600, preferredContentType: JPG }) }
    }
  }
}`;

let cache: Product[] | null = null;

export async function getProducts(): Promise<Product[]> {
  if (cache) return cache;
  try {
    const res = await fetch(SHOPIFY_API, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ query: QUERY }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Shopify ${res.status}`);
    const json = (await res.json()) as any;
    if (json.errors?.length) throw new Error(`Shopify: ${json.errors[0].message}`);
    const live: Product[] = json.data.products.nodes
      .map((p: any) =>
        finish({
          permalink: p.handle,
          name: p.title,
          price: Number(p.priceRange.minVariantPrice.amount),
          image: p.featuredImage?.url ?? '',
          soldOut: !p.availableForSale,
        }),
      )
      .filter((p: Product) => p.image);
    if (live.length === 0) throw new Error('feed empty');
    cache = live;
    console.log(`[products] ${live.length} from Shopify`);
  } catch (e) {
    console.warn(`[products] using placeholders — ${(e as Error).message}`);
    cache = PLACEHOLDERS;
  }
  return cache;
}

export async function getProduct(permalink: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.permalink === permalink);
}
