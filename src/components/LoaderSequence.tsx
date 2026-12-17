import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronDown } from 'lucide-react';
import { HERO_SLIDER_PRODUCTS } from '../data/catalog';

interface LoaderSequenceProps {
  onComplete: () => void;
}

const PRELOAD_ASSETS = [
  '/assets/cowhide-bg.jpg',
  '/assets/hero-gallery-bg.jpg',
  '/assets/xd-crest.jpg',
  ...HERO_SLIDER_PRODUCTS.map((p) => p.image),
];

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(resolve).catch(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

export const LoaderSequence: React.FC<LoaderSequenceProps> = ({ onComplete }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const wordmarkTextRef = useRef<HTMLSpanElement>(null);
  const previewGroupRef = useRef<HTMLDivElement>(null);
  const crimsonBackdropRef = useRef<HTMLDivElement>(null);
  const heroCanvasRef = useRef<HTMLDivElement>(null);
  const counterWrapRef = useRef<HTMLDivElement>(null);
  const [percent, setPercent] = useState(0);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const completedRef = useRef(false);

  const finishLoader = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    let cancelled = false;
    let ctx: gsap.Context | null = null;

    const preloadAll = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      ...PRELOAD_ASSETS.map(preloadImage),
    ]);
    const safetyTimeout = new Promise<void>((resolve) => setTimeout(resolve, 650));

    Promise.race([preloadAll, safetyTimeout]).then(() => {
      if (cancelled || !rootRef.current) return;

      ctx = gsap.context(() => {
        const counter = { val: 0 };
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const wordmarkEl = wordmarkRef.current;
        const rect = wordmarkEl?.getBoundingClientRect();
        const wordW = rect?.width || 320;
        const wordH = rect?.height || 36;

        // GPU pixel delta from viewport center to top-left corner for Beat 2
        const targetX = -vw / 2 + vw * 0.045 + (wordW * 0.82) / 2;
        const targetY = -vh / 2 + vh * 0.042 + (wordH * 0.82) / 2;

        // Lock normalized GSAP states matching baked inline styles
        gsap.set(bgRef.current, { opacity: 0, scale: 1.08 });
        gsap.set(wordmarkRef.current, {
          xPercent: -50,
          yPercent: -50,
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
        });
        gsap.set(wordmarkTextRef.current, {
          yPercent: 108,
          letterSpacing: '0.24em',
          opacity: 0,
        });
        gsap.set(previewGroupRef.current, {
          xPercent: -50,
          yPercent: -50,
          scale: 0.3,
          y: 24,
          autoAlpha: 0,
        });
        gsap.set(heroCanvasRef.current, {
          borderRadius: '24px',
        });
        gsap.set(counterWrapRef.current, { opacity: 0 });

        const tl = gsap.timeline({
          onComplete: () => {
            gsap.to(rootRef.current, {
              opacity: 0,
              duration: 0.25,
              ease: 'power2.out',
              onComplete: finishLoader,
            });
          },
        });
        tlRef.current = tl;

        // Smooth fade-in + slow ambient settle on cowhide texture
        tl.to(
          bgRef.current,
          {
            opacity: 1,
            duration: 0.35,
            ease: 'power2.out',
          },
          0
        )
          .to(
            bgRef.current,
            {
              scale: 1.01,
              duration: 3.3,
              ease: 'power1.out',
            },
            0
          )

          // STAGE 1: Loader screen 1 (0.0s -> 1.15s)
          .to(
            counterWrapRef.current,
            {
              opacity: 1,
              duration: 0.35,
              ease: 'power2.out',
            },
            0.08
          )
          .to(
            wordmarkTextRef.current,
            {
              yPercent: 0,
              letterSpacing: '0.14em',
              opacity: 1,
              duration: 0.7,
              ease: 'power3.out',
            },
            0.12
          )
          .to(
            counter,
            {
              val: 100,
              duration: 0.95,
              ease: 'power2.inOut',
              onUpdate: () => setPercent(Math.round(counter.val)),
            },
            0.12
          )

          // STAGE 2: Loader screen 2 (1.15s -> 2.35s)
          .to(
            wordmarkRef.current,
            {
              x: targetX,
              y: targetY,
              scale: 0.82,
              duration: 0.7,
              ease: 'power4.inOut',
            },
            1.15
          )
          .to(
            previewGroupRef.current,
            {
              scale: 0.39,
              y: 0,
              autoAlpha: 1,
              duration: 0.7,
              ease: 'power4.inOut',
            },
            1.15
          )
          .to(
            counterWrapRef.current,
            {
              opacity: 0,
              y: 10,
              duration: 0.35,
              ease: 'power2.inOut',
            },
            1.3
          )

          // STAGE 3: Casa Momo-inspired full-viewport zoom handoff (2.35s -> 3.25s)
          .to(
            wordmarkRef.current,
            {
              opacity: 0,
              duration: 0.35,
              ease: 'power2.in',
            },
            2.35
          )
          .to(
            previewGroupRef.current,
            {
              scale: 1,
              duration: 0.9,
              ease: 'expo.inOut',
            },
            2.35
          )
          .to(
            heroCanvasRef.current,
            {
              borderRadius: '0px',
              duration: 0.9,
              ease: 'expo.inOut',
            },
            2.35
          )
          .to(
            crimsonBackdropRef.current,
            {
              opacity: 0,
              duration: 0.3,
              ease: 'power2.out',
            },
            2.95
          );
      }, rootRef);
    });

    return () => {
      cancelled = true;
      if (ctx) ctx.revert();
    };
  }, []);

  const handleSkip = () => {
    if (tlRef.current) {
      tlRef.current.kill();
    }
    gsap.to(rootRef.current, {
      opacity: 0,
      duration: 0.15,
      ease: 'power2.out',
      onComplete: finishLoader,
    });
  };

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#160F0A]"
      aria-label="Loading XD Leather Accessories"
    >
      {/* Natural Cowhide Backdrop (initial frame-0 state locked inline) */}
      <img
        ref={bgRef}
        src="/assets/cowhide-bg.jpg"
        alt="South African cowhide texture"
        style={{ opacity: 0, transform: 'scale(1.08)' }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-transform"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/55" />

      {/* Wordmark (glides from center to top-left strictly via GPU x/y/scale) */}
      <div
        ref={wordmarkRef}
        style={{ transform: 'translate(-50%, -50%)' }}
        className="pointer-events-none fixed top-1/2 left-1/2 z-20 overflow-hidden whitespace-nowrap will-change-transform"
      >
        <span
          ref={wordmarkTextRef}
          style={{ opacity: 0, transform: 'translateY(108%)' }}
          className="font-questrial inline-block text-[clamp(1.15rem,2.3vw,2.15rem)] tracking-[0.14em] text-white uppercase drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)]"
        >
          XD LEATHER ACCESSORIES
        </span>
      </div>

      {/* Full-Viewport Scaled Hero Preview Group (hidden cleanly before Stage 2) */}
      <div
        ref={previewGroupRef}
        style={{
          opacity: 0,
          visibility: 'hidden',
          transform: 'translate(-50%, -50%) translateY(24px) scale(0.3)',
        }}
        className="pointer-events-none fixed top-1/2 left-1/2 z-10 h-screen w-screen origin-center will-change-transform"
      >
        {/* Outer Crimson Rounded Bezel (#BC0A0F) */}
        <div
          ref={crimsonBackdropRef}
          className="absolute -inset-[4.2vw] rounded-[64px] bg-[#BC0A0F] shadow-[0_40px_110px_rgba(0,0,0,0.6)]"
        />

        {/* 1:1 Hero Canvas Matching Live Hero Underneath */}
        <div
          ref={heroCanvasRef}
          style={{ borderRadius: '24px' }}
          className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-white px-[4.5vw] pt-4 pb-4 text-[#0A0A0A]"
        >
          <img
            src="/assets/hero-gallery-bg.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-90"
          />

          {/* Header */}
          <div className="relative z-10 flex items-center justify-between py-2">
            <span className="font-questrial text-[clamp(0.95rem,1.45vw,1.65rem)] tracking-[0.12em] uppercase">
              XD LEATHER ACCESSORIES
            </span>
            <div className="hidden items-center gap-10 sm:flex">
              <span className="type-link tracking-[0.14em] uppercase">HOME</span>
              <span className="type-link tracking-[0.14em] uppercase">SHOP</span>
              <span className="type-link tracking-[0.14em] uppercase">CART</span>
              <span className="type-link tracking-[0.14em] uppercase">MENU</span>
            </div>
          </div>

          {/* Upper Headline + Subcopy + Concave 5-Card Ribbon Preview above couch */}
          <div className="relative z-10 mt-1 flex flex-col items-center">
            <p className="font-princess pt-1 text-center text-[clamp(30px,min(4.3vw,7vh),88px)] leading-[1.24] text-[#0A0A0A]">
              Quiet Luxury, Cut to Endure.
            </p>
            <p className="font-questrial mx-auto mt-0.5 max-w-[54ch] text-center text-[clamp(0.84rem,min(1vw,1.8vh),1.08rem)] leading-snug text-[#2B2B2B]">
              Handcrafted South African full-grain leather built to hold its shape for years.
            </p>

            {/* Concave 5-Card Ribbon matching CurveSlider with transparent clip-path */}
            <svg width="0" height="0" className="pointer-events-none absolute" aria-hidden="true">
              <defs>
                <clipPath id="loader-concave-lens" clipPathUnits="objectBoundingBox">
                  <path d="M 0 0.01 Q 0.5 0.16 1 0.01 L 1 0.99 Q 0.5 0.84 0 0.99 Z" />
                </clipPath>
              </defs>
            </svg>
            <div
              style={{ clipPath: 'url(#loader-concave-lens)' }}
              className="relative -mx-[4.5vw] mt-2 flex h-[clamp(150px,24vh,235px)] w-screen items-center justify-center gap-3 overflow-hidden px-4"
            >
              {HERO_SLIDER_PRODUCTS.map((item, idx) => {
                const rel = idx - 2;
                const scaleY = 1 + Math.abs(rel) * 0.14;
                return (
                  <div
                    key={item.id}
                    style={{ transform: `scaleY(${scaleY})` }}
                    className="aspect-square w-[16%] bg-[#F2F1EE] p-2 sm:p-3"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain brightness-[1.07] contrast-[1.06] mix-blend-multiply"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Row */}
          <div className="relative z-10 mt-auto flex items-end justify-between pt-1">
            <div className="font-questrial text-[11px] leading-snug sm:text-xs">
              <div className="tracking-wider">★★★★★ 4.9 •</div>
              <div className="text-[#2B2B2B]">
                Loved by Repeat
                <br />
                Collectors
              </div>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <span className="font-questrial text-[11px] tracking-[0.14em] uppercase sm:text-xs">
                EXPLORE OUR BUNDLES
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#BC0A0F] text-white">
                <ChevronDown className="h-4 w-4" />
              </span>
            </div>
            <img
              src="/assets/xd-crest.jpg"
              alt="XD Leather Crest"
              className="h-12 w-12 rounded-sm border border-[#ECEFEB] object-cover sm:h-14 sm:w-14"
            />
          </div>
        </div>
      </div>

      {/* Bottom Progress Counter & Skip Button */}
      <div
        ref={counterWrapRef}
        style={{ opacity: 0 }}
        className="fixed right-6 bottom-6 left-6 z-20 flex items-center justify-between text-xs tracking-[0.2em] text-white/85 uppercase"
      >
        <div className="flex items-center gap-4">
          <span className="font-cinzel text-sm font-medium tabular-nums">
            {String(percent).padStart(2, '0')}%
          </span>
          <span className="hidden h-[1px] w-16 bg-white/35 sm:inline-block">
            <span
              className="block h-full bg-white transition-all duration-75"
              style={{ width: `${percent}%` }}
            />
          </span>
          <span className="hidden text-[11px] text-white/65 sm:inline">
            Johannesburg Atelier
          </span>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="cursor-pointer rounded-full border border-white/30 bg-black/35 px-4 py-1.5 text-[11px] tracking-[0.18em] text-white backdrop-blur-sm transition hover:border-white hover:bg-black/60"
        >
          Skip Intro
        </button>
      </div>
    </div>
  );
};
