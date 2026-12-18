import React, { useMemo, useState } from 'react';
import { Eye, Plus } from 'lucide-react';
import { SplitEditorialShowcase, type SplitChapter } from '../components/SplitEditorialShowcase';
import {
  FIKILE_PRODUCT,
  HERO_SLIDER_PRODUCTS,
  type ProductCategory,
} from '../data/catalog';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import type { PageRoute } from '../types/routes';

interface ShopPageProps {
  onNavigate: (route: PageRoute) => void;
}

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Bags',
  'Travel',
  'Small Goods',
  'Stationery',
  'Bundles',
];

export const ShopPage: React.FC<ShopPageProps> = ({ onNavigate }) => {
  const { addToCart, openProductModal } = useCart();
  const { activeProducts, bundles } = useStore();
  const [activeCategory, setActiveCategory] = useState<'All' | ProductCategory>('All');

  const thandiwe =
    activeProducts.find((p) => p.id === 'thandiwe-bucket') || HERO_SLIDER_PRODUCTS[0];
  const homegoing = bundles.find((p) => p.id === 'bundle-homegoing') || activeProducts[0];
  const sebenza = bundles.find((p) => p.id === 'bundle-sebenza') || activeProducts[0];
  const fikile = activeProducts.find((p) => p.id === 'fikile-crossbody') || FIKILE_PRODUCT;

  const chapters: SplitChapter[] = useMemo(
    () => [
      {
        index: '01',
        leftLabel: 'THANDIWE',
        leftImage: thandiwe.image,
        leftImageWhiteBg: true,
        rightImage: '/assets/product-thandiwe-lifestyle.jpg',
        cardTitle: 'THANDIWE RING TOTE',
        cardMeta: thandiwe.priceDisplay,
        paragraphs: [
          'Structured Chicago Green cowhide and twin solid brass rings keep your workday composed without soft tote collapse.',
        ],
        cta: {
          label: 'Add to Bag',
          onClick: () => addToCart(thandiwe),
          secondaryLabel: 'Inspect Piece',
          onSecondaryClick: () => openProductModal(thandiwe),
        },
      },
      {
        index: '02',
        leftLabel: 'HOMEGOING',
        leftImage: '/assets/bundle-homegoing-passport.jpg',
        rightImage: '/assets/bundle-homegoing-travel.jpg',
        cardTitle: 'HOMEGOING TRAVEL SET',
        cardMeta: homegoing.priceDisplay,
        paragraphs: [
          'Pair our two-toned weekender, Isishweshwe-lined toiletry case, and passport sleeve to travel organized from departure to arrival.',
        ],
        cta: {
          label: 'Add Set',
          onClick: () => addToCart(homegoing),
          secondaryLabel: 'Inspect Set',
          onSecondaryClick: () => openProductModal(homegoing),
        },
      },
      {
        index: '03',
        leftLabel: 'FIKILE',
        leftImage: '/assets/fikile-polaroid.jpg',
        rightImage: '/assets/product-mmathapelo.jpg',
        cardTitle: 'FIKILE CROSSBODY',
        cardMeta: fikile.priceDisplay,
        paragraphs: [
          'Clean geometry and a detachable chain move seamlessly from morning meetings to evening dinners in Classic Black or Arrived Coral Red.',
        ],
        cta: {
          label: 'Shop Classic Black',
          onClick: () => addToCart(fikile, 'Classic Black'),
          secondaryLabel: 'View Shades',
          onSecondaryClick: () => openProductModal(fikile),
        },
      },
      {
        index: '04',
        leftLabel: 'SEBENZA',
        leftImage: '/assets/product-laptop-bag.jpg',
        rightImage: '/assets/bundle-sebenza-backpack.jpg',
        cardTitle: 'SEBENZA WORK BUNDLE',
        cardMeta: sebenza.priceDisplay,
        paragraphs: [
          'Protect your studio essentials with a pull-up cowhide backpack, laptop sleeve, and matching desk mousepad.',
        ],
        cta: {
          label: 'Add Work Set',
          onClick: () => addToCart(sebenza),
          secondaryLabel: 'Inspect Set',
          onSecondaryClick: () => openProductModal(sebenza),
        },
      },
    ],
    [addToCart, fikile, homegoing, openProductModal, sebenza, thandiwe]
  );

  const filteredProducts =
    activeCategory === 'All'
      ? activeProducts
      : activeProducts.filter((p) => p.category === activeCategory);

  return (
    <SplitEditorialShowcase
      pageTitle="Shop the Atelier"
      introLeft="Carry real South African full-grain leather that keeps its structure morning after morning."
      introRight="Explore our workshop catalog below, choose your hide shade, and order direct from Johannesburg."
      pageLabel="XD LEATHER • SHOP"
      chapters={chapters}
      closingStatement="Carry pieces built to outlast trends."
      nextPage={{ label: 'The Craft', path: '/craft' }}
      onNavigate={onNavigate}
    >
      {/* Full Filterable Storefront Catalog */}
      <section className="border-t border-[#ECEFEB] bg-white px-[4.5vw] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-[#ECEFEB] pb-8 md:flex-row md:items-end">
            <h2 className="font-cinzel text-3xl font-medium text-[#0A0A0A] sm:text-5xl">
              Complete Catalog
            </h2>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`font-questrial cursor-pointer rounded-full px-5 py-2 text-xs tracking-[0.14em] uppercase transition ${
                      active
                        ? 'bg-[#0A0A0A] text-white'
                        : 'border border-[#ECEFEB] bg-white text-[#444] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const isSoldOut = product.status === 'sold_out' || product.stock === 0;
              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECEFEB] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(0,0,0,0.07)]"
                >
                  <div
                    onClick={() => openProductModal(product)}
                    className="relative aspect-[4/4.2] cursor-pointer overflow-hidden bg-[#ECEFEB]/30"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="eager"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/assets/hero-thandiwe-bag.jpg';
                      }}
                      className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-105 ${
                        product.image.includes('/assets/hero-')
                          ? 'bg-white object-contain p-4 brightness-[1.07] contrast-[1.06] mix-blend-multiply'
                          : 'object-cover'
                      }`}
                    />
                    {isSoldOut ? (
                      <span className="font-questrial absolute top-3.5 left-3.5 rounded-full bg-[#BC0A0F] px-3 py-1 text-[10px] tracking-[0.15em] text-white uppercase shadow-xs">
                        Sold Out
                      </span>
                    ) : (
                      product.badge && (
                        <span className="font-questrial absolute top-3.5 left-3.5 rounded-full bg-white/95 px-3 py-1 text-[10px] tracking-[0.15em] text-[#0A0A0A] uppercase shadow-xs">
                          {product.badge}
                        </span>
                      )
                    )}

                    <div className="absolute right-3.5 bottom-3.5 flex gap-2 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openProductModal(product);
                        }}
                        aria-label={`Inspect ${product.name}`}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white text-[#0A0A0A] shadow-md transition hover:bg-[#0A0A0A] hover:text-white"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {!isSoldOut && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product);
                          }}
                          aria-label={`Add ${product.name} to bag`}
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#BC0A0F] text-white shadow-md transition hover:bg-[#96080C]"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-cinzel text-lg font-medium text-[#0A0A0A]">
                          {product.name}
                        </h3>
                        <span className="font-cinzel shrink-0 text-base font-medium text-[#BC0A0F]">
                          {product.priceDisplay}
                        </span>
                      </div>
                      <p className="font-questrial mt-1 text-xs tracking-[0.1em] text-[#666] uppercase">
                        {product.subtitle}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isSoldOut}
                      onClick={() => !isSoldOut && addToCart(product)}
                      className="font-questrial mt-5 w-full cursor-pointer rounded-full border border-[#0A0A0A] py-2.5 text-xs tracking-[0.16em] text-[#0A0A0A] uppercase transition hover:bg-[#0A0A0A] hover:text-white disabled:cursor-not-allowed disabled:border-[#DDD] disabled:text-[#999] disabled:hover:bg-transparent"
                    >
                      {isSoldOut ? 'Currently Sold Out' : 'Add to Bag'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </SplitEditorialShowcase>
  );
};
