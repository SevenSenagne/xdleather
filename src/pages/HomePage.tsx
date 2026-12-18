import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HeroSection } from '../components/HeroSection';
import { BundlesSection } from '../components/BundlesSection';
import { RecentReviewsSection } from '../components/RecentReviewsSection';
import { ClientFavoriteSection } from '../components/ClientFavoriteSection';
import { SiteFooter } from '../components/SiteFooter';
import { WaveSectionTransition } from '../components/WaveSectionTransition';
import { ScrollRevealText } from '../components/ScrollRevealText';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  loaderDone: boolean;
  onScrollTo: (target: string) => void;
}

const STORYBRAND_STEPS = [
  {
    step: '01',
    title: 'Choose Your Hide',
    copy: 'Select a bag, travel set, or accessory cut from South African cowhide.',
  },
  {
    step: '02',
    title: 'Carry With Ease',
    copy: 'Solid brass hardware and waxed seams protect your essentials every day.',
  },
  {
    step: '03',
    title: 'Own an Heirloom',
    copy: 'Full-grain hide softens in your hands and deepens in luster each year.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ loaderDone, onScrollTo }) => {
  const endureSectionRef = useRef<HTMLElement>(null);
  const endureBgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const section = endureSectionRef.current;
    const bg = endureBgRef.current;
    if (!section || !bg) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bg,
        { yPercent: -6, scale: 1.08 },
        {
          yPercent: 6,
          scale: 1.02,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, endureSectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <HeroSection loaderDone={loaderDone} onScrollTo={onScrollTo} />
      <BundlesSection />

      {/* StoryBrand 3-Step Plan with Cowherd Backdrop (exclusively on Cut to Endure) */}
      <section
        ref={endureSectionRef}
        className="relative overflow-hidden bg-[#0A0A0A] px-[4.5vw] pt-28 pb-24 text-white sm:pt-32 sm:pb-28"
      >
        <WaveSectionTransition fromColor="#0A0A0A" />

        {/* Cow Herd Backdrop with smooth parallax and high-contrast gradient */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            ref={endureBgRef}
            src="/assets/bundles-herd-bg.jpg"
            alt="South African cowhide heritage"
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-center opacity-70 will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/68 via-black/55 to-[#0A0A0A]" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="grid grid-cols-1 items-end gap-8 border-b border-white/20 pb-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ScrollRevealText
                as="h2"
                text="CUT TO ENDURE"
                className="type-h1 font-cinzel font-normal tracking-tight text-white uppercase"
              />
            </div>
            <div className="lg:col-span-5">
              <ScrollRevealText
                as="p"
                text="Full-grain South African leather crafted to outlast trends."
                className="type-body-1 text-white/95"
              />
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {STORYBRAND_STEPS.map((item) => (
              <div
                key={item.step}
                className="border border-white/25 bg-white/95 p-8 text-[#0A0A0A] shadow-[0_20px_50px_rgba(0,0,0,0.35)]"
              >
                <span className="font-cinzel text-2xl text-[#BC0A0F]">{item.step}</span>
                <h3 className="font-cinzel mt-4 text-xl font-medium text-[#0A0A0A]">
                  {item.title}
                </h3>
                <ScrollRevealText
                  as="p"
                  text={item.copy}
                  className="font-questrial mt-3 text-sm leading-relaxed text-[#2B2B2B]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Casa Momo-Inspired GBP Recent Reviews Marquee & Draggable Horizontal Strip */}
      <RecentReviewsSection />

      <ClientFavoriteSection />
      <SiteFooter
        onNavigate={(target) => onScrollTo(target)}
        topWaveSplitDesktop={{ left: '#FFFFFF', right: '#BC0A0F' }}
      />
    </>
  );
};
