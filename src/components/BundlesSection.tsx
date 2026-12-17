import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus, Eye } from 'lucide-react';
import { BUNDLES } from '../data/catalog';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';

gsap.registerPlugin(ScrollTrigger);

export const BundlesSection: React.FC = () => {
  const { addToCart, openProductModal } = useCart();
  const { bundles: liveBundles } = useStore();
  const bundlesToDisplay = liveBundles.length > 0 ? liveBundles : BUNDLES;
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bgRef.current,
        { yPercent: -8, scale: 1.12 },
        {
          yPercent: 8,
          scale: 1.04,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, sectionRef);

    let cardsRevealed = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (cardsRevealed) return;
        if (entries.some((e) => e.isIntersecting)) {
          cardsRevealed = true;
          observer.disconnect();
          const validCards = cardsRef.current.filter(Boolean);
          if (validCards.length > 0) {
            gsap.from(validCards, {
              y: 20,
              duration: 0.55,
              stagger: 0.07,
              ease: 'power3.out',
              clearProps: 'transform',
            });
          }
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(sectionEl);

    return () => {
      observer.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="bundles"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0A0A0A] py-20 text-white sm:py-28"
    >
      {/* Parallax Editorial Herd Backdrop */}
      <img
        ref={bgRef}
        src="/assets/bundles-herd-bg.jpg"
        alt="South African full-grain hide heritage"
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-70 will-change-transform"
      />

      {/* Atmospheric Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/35 to-black/65" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/15 to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-[4.5vw]">
        {/* Section 1 Heading */}
        <div className="mb-12 overflow-hidden text-center sm:mb-16">
          <h2 className="font-questrial text-[clamp(1.25rem,2.4vw,2.6rem)] tracking-[0.22em] text-white uppercase drop-shadow-sm">
            SHOP OUR BUNDLES
          </h2>
          <div className="mx-auto mt-3 h-[1px] w-16 bg-white/50" />
        </div>

        {/* 4 Bundle Grid: Homegoing, Phandle, Julile, Sebenza */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
          {bundlesToDisplay.map((bundle, idx) => (
            <div
              key={bundle.id}
              ref={(el) => {
                cardsRef.current[idx] = el;
              }}
              className="group flex flex-col items-center text-center"
            >
              {/* Crisp Framed Image Box matching Canva Section 1 */}
              <div
                onClick={() => openProductModal(bundle)}
                className="relative aspect-[4/4.3] w-full cursor-pointer overflow-hidden border-[3px] border-white/95 bg-[#ECEFEB] shadow-[0_20px_50px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:-translate-y-1.5"
              >
                <img
                  src={bundle.image}
                  alt={bundle.name}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/assets/hero-thandiwe-bag.jpg';
                  }}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />

                {bundle.badge && (
                  <span className="font-questrial absolute top-3 left-3 bg-[#0A0A0A]/85 px-2.5 py-1 text-[10px] tracking-[0.16em] text-white uppercase">
                    {bundle.badge}
                  </span>
                )}

                {/* Quick Actions (visible on touch mobile, hover reveal on desktop) */}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-gradient-to-t from-black/80 via-black/45 to-transparent p-4 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openProductModal(bundle);
                    }}
                    className="font-questrial flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs tracking-[0.12em] text-[#0A0A0A] uppercase transition hover:bg-[#ECEFEB]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(bundle);
                    }}
                    className="font-questrial flex cursor-pointer items-center gap-1.5 rounded-full bg-[#BC0A0F] px-3.5 py-2 text-xs tracking-[0.12em] text-white uppercase transition hover:bg-[#96080C]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Set
                  </button>
                </div>
              </div>

              {/* Canva Bundle Copy Below Tile */}
              <div className="mt-5 flex flex-col items-center">
                <h3 className="font-cinzel text-[clamp(1.35rem,1.9vw,2rem)] font-medium tracking-wide text-white">
                  {bundle.name}
                </h3>
                <p className="font-questrial mt-1 min-h-[2.4rem] max-w-[24ch] text-sm leading-snug text-white/90">
                  {bundle.subtitle}
                </p>
                <span className="font-cinzel mt-1.5 text-lg font-medium tracking-wider text-white">
                  {bundle.priceDisplay}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
