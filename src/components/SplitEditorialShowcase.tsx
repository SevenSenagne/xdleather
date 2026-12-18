import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { SiteFooter } from './SiteFooter';
import { WaveSectionTransition } from './WaveSectionTransition';
import { ScrollRevealText } from './ScrollRevealText';
import type { PageRoute } from '../types/routes';

gsap.registerPlugin(ScrollTrigger);

export interface SplitChapter {
  index: string;
  leftLabel: string;
  leftImage: string;
  leftImageWhiteBg?: boolean;
  rightImage: string;
  rightImageWhiteBg?: boolean;
  cardTitle: string;
  cardMeta: string;
  paragraphs: string[];
  cta?: {
    label: string;
    onClick: () => void;
    secondaryLabel?: string;
    onSecondaryClick?: () => void;
  };
}

interface SplitEditorialShowcaseProps {
  pageTitle: string;
  introLeft: string;
  introRight: string;
  pageLabel: string;
  chapters: SplitChapter[];
  closingStatement: string;
  nextPage: { label: string; path: PageRoute };
  onNavigate: (route: PageRoute) => void;
  children?: React.ReactNode;
}

export const SplitEditorialShowcase: React.FC<SplitEditorialShowcaseProps> = ({
  pageTitle,
  introLeft,
  introRight,
  pageLabel,
  chapters,
  closingStatement,
  nextPage,
  onNavigate,
  children,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const splitRef = useRef<HTMLDivElement>(null);
  const leftTrackRef = useRef<HTMLDivElement>(null);
  const mobileSplitRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [cardPhase, setCardPhase] = useState<'full' | 'header-only' | 'blank'>('full');

  const activeChapter = chapters[activeIdx] || chapters[0];

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl || chapters.length <= 1) return;

    let lastIdx = 0;
    let lastPhase: 'full' | 'header-only' | 'blank' = 'full';

    const applyProgressUpdate = (progress: number) => {
      const raw = progress * (chapters.length - 1);
      const nearest = Math.min(chapters.length - 1, Math.max(0, Math.round(raw)));
      const frac = raw - Math.floor(raw);

      let nextPhase: 'full' | 'header-only' | 'blank';
      if (raw < chapters.length - 1 && frac > 0.38 && frac < 0.62) {
        nextPhase = 'blank';
      } else if (
        raw < chapters.length - 1 &&
        ((frac >= 0.28 && frac <= 0.38) || (frac >= 0.62 && frac <= 0.72))
      ) {
        nextPhase = 'header-only';
      } else {
        nextPhase = 'full';
      }

      if (nextPhase !== lastPhase) {
        lastPhase = nextPhase;
        setCardPhase(nextPhase);
      }

      if (nearest !== lastIdx) {
        lastIdx = nearest;
        setActiveIdx(nearest);
      }
    };

    const endShift = -((chapters.length - 1) / chapters.length) * 100;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px)', () => {
        if (!splitRef.current || !leftTrackRef.current) return;
        gsap.fromTo(
          leftTrackRef.current,
          { yPercent: 0 },
          {
            yPercent: endShift,
            ease: 'none',
            scrollTrigger: {
              trigger: splitRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (self) => applyProgressUpdate(self.progress),
            },
          }
        );
      });

      mm.add('(max-width: 1023px)', () => {
        if (!mobileSplitRef.current || !mobileTrackRef.current) return;
        gsap.fromTo(
          mobileTrackRef.current,
          { yPercent: 0 },
          {
            yPercent: endShift,
            ease: 'none',
            scrollTrigger: {
              trigger: mobileSplitRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (self) => applyProgressUpdate(self.progress),
            },
          }
        );
      });
    }, rootRef);

    // Ensure ScrollTrigger measures exact sticky section heights after mount & page transition
    const rafId = requestAnimationFrame(() => {
      requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    const timerId = window.setTimeout(() => ScrollTrigger.refresh(), 160);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      ctx.revert();
    };
  }, [chapters.length]);

  return (
    <div ref={rootRef} className="w-full bg-white text-[#0A0A0A]">
      {/* Band A: Pure Typographic Intro (zero top image clutter; visuals begin below) */}
      <section className="border-b border-[#ECEFEB] bg-white px-[4.5vw] pt-28 pb-16 sm:pt-32 sm:pb-20">
        <div className="mx-auto max-w-6xl">
          <h1
            data-seg-reveal-title
            className="font-cinzel mb-6 text-[clamp(2rem,4.4vw,4rem)] leading-[1.06] font-normal tracking-tight text-[#0A0A0A] uppercase"
          >
            {pageTitle}
          </h1>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-12">
            <ScrollRevealText
              as="p"
              text={introLeft}
              className="font-questrial text-sm leading-relaxed text-[#2B2B2B] sm:text-base"
            />
            <ScrollRevealText
              as="p"
              text={introRight}
              className="font-questrial text-sm leading-relaxed text-[#2B2B2B] sm:text-base"
            />
          </div>
        </div>
      </section>

      {/* Band B (Desktop lg+): 50/50 Synchronized Split-Screen Pinned-Scroll Showcase */}
      <section ref={splitRef} className="relative hidden grid-cols-2 lg:grid">
        {/* Left Half: Sticky Pure White Canvas + Vertical Conveyor Square Window */}
        <div className="sticky top-0 flex h-screen flex-col justify-between bg-white px-[4.5vw] py-10">
          <div className="h-6" />

          <div className="flex items-center justify-between gap-4">
            {/* Chapter Index */}
            <span className="font-questrial w-10 text-xs tracking-[0.2em] text-[#666] uppercase transition-opacity duration-300">
              {activeChapter.index}
            </span>

            {/* Centered Square Conveyor Window */}
            <div className="relative aspect-square w-[min(23vw,350px)] overflow-hidden border border-[#ECEFEB] bg-[#ECEFEB]/35 shadow-[0_18px_45px_rgba(0,0,0,0.08)]">
              <div
                ref={leftTrackRef}
                style={{ height: `${chapters.length * 100}%` }}
                className="w-full will-change-transform"
              >
                {chapters.map((chapter) => (
                  <div
                    key={`left-${chapter.index}`}
                    style={{ height: `${100 / chapters.length}%` }}
                    className={`w-full overflow-hidden ${
                      chapter.leftImageWhiteBg ? 'bg-white p-5' : 'bg-[#ECEFEB]/35'
                    }`}
                  >
                    <img
                      src={chapter.leftImage}
                      alt={chapter.cardTitle}
                      loading="eager"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/assets/hero-thandiwe-bag.jpg';
                      }}
                      className={`h-full w-full ${
                        chapter.leftImageWhiteBg
                          ? 'object-contain brightness-[1.07] contrast-[1.06] mix-blend-multiply'
                          : 'object-cover'
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Right-Edge Chapter Keyword */}
            <span className="font-questrial w-24 text-right text-xs tracking-[0.18em] text-[#BC0A0F] uppercase transition-opacity duration-300">
              {activeChapter.leftLabel}
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] tracking-[0.2em] text-[#666] uppercase">
            <span>{pageLabel}</span>
            <span>Scroll to Explore</span>
          </div>
        </div>

        {/* Right Half: Full-Bleed Scrolling Photography + Pinned Floating White Card */}
        <div className="relative bg-[#0A0A0A]">
          {chapters.map((chapter) => (
            <div
              key={`right-${chapter.index}`}
              className="relative h-screen w-full overflow-hidden"
            >
              <img
                src={chapter.rightImage}
                alt={chapter.cardTitle}
                loading="eager"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/assets/hero-thandiwe-bag.jpg';
                }}
                className={`h-full w-full ${
                  chapter.rightImageWhiteBg
                    ? 'bg-[#ECEFEB] object-contain p-14 brightness-[1.07] contrast-[1.06] mix-blend-multiply'
                    : 'object-cover'
                }`}
              />
              <div className="pointer-events-none absolute inset-0 bg-black/15" />
            </div>
          ))}

          {/* Pinned Floating Square White Card over Right Photography */}
          <div className="pointer-events-none absolute inset-0 z-20">
            <div className="sticky top-0 flex h-screen items-center justify-center px-6">
              <div className="pointer-events-auto flex min-h-[min(27vw,405px)] w-[min(27vw,405px)] flex-col justify-between border border-[#ECEFEB] bg-white p-7 text-[#0A0A0A] shadow-[0_26px_65px_rgba(0,0,0,0.22)] xl:p-8">
                <div className="flex h-full flex-col justify-between">
                  {/* Card Top Header */}
                  <div
                    className={`flex items-baseline justify-between gap-3 border-b border-[#ECEFEB] pb-3 transition-opacity duration-200 ${
                      cardPhase === 'blank' ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    <h2 className="font-questrial text-xs font-medium tracking-[0.16em] text-[#0A0A0A] uppercase">
                      {activeChapter.cardTitle}
                    </h2>
                    <span className="font-cinzel shrink-0 text-xs tracking-[0.12em] text-[#BC0A0F] uppercase">
                      {activeChapter.cardMeta}
                    </span>
                  </div>

                  {/* Card Body Paragraphs */}
                  <div
                    className={`my-auto space-y-3 py-4 transition-all duration-200 ${
                      cardPhase === 'full'
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-1.5 opacity-0'
                    }`}
                  >
                    {activeChapter.paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className="font-questrial text-[13px] leading-relaxed text-[#2C2C2C] xl:text-sm"
                      >
                        {p}
                      </p>
                    ))}
                  </div>

                  {/* Optional Interactive CTA Row */}
                  {activeChapter.cta && (
                    <div
                      className={`flex flex-wrap items-center gap-2 border-t border-[#ECEFEB] pt-3 transition-all duration-200 ${
                        cardPhase === 'full'
                          ? 'translate-y-0 opacity-100'
                          : 'translate-y-1.5 opacity-0'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={activeChapter.cta.onClick}
                        className="font-questrial cursor-pointer rounded-full bg-[#BC0A0F] px-4 py-2 text-[11px] tracking-[0.14em] text-white uppercase transition hover:bg-[#96080C]"
                      >
                        {activeChapter.cta.label}
                      </button>
                      {activeChapter.cta.secondaryLabel && activeChapter.cta.onSecondaryClick && (
                        <button
                          type="button"
                          onClick={activeChapter.cta.onSecondaryClick}
                          className="font-questrial cursor-pointer rounded-full border border-[#0A0A0A] px-4 py-2 text-[11px] tracking-[0.14em] text-[#0A0A0A] uppercase transition hover:bg-[#0A0A0A] hover:text-white"
                        >
                          {activeChapter.cta.secondaryLabel}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band B (Mobile & Tablet < lg): Synchronized Sticky Conveyor + Floating Card Choreography */}
      <section ref={mobileSplitRef} className="relative bg-[#0A0A0A] lg:hidden">
        {/* Full-Bleed Scrolling Chapter Photographs */}
        <div>
          {chapters.map((chapter) => (
            <div
              key={`mobile-bg-${chapter.index}`}
              className="relative h-[88svh] min-h-[540px] w-full overflow-hidden"
            >
              <img
                src={chapter.rightImage}
                alt={chapter.cardTitle}
                loading="eager"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/assets/hero-thandiwe-bag.jpg';
                }}
                className={`h-full w-full ${
                  chapter.rightImageWhiteBg
                    ? 'bg-[#ECEFEB] object-contain p-10 brightness-[1.07] contrast-[1.06] mix-blend-multiply'
                    : 'object-cover'
                }`}
              />
              <div className="pointer-events-none absolute inset-0 bg-black/25" />
            </div>
          ))}
        </div>

        {/* Sticky Pinned Overlay matching Desktop Pinned Conveyor + Floating White Card */}
        <div className="pointer-events-none absolute inset-0 z-20">
          <div className="sticky top-0 flex h-[100svh] flex-col justify-between px-[4.5vw] pt-20 pb-7">
            {/* Top White Conveyor Strip */}
            <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3 border border-[#ECEFEB] bg-white/95 px-4 py-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.16)] backdrop-blur-xs">
              <span className="font-questrial w-8 text-[11px] tracking-[0.18em] text-[#666] uppercase">
                {activeChapter.index}
              </span>

              <div className="relative h-16 w-16 shrink-0 overflow-hidden border border-[#ECEFEB] bg-white sm:h-20 sm:w-20">
                <div
                  ref={mobileTrackRef}
                  style={{ height: `${chapters.length * 100}%` }}
                  className="w-full will-change-transform"
                >
                  {chapters.map((chapter) => (
                    <div
                      key={`mobile-left-${chapter.index}`}
                      style={{ height: `${100 / chapters.length}%` }}
                      className={`w-full overflow-hidden ${
                        chapter.leftImageWhiteBg ? 'bg-white p-1.5' : 'bg-[#ECEFEB]/35'
                      }`}
                    >
                      <img
                        src={chapter.leftImage}
                        alt={chapter.cardTitle}
                        loading="eager"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/assets/hero-thandiwe-bag.jpg';
                        }}
                        className={`h-full w-full ${
                          chapter.leftImageWhiteBg
                            ? 'object-contain brightness-[1.07] contrast-[1.06] mix-blend-multiply'
                            : 'object-cover'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <span className="font-questrial w-24 text-right text-[11px] tracking-[0.16em] text-[#BC0A0F] uppercase">
                {activeChapter.leftLabel}
              </span>
            </div>

            {/* Bottom Pinned Floating White Card with 3-Beat Transition */}
            <div
              data-lenis-prevent
              className="pointer-events-auto mx-auto max-h-[48svh] w-full max-w-md overflow-y-auto border border-[#ECEFEB] bg-white p-5 text-[#0A0A0A] shadow-[0_24px_60px_rgba(0,0,0,0.28)] sm:p-6"
            >
              <div
                className={`flex items-baseline justify-between gap-3 border-b border-[#ECEFEB] pb-2.5 transition-opacity duration-200 ${
                  cardPhase === 'blank' ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <h2 className="font-questrial text-xs font-medium tracking-[0.16em] text-[#0A0A0A] uppercase">
                  {activeChapter.cardTitle}
                </h2>
                <span className="font-cinzel shrink-0 text-xs tracking-[0.12em] text-[#BC0A0F] uppercase">
                  {activeChapter.cardMeta}
                </span>
              </div>

              <div
                className={`space-y-2 py-3 transition-all duration-200 ${
                  cardPhase === 'full'
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-1.5 opacity-0'
                }`}
              >
                {activeChapter.paragraphs.map((p, i) => (
                  <p key={i} className="font-questrial text-[13px] leading-relaxed text-[#2C2C2C]">
                    {p}
                  </p>
                ))}
              </div>

              {activeChapter.cta && (
                <div
                  className={`flex flex-wrap items-center gap-2 border-t border-[#ECEFEB] pt-3 transition-all duration-200 ${
                    cardPhase === 'full'
                      ? 'translate-y-0 opacity-100'
                      : 'translate-y-1.5 opacity-0'
                  }`}
                >
                  <button
                    type="button"
                    onClick={activeChapter.cta.onClick}
                    className="font-questrial cursor-pointer rounded-full bg-[#BC0A0F] px-4 py-2 text-[11px] tracking-[0.14em] text-white uppercase transition hover:bg-[#96080C]"
                  >
                    {activeChapter.cta.label}
                  </button>
                  {activeChapter.cta.secondaryLabel && activeChapter.cta.onSecondaryClick && (
                    <button
                      type="button"
                      onClick={activeChapter.cta.onSecondaryClick}
                      className="font-questrial cursor-pointer rounded-full border border-[#0A0A0A] px-4 py-2 text-[11px] tracking-[0.14em] text-[#0A0A0A] uppercase transition hover:bg-[#0A0A0A] hover:text-white"
                    >
                      {activeChapter.cta.secondaryLabel}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Optional Extended Page Content (e.g. Shop Grid or Bespoke Form) */}
      {children}

      {/* Band C: Signature Red (#BC0A0F) & White Next-Page Transition Band matching XD Leather brand */}
      <div className="relative overflow-hidden bg-[#BC0A0F] px-[4.5vw] pt-24 pb-20 text-white sm:pt-32 sm:pb-28">
        <WaveSectionTransition fromColor={children ? '#FFFFFF' : '#0A0A0A'} />

        <div className="relative z-10 mx-auto max-w-6xl text-center">
          <ScrollRevealText
            as="h2"
            text={closingStatement}
            className="font-cinzel text-[clamp(2rem,4.6vw,4.4rem)] leading-tight font-normal tracking-tight text-white"
          />
        </div>

        <div className="mx-auto mt-16 flex max-w-7xl flex-col items-start justify-between gap-6 border-t border-white/30 pt-8 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-questrial cursor-pointer text-xs tracking-[0.18em] text-white/90 uppercase transition hover:text-white"
          >
            XD LEATHER ACCESSORIES • JOHANNESBURG
          </button>

          <button
            type="button"
            onClick={() => onNavigate(nextPage.path)}
            className="group font-questrial inline-flex cursor-pointer items-center gap-3 rounded-full bg-white px-6 py-3 text-xs tracking-[0.18em] text-[#BC0A0F] uppercase shadow-md transition hover:bg-black hover:text-white"
          >
            <span>Next Page: {nextPage.label}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      {/* Unified Telha Clarke Architectural Footer */}
      <SiteFooter onNavigate={(target) => onNavigate(target as PageRoute)} />
    </div>
  );
};
