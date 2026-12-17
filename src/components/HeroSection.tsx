import React from 'react';
import { ChevronDown } from 'lucide-react';
import { CurveSlider } from './CurveSlider';

interface HeroSectionProps {
  loaderDone: boolean;
  onScrollTo: (targetId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ loaderDone, onScrollTo }) => {
  return (
    <section
      id="home"
      className="relative flex h-[100dvh] min-h-[580px] w-full flex-col justify-between overflow-hidden bg-white px-[4.5vw] pt-12 pb-4 text-[#0A0A0A] sm:pt-14"
    >
      {/* Circular Showroom Gallery Background at 90% Opacity */}
      <img
        src="/assets/hero-gallery-bg.jpg"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-90"
      />

      {/* Upper Hero Typography + Concave Cylindrical Slider positioned cleanly ABOVE the couch */}
      <div className="relative z-20 mt-1 flex flex-col items-center">
        <div className="overflow-visible px-4 text-center">
          <h1
            data-seg-reveal-title
            className="font-princess pt-1 text-center text-[clamp(30px,min(4.3vw,7vh),88px)] leading-[1.24] text-[#0A0A0A]"
          >
            Quiet Luxury, Cut to Endure.
          </h1>
        </div>

        <p className="font-questrial mx-auto mt-0.5 max-w-[54ch] text-center text-[clamp(0.84rem,min(1vw,1.8vh),1.08rem)] leading-snug text-[#2B2B2B]">
          Handcrafted South African full-grain leather built to hold its shape for years.
        </p>

        <div data-seg-reveal-media className="-mx-[4.5vw] mt-2 w-screen">
          <CurveSlider isReady={loaderDone} />
        </div>
      </div>

      {/* Bottom 3-Column Hero Anchor fitting comfortably above the fold */}
      <div className="relative z-20 mt-auto flex flex-wrap items-end justify-between gap-4 pt-1">
        {/* Left: Collector Rating */}
        <div className="font-questrial text-[11px] leading-snug text-[#0A0A0A] sm:text-xs">
          <div className="flex items-center gap-1 tracking-wider">
            <span>★★★★★</span>
            <span className="font-medium">4.9 •</span>
          </div>
          <div className="text-[#2B2B2B]">
            Loved by Repeat
            <br />
            Collectors
          </div>
        </div>

        {/* Center: Explore Our Bundles + Signature #BC0A0F Circle */}
        <button
          type="button"
          onClick={() => onScrollTo('#bundles')}
          className="group mx-auto flex cursor-pointer flex-col items-center gap-1.5 sm:mx-0"
        >
          <span className="font-questrial text-[11px] tracking-[0.14em] text-[#0A0A0A] uppercase transition group-hover:text-[#BC0A0F] sm:text-xs">
            EXPLORE OUR BUNDLES
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#BC0A0F] text-white shadow-[0_10px_24px_rgba(188,10,15,0.3)] transition-transform duration-300 group-hover:translate-y-1">
            <ChevronDown className="h-4 w-4" />
          </span>
        </button>

        {/* Right: XD Leather Crest Seal */}
        <button
          type="button"
          onClick={() => onScrollTo('/craft')}
          aria-label="Explore The Craft page"
          className="cursor-pointer overflow-hidden rounded-sm border border-[#ECEFEB] shadow-sm transition hover:scale-105"
        >
          <img
            src="/assets/xd-crest.jpg"
            alt="XD Leather Accessories Seal"
            fetchPriority="high"
            decoding="async"
            className="h-12 w-12 object-cover sm:h-14 sm:w-14"
          />
        </button>
      </div>
    </section>
  );
};
