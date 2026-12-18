import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Eye, Plus } from 'lucide-react';
import { BUNDLES } from '../data/catalog';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { WaveSectionTransition } from './WaveSectionTransition';
import { ScrollRevealText } from './ScrollRevealText';

gsap.registerPlugin(ScrollTrigger);

const CARD_HEIGHT_CLASSES = [
  'h-[430px] sm:h-[460px] lg:h-[470px]',
  'h-[430px] sm:h-[460px] lg:h-[525px]',
  'h-[430px] sm:h-[460px] lg:h-[425px]',
  'h-[430px] sm:h-[460px] lg:h-[425px]',
];

interface CardTheme {
  surface: string;
  accentText: string;
  primaryBtn: string;
  secondaryBtn: string;
}

const CARD_THEMES: CardTheme[] = [
  {
    surface: 'bg-white text-[#0A0A0A]',
    accentText: 'text-[#BC0A0F]',
    primaryBtn: 'bg-[#BC0A0F] text-white hover:bg-[#96080C]',
    secondaryBtn: 'border-[#0A0A0A]/25 text-[#0A0A0A] hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white',
  },
  {
    surface: 'bg-[#BC0A0F] text-white',
    accentText: 'text-white/90',
    primaryBtn: 'bg-[#0A0A0A] text-white hover:bg-white hover:text-[#0A0A0A]',
    secondaryBtn: 'border-white/40 text-white hover:border-white hover:bg-white/15',
  },
  {
    surface: 'bg-[#ECEFEB] text-[#0A0A0A]',
    accentText: 'text-[#BC0A0F]',
    primaryBtn: 'bg-[#BC0A0F] text-white hover:bg-[#96080C]',
    secondaryBtn: 'border-[#0A0A0A]/25 text-[#0A0A0A] hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white',
  },
  {
    surface: 'bg-[#96080C] text-white',
    accentText: 'text-white/90',
    primaryBtn: 'bg-white text-[#96080C] hover:bg-[#0A0A0A] hover:text-white',
    secondaryBtn: 'border-white/40 text-white hover:border-white hover:bg-white/15',
  },
];

