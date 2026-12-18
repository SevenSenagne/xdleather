import React from 'react';
import { HeroSection } from '../components/HeroSection';
import { BundlesSection } from '../components/BundlesSection';
import { RecentReviewsSection } from '../components/RecentReviewsSection';
import { ClientFavoriteSection } from '../components/ClientFavoriteSection';
import { SiteFooter } from '../components/SiteFooter';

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
  return (
    <>
      <HeroSection loaderDone={loaderDone} onScrollTo={onScrollTo} />
      <BundlesSection />

      {/* StoryBrand 3-Step Plan */}
      <section className="bg-white px-[4.5vw] pt-20 pb-14 text-[#0A0A0A] sm:pt-24 sm:pb-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 items-end gap-8 border-b border-[#ECEFEB] pb-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="type-h1 font-cinzel font-normal tracking-tight text-[#0A0A0A] uppercase">
                CUT TO ENDURE
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="type-body-1 text-[#2B2B2B]">
                Full-grain South African leather crafted to outlast trends.
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {STORYBRAND_STEPS.map((item) => (
              <div key={item.step} className="border border-[#ECEFEB] bg-white p-8">
                <span className="font-cinzel text-2xl text-[#BC0A0F]">{item.step}</span>
                <h3 className="font-cinzel mt-4 text-xl font-medium text-[#0A0A0A]">
                  {item.title}
                </h3>
                <p className="font-questrial mt-3 text-sm leading-relaxed text-[#333]">
                  {item.copy}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Casa Momo-Inspired GBP Recent Reviews Marquee & Draggable Horizontal Strip */}
      <RecentReviewsSection />

      <ClientFavoriteSection />
      <SiteFooter onNavigate={(target) => onScrollTo(target)} />
    </>
  );
};
