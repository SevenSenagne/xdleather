import type { ProductItem } from '../data/catalog';
import type { PageRoute } from '../types/routes';

export interface RouteSeoMeta {
  title: string;
  description: string;
  image: string;
  robots: string;
}

export const ROUTE_SEO: Record<PageRoute, RouteSeoMeta> = {
  '/': {
    title: 'XD Leather Accessories | Quiet Luxury, Cut to Endure',
    description:
      'XD Leather Accessories handcrafts full-grain South African leather bags, travel duffles, cardholders, and bespoke leather gifts in New Doornfontein, Johannesburg.',
    image: '/assets/fikile-polaroid.jpg',
    robots: 'index, follow',
  },
  '/shop': {
    title: 'Shop Handcrafted Leather Bags & Bundles | XD Leather Accessories',
    description:
      'Browse South African full-grain leather bags, travel duffles, cardholders, Bible covers, and curated sets handcrafted by XD Leather Accessories.',
    image: '/assets/hero-thandiwe-bag.jpg',
    robots: 'index, follow',
  },
  '/craft': {
    title: 'The Craft | Full-Grain Hide & Solid Brass | XD Leather Accessories',
    description:
      'Discover how XD Leather selects ethical South African full-grain cowhide, hand-cuts patterns, and finishes solid brass hardware in Johannesburg.',
    image: '/assets/cowhide-bg.jpg',
    robots: 'index, follow',
  },
  '/maker': {
    title: 'The Maker | Xolelwa Dwadwa & Johannesburg Atelier | XD Leather',
    description:
      'Meet founder Xolelwa Dwadwa and explore our Proudly South African leathercraft studio at 10 Van Beek Street, New Doornfontein, Johannesburg.',
    image: '/assets/product-thandiwe-lifestyle.jpg',
    robots: 'index, follow',
  },
  '/bespoke': {
    title: 'Bespoke Leather Commissions & Debossing | XD Leather Accessories',
    description:
      'Commission custom blind-debossed initials, signature leather shades, and executive corporate leather gift sets made to order in Johannesburg.',
    image: '/assets/hero-journal-cover.jpg',
    robots: 'index, follow',
  },
  '/stories': {
    title: 'Client Stories & Reviews (4.9 Stars) | XD Leather Accessories',
    description:
      'Read why repeat collectors, travelers, and executives across South Africa rate XD Leather Accessories 4.9 stars.',
    image: '/assets/bundle-homegoing-travel.jpg',
    robots: 'index, follow',
  },
  '/admin': {
    title: 'Atelier Owner Portal | XD Leather Accessories',
    description: 'Private owner management portal for XD Leather Accessories.',
    image: '/assets/xd-crest.jpg',
    robots: 'noindex, nofollow',
  },
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function buildLocalBusinessSchema(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: 'XD Leather Accessories',
    description:
      'Handcrafted South African full-grain leather bags, travel sets, cardholders, and bespoke commissions.',
    url: `${origin}/`,
    logo: `${origin}/assets/xd-crest.jpg`,
    image: `${origin}/assets/fikile-polaroid.jpg`,
    telephone: '+27762436712',
    email: 'atelier@xdleather.co.za',
    priceRange: 'R280 - R2800',
    founder: {
      '@type': 'Person',
      name: 'Xolelwa Dwadwa',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: '10 Van Beek Street, New Doornfontein',
      addressLocality: 'Johannesburg',
      postalCode: '2094',
      addressCountry: 'ZA',
    },
    sameAs: [
      'https://www.instagram.com/xd_leatheraccessories/',
      'https://www.facebook.com/XDLeather/',
      'https://www.tiktok.com/@xd_leather',
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: '48',
    },
  };
}

export function applyPageSeo(
  route: PageRoute,
  selectedProduct?: ProductItem | null,
  catalogProducts: ProductItem[] = []
) {
  const origin = window.location.origin;
  const baseMeta = ROUTE_SEO[route] || ROUTE_SEO['/'];

  const title = selectedProduct
    ? `${selectedProduct.name} (${selectedProduct.priceDisplay}) | XD Leather Accessories`
    : baseMeta.title;
  const description = selectedProduct
    ? selectedProduct.description
    : baseMeta.description;
  const imagePath = selectedProduct ? selectedProduct.image : baseMeta.image;
  const imageUrl = imagePath.startsWith('http') ? imagePath : `${origin}${imagePath}`;
  const canonicalUrl = route === '/' ? `${origin}/` : `${origin}${route}`;

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', selectedProduct ? 'index, follow' : baseMeta.robots);
  upsertCanonical(canonicalUrl);

  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', imageUrl);
  upsertMeta('property', 'og:type', selectedProduct ? 'product' : 'website');

  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', imageUrl);

  let jsonLdData: unknown = buildLocalBusinessSchema(origin);

  if (selectedProduct) {
    jsonLdData = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: selectedProduct.name,
      description: selectedProduct.description,
      image: imageUrl,
      brand: {
        '@type': 'Brand',
        name: 'XD Leather Accessories',
      },
      category: selectedProduct.category,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'ZAR',
        price: selectedProduct.price,
        availability: 'https://schema.org/InStock',
        url: canonicalUrl,
      },
    };
  } else if (route === '/shop' && catalogProducts.length > 0) {
    jsonLdData = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Shop XD Leather Accessories',
      url: canonicalUrl,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: catalogProducts.slice(0, 16).map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Product',
            name: item.name,
            image: item.image.startsWith('http') ? item.image : `${origin}${item.image}`,
            offers: {
              '@type': 'Offer',
              priceCurrency: 'ZAR',
              price: item.price,
            },
          },
        })),
      },
    };
  }

  let scriptEl = document.getElementById('xd-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'xd-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(jsonLdData);
}
