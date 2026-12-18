import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { ATELIER_PRODUCTS, BUNDLES, type ProductItem } from '../data/catalog';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';

const FALLBACK_SHOWCASE: ProductItem[] = [...ATELIER_PRODUCTS, ...BUNDLES];

function buildCrescentPath(p: number): string {
  const leftInset = (0.16 * p).toFixed(4);
  const rightControlX = (1 - 0.2 * p).toFixed(4);
  const leftControlX = (-0.08 * p).toFixed(4);
  return `M ${leftInset} 0 L 1 0 Q ${rightControlX} 0.5 1 1 L ${leftInset} 1 Q ${leftControlX} 0.5 ${leftInset} 0 Z`;
}

export const ProductDetailView: React.FC = () => {
  const { selectedProduct, closeProductModal, openProductModal, addToCart } = useCart();
  const { activeProducts, trackProductView } = useStore();
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const clipPathRef = useRef<SVGPathElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);

  const [selectedColor, setSelectedColor] = useState<string>('Signature Hide');

  const product = selectedProduct?.product;
  const showcaseList = activeProducts.length > 0 ? activeProducts : FALLBACK_SHOWCASE;

  useEffect(() => {
    if (product?.id) {
      trackProductView(product.id);
    }
  }, [product?.id, trackProductView]);

  useEffect(() => {
    if (selectedProduct) {
      setSelectedColor(
        selectedProduct.defaultColorway ||
          selectedProduct.product.colorways?.[0] ||
          'Signature Hide'
      );
    }
  }, [selectedProduct]);

  // Build 3 editorial gallery panels per product/bundle
  const panels = useMemo(() => {
    if (!product) return [];
    const base = product.gallery?.length ? [...product.gallery] : [product.image];
    const items: { src: string; zoomDetail?: boolean; isWhiteBg: boolean }[] = [
      {
        src: base[0],
        isWhiteBg: base[0].includes('/assets/hero-'),
      },
      {
        src: base[1] || base[0],
        zoomDetail: !base[1],
        isWhiteBg: (base[1] || base[0]).includes('/assets/hero-'),
      },
      {
        src:
          base[2] ||
          (product.category === 'Bundles'
            ? '/assets/cowhide-bg.jpg'
            : '/assets/bundle-sebenza-backpack.jpg'),
        isWhiteBg: Boolean(base[2] && base[2].includes('/assets/hero-')),
      },
    ];
    return items;
  }, [product]);

  // Current index & next item for Segerman bottom-right Next Piece link
  const { currentIndex, nextItem } = useMemo(() => {
    if (!product) return { currentIndex: 0, nextItem: showcaseList[0] };
    const idx = showcaseList.findIndex((p) => p.id === product.id);
    const safeIdx = idx === -1 ? 0 : idx;
    const next = showcaseList[(safeIdx + 1) % showcaseList.length];
    return { currentIndex: safeIdx, nextItem: next };
  }, [product, showcaseList]);

  // Exact Segerman Entrance: Curved-Whip Crescent Strip + Masked Title Rise + Bottom Bar
  useEffect(() => {
    if (!product || !rootRef.current) return;

    const ctx = gsap.context(() => {
      const validPanels = panelRefs.current.filter(Boolean);
      const bendProxy = { p: 1 };

      if (clipPathRef.current) {
        clipPathRef.current.setAttribute('d', buildCrescentPath(1));
      }
      gsap.set(validPanels, { clipPath: 'url(#seg-crescent-clip)' });

      // Start immediately as the white sheet lifts
      gsap.fromTo(
        stripRef.current,
        { xPercent: 85, x: 0 },
        {
          xPercent: 0,
          x: 0,
          duration: 0.65,
          delay: 0,
          ease: 'power4.out',
          clearProps: 'transform',
        }
      );

      gsap.to(bendProxy, {
        p: 0,
        duration: 0.65,
        delay: 0,
        ease: 'power4.out',
        onUpdate: () => {
          if (clipPathRef.current) {
            clipPathRef.current.setAttribute('d', buildCrescentPath(bendProxy.p));
          }
        },
        onComplete: () => {
          gsap.set(validPanels, { clearProps: 'clipPath' });
        },
      });

      gsap.fromTo(
        titleRef.current,
        { yPercent: 115, y: 0 },
        {
          yPercent: 0,
          y: 0,
          duration: 0.5,
          delay: 0.04,
          ease: 'power4.out',
          clearProps: 'transform',
        }
      );

      gsap.fromTo(
        metaRef.current,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          delay: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, [product?.id]);

  if (!product) return null;

  return (
    <section
      ref={rootRef}
      className="flex min-h-screen w-full flex-col justify-between overflow-x-clip bg-white px-[4.5vw] pt-24 pb-10 text-[#0A0A0A] sm:pt-28"
    >
      {/* Shared SVG Crescent Clip-Path for Segerman Curved-Whip Panels */}
      <svg width="0" height="0" className="pointer-events-none absolute" aria-hidden="true">
        <defs>
          <clipPath id="seg-crescent-clip" clipPathUnits="objectBoundingBox">
            <path
              ref={clipPathRef}
              d="M 0.16 0 L 1 0 Q 0.80 0.5 1 1 L 0.16 1 Q -0.08 0.5 0.16 0 Z"
            />
          </clipPath>
        </defs>
      </svg>

      {/* Segerman Sub-Bar: Back to Index & Counter */}
      <div className="flex items-center justify-between text-xs tracking-[0.18em] text-[#555] uppercase">
        <button
          type="button"
          onClick={closeProductModal}
          className="font-questrial inline-flex cursor-pointer items-center gap-2 text-[#0A0A0A] transition hover:text-[#BC0A0F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Index</span>
        </button>

        <span className="font-cinzel text-[#0A0A0A]">
          {String(currentIndex + 1).padStart(2, '0')} /{' '}
          {String(showcaseList.length).padStart(2, '0')} • {product.category}
        </span>
      </div>

      {/* Centered Masked Showcase Title (mirroring ESTRELA STUDIO / ZULIK) */}
      <div className="my-4 overflow-hidden pt-2 text-center">
        <h1
          ref={titleRef}
          style={{ transform: 'translateY(115%)' }}
          className="font-cinzel text-[clamp(2.2rem,5.4vw,5rem)] leading-[1.06] font-normal tracking-tight text-[#0A0A0A] uppercase will-change-transform"
        >
          {product.name}
        </h1>
      </div>

      {/* Full-Bleed Curved-Whip 3-Panel Horizontal Strip */}
      <div className="-mx-[4.5vw] my-2 w-screen overflow-hidden py-2">
        <div
          ref={stripRef}
          style={{ transform: 'translateX(85%)' }}
          className="grid w-full grid-cols-1 gap-3 px-[4.5vw] will-change-transform md:grid-cols-3 md:gap-4"
        >
          {panels.map((panel, idx) => (
            <div
              key={`${product.id}-panel-${idx}`}
              ref={(el) => {
                panelRefs.current[idx] = el;
              }}
              style={{ clipPath: 'url(#seg-crescent-clip)' }}
              className={`group relative aspect-[4/3.1] overflow-hidden will-change-transform ${
                panel.isWhiteBg ? 'bg-[#F1F1EE]' : 'bg-[#16120E]'
              }`}
            >
              <img
                src={panel.src}
                alt={`${product.name} view ${idx + 1}`}
                loading="eager"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/assets/hero-thandiwe-bag.jpg';
                }}
                className={`h-full w-full transition-transform duration-700 ease-out group-hover:scale-105 ${
                  panel.isWhiteBg
                    ? `object-contain p-5 mix-blend-multiply sm:p-7 ${
                        panel.zoomDetail ? 'scale-125' : ''
                      }`
                    : `object-cover ${panel.zoomDetail ? 'scale-125' : ''}`
                }`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Segerman 3-Column Bottom Editorial Metadata, Purchase Controls & Next Piece */}
      <div
        ref={metaRef}
        style={{ opacity: 0, transform: 'translateY(24px)' }}
        className="mt-8 grid grid-cols-1 items-end gap-8 border-t border-[#ECEFEB] pt-7 lg:grid-cols-12"
      >
        {/* Left: Description & Craft Details */}
        <div className="lg:col-span-5">
          <p className="font-questrial text-sm leading-relaxed text-[#222] sm:text-base">
            {product.description}
          </p>
          <div className="font-questrial mt-4 grid grid-cols-2 gap-4 text-xs text-[#666]">
            <div>
              <span className="block tracking-[0.14em] text-[#0A0A0A] uppercase">Materials</span>
              <span className="mt-0.5 block">{product.leatherNotes}</span>
            </div>
            <div>
              <span className="block tracking-[0.14em] text-[#0A0A0A] uppercase">Dimensions</span>
              <span className="mt-0.5 block">{product.dimensions}</span>
            </div>
          </div>
        </div>

        {/* Center: Shade Selector, Price & Add to Bag */}
        <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-center lg:text-center">
          {product.colorways && product.colorways.length > 0 && (
            <div className="flex flex-wrap gap-2 lg:justify-center">
              {product.colorways.map((shade) => (
                <button
                  key={shade}
                  type="button"
                  onClick={() => setSelectedColor(shade)}
                  className={`font-questrial cursor-pointer rounded-full px-3.5 py-1.5 text-xs transition ${
                    selectedColor === shade
                      ? 'bg-[#0A0A0A] text-white'
                      : 'border border-[#ECEFEB] bg-white text-[#444] hover:border-[#0A0A0A]'
                  }`}
                >
                  {shade}
                </button>
              ))}
            </div>
          )}

          <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:min-w-[260px]">
            <button
              type="button"
              onClick={() => addToCart(product, selectedColor)}
              className="font-questrial w-full cursor-pointer rounded-full bg-[#BC0A0F] px-7 py-3.5 text-xs tracking-[0.18em] text-white uppercase shadow-md transition hover:bg-[#96080C]"
            >
              Add to Bag | {product.priceDisplay}
            </button>
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#666]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#BC0A0F]" />
              <span>Handcrafted in Johannesburg</span>
            </div>
          </div>
        </div>

        {/* Right: Segerman "Next Piece" Card */}
        <div className="flex justify-start lg:col-span-3 lg:justify-end">
          <button
            type="button"
            onClick={() => openProductModal(nextItem)}
            className="group flex cursor-pointer items-center gap-4 text-left transition hover:opacity-85 lg:text-right"
          >
            <div className="order-2 lg:order-1">
              <span className="font-questrial inline-flex items-center gap-1 text-[11px] tracking-[0.16em] text-[#666] uppercase">
                Next Piece
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </span>
              <p className="font-cinzel mt-0.5 text-base font-medium text-[#0A0A0A]">
                {nextItem.name}
              </p>
              <span className="font-cinzel text-xs text-[#BC0A0F]">{nextItem.priceDisplay}</span>
            </div>

            <div className="order-1 h-16 w-20 shrink-0 overflow-hidden border border-[#ECEFEB] bg-[#F1F1EE] p-1 lg:order-2">
              <img
                src={nextItem.image}
                alt={nextItem.name}
                loading="eager"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/assets/hero-thandiwe-bag.jpg';
                }}
                className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                  nextItem.image.includes('/assets/hero-')
                    ? 'object-contain mix-blend-multiply'
                    : 'object-cover'
                }`}
              />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};
