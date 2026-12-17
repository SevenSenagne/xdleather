import React from 'react';
import { ArrowRight } from 'lucide-react';
import { HeroSection } from '../components/HeroSection';
import { BundlesSection } from '../components/BundlesSection';
import { ClientFavoriteSection } from '../components/ClientFavoriteSection';
import { SiteFooter } from '../components/SiteFooter';
import type { PageRoute } from '../types/routes';

interface HomePageProps {
  loaderDone: boolean;
  onScrollTo: (target: string) => void;
  onNavigate: (route: PageRoute) => void;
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

const PAGE_DIRECTORY: { title: string; summary: string; route: PageRoute }[] = [
  {
    title: 'Shop the Atelier',
    summary: 'Signature bags, duffles, cardholders, and curated sets.',
    route: '/shop',
  },
  {
    title: 'The Craft',
    summary: 'Ethical hides, hand-cut panels, and solid brass.',
    route: '/craft',
  },
  {
    title: 'The Maker',
    summary: 'Meet Xolelwa Dwadwa at 10 Van Beek Street.',
    route: '/maker',
  },
  {
    title: 'Bespoke',
    summary: 'Custom blind debossing, hide colors, and gifting.',
    route: '/bespoke',
  },
  {
    title: 'Client Stories',
    summary: 'Real journeys from repeat collectors across South Africa.',
    route: '/stories',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  loaderDone,
  onScrollTo,
  onNavigate,
}) => {
  return (
    <>
      <HeroSection loaderDone={loaderDone} onScrollTo={onScrollTo} />
      <BundlesSection />

      {/* StoryBrand 3-Step Plan & Multi-Page Directory */}
      <section className="bg-white px-[4.5vw] py-20 text-[#0A0A0A] sm:py-28">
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

          {/* 3-Step Plan */}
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

          {/* Explore Every Individual Page */}
          <div className="mt-20 border-t border-[#ECEFEB] pt-14">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <h3 className="font-cinzel text-3xl font-medium text-[#0A0A0A] sm:text-4xl">
                Explore Our Pages
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="font-questrial inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#BC0A0F] px-6 py-3 text-xs tracking-[0.16em] text-white uppercase transition hover:bg-[#96080C]"
              >
                <span>Shop All Pieces</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {PAGE_DIRECTORY.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className="group flex cursor-pointer flex-col justify-between border border-[#ECEFEB] bg-white p-6 text-left transition hover:-translate-y-1 hover:border-[#0A0A0A] hover:shadow-md"
                >
                  <div>
                    <h4 className="font-cinzel text-lg font-medium text-[#0A0A0A] group-hover:text-[#BC0A0F]">
                      {item.title}
                    </h4>
                    <p className="font-questrial mt-2 text-xs leading-relaxed text-[#555]">
                      {item.summary}
                    </p>
                  </div>
                  <span className="font-questrial mt-6 inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] text-[#0A0A0A] uppercase">
                    <span>Open Page</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ClientFavoriteSection />
      <SiteFooter onNavigate={(target) => onScrollTo(target)} />
    </>
  );
};