export const BundlesSection: React.FC = () => {
  const { addToCart, openProductModal } = useCart();
  const { bundles: liveBundles } = useStore();
  const bundlesToDisplay = liveBundles.length > 0 ? liveBundles : BUNDLES;

  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [tappedIds, setTappedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const ctx = gsap.context(() => {
      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 6,
            scale: 1.02,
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
      }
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
              y: 22,
              duration: 0.55,
              stagger: 0.07,
              ease: 'power3.out',
              clearProps: 'transform',
            });
          }
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(sectionEl);

    return () => {
      observer.disconnect();
      ctx.revert();
    };
  }, []);

  const toggleTapFlip = (id: string) => {
    setTappedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="bundles"
      ref={sectionRef}
      className="relative bg-[#0A0A0A] px-[4.5vw] py-20 text-white sm:py-28"
    >
      {/* Savvia Liquid Bell-Curve Transition Wave */}
      <WaveSectionTransition fill="#0A0A0A" />

      {/* Restored Parallax Cow Herd Backdrop inside inner overflow wrapper */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          ref={bgRef}
          src="/assets/bundles-herd-bg.jpg"
          alt="South African full-grain hide heritage"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center opacity-55 will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/80 via-[#0A0A0A]/55 to-[#0A0A0A]/80" />
      </div>

      {/* Centered Two-Line Editorial Header matching Reference */}
      <div className="relative z-10 mx-auto max-w-2xl text-center">
        <h2 className="font-questrial text-[11px] tracking-[0.22em] text-white/75 uppercase sm:text-xs">
          SHOP OUR BUNDLES
        </h2>
        <ScrollRevealText
          as="p"
          text="CURATED FULL-GRAIN SETS"
          className="font-cinzel mt-1.5 text-sm tracking-[0.14em] text-white uppercase sm:text-base"
        />
      </div>

      {/* Staggered 4-Card Bottom-Aligned 3D Flip Deck */}
      <div className="relative z-10 mx-auto mt-12 grid max-w-[1440px] grid-cols-1 gap-4 sm:mt-16 sm:grid-cols-2 lg:grid-cols-4 lg:items-end lg:gap-3.5">
        {bundlesToDisplay.map((bundle, idx) => {
          const heightClass = CARD_HEIGHT_CLASSES[idx % CARD_HEIGHT_CLASSES.length];
          const theme = CARD_THEMES[idx % CARD_THEMES.length];
          const isFlipped = hoveredId === bundle.id || Boolean(tappedIds[bundle.id]);

          return (
            <div
              key={bundle.id}
              ref={(el) => {
                cardsRef.current[idx] = el;
              }}
              style={{ perspective: '1400px' }}
              tabIndex={0}
              role="button"
              aria-pressed={isFlipped}
              aria-label={`${bundle.name} bundle, press or hover to view details`}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') {
                  setHoveredId(bundle.id);
                }
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') {
                  setHoveredId((prev) => (prev === bundle.id ? null : prev));
                }
              }}
              onClick={() => toggleTapFlip(bundle.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleTapFlip(bundle.id);
                }
              }}
              className={`group relative w-full cursor-pointer select-none focus:outline-none ${heightClass}`}
            >
              {/* 3D Flipper Body */}
              <div
                style={{
                  transformStyle: 'preserve-3d',
                  transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  transition: 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative h-full w-full will-change-transform"
              >
                {/* FRONT FACE */}
                <div
                  style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                  className={`absolute inset-0 flex h-full w-full flex-col justify-between rounded-[14px] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-5 ${theme.surface}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-questrial text-[11px] opacity-80">
                        ({idx + 1})
                      </span>
                      <span className="font-questrial text-[10px] tracking-[0.14em] uppercase opacity-85">
                        {bundle.badge || 'ATELIER SET'}
                      </span>
                    </div>

                    <h3 className="font-cinzel mt-3 text-[clamp(1.6rem,2.3vw,2.35rem)] leading-[0.98] font-semibold tracking-tight uppercase">
                      {bundle.name}
                    </h3>
                    <p
                      className={`font-questrial mt-1.5 text-xs tracking-[0.16em] uppercase ${theme.accentText}`}
                    >
                      {bundle.priceDisplay}
                    </p>
                  </div>

                  {/* Inset Rounded Product Photograph */}
                  <div className="mt-4 h-[54%] w-full overflow-hidden rounded-[10px] bg-black/10">
                    <img
                      src={bundle.image}
                      alt={bundle.name}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/assets/hero-thandiwe-bag.jpg';
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                {/* BACK FACE */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className={`absolute inset-0 flex h-full w-full flex-col justify-between rounded-[14px] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] ${theme.surface}`}
                >
                  <div className="text-center">
                    <span className="font-questrial text-[10px] tracking-[0.16em] uppercase opacity-85">
                      {bundle.badge || bundle.name}
                    </span>
                  </div>

                  <div className="my-auto space-y-3 px-1 text-center">
                    <p
                      className={`font-questrial text-[11px] font-medium tracking-[0.12em] uppercase ${theme.accentText}`}
                    >
                      {bundle.subtitle} | {bundle.priceDisplay}
                    </p>
                    <p className="font-questrial text-[11px] leading-[1.55] tracking-[0.04em] uppercase opacity-90 sm:text-xs">
                      {bundle.description}
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openProductModal(bundle);
                        }}
                        className={`font-questrial inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] tracking-[0.12em] uppercase transition ${theme.secondaryBtn}`}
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
                        className={`font-questrial inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] tracking-[0.12em] uppercase transition ${theme.primaryBtn}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Set
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-questrial text-[11px] opacity-80">({idx + 1})</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
