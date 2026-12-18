import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { FIKILE_PRODUCT } from '../data/catalog';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { WaveSectionTransition } from './WaveSectionTransition';
import { ScrollRevealText } from './ScrollRevealText';

export const ClientFavoriteSection: React.FC = () => {
  const { addToCart, openProductModal } = useCart();
  const { activeProducts } = useStore();
  const fikile = activeProducts.find((p) => p.id === 'fikile-crossbody') || FIKILE_PRODUCT;
  const sectionRef = useRef<HTMLElement>(null);
  const photoWrapRef = useRef<HTMLDivElement>(null);
  const textColRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    let played = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (played) return;
        if (entries.some((e) => e.isIntersecting)) {
          played = true;
          observer.disconnect();
          if (photoWrapRef.current) {
            gsap.from(photoWrapRef.current, {
              scale: 1.02,
              duration: 0.6,
              ease: 'power3.out',
              clearProps: 'transform',
            });
          }
          const textChildren = textColRef.current?.children
            ? Array.from(textColRef.current.children)
            : [];
          if (textChildren.length > 0) {
            gsap.from(textChildren, {
              y: 16,
              duration: 0.5,
              stagger: 0.06,
              ease: 'power3.out',
              clearProps: 'transform',
            });
          }
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="fikile"
      ref={sectionRef}
      className="relative grid min-h-[86vh] w-full grid-cols-1 overflow-hidden border-y border-[#ECEFEB] lg:grid-cols-2"
    >
      <WaveSectionTransition fromColor="#FFFFFF" />

      {/* Left Half: Pure White Mat Framing Fikile "Arrived" Polaroid */}
      <div className="flex items-center justify-center bg-white px-8 pt-16 pb-8 sm:p-14 lg:p-16">
        <div
          ref={photoWrapRef}
          onClick={() => openProductModal(fikile, 'Classic Black')}
          className="group relative w-full max-w-[540px] cursor-pointer overflow-hidden bg-white shadow-[0_24px_60px_rgba(0,0,0,0.08)]"
        >
          <img
            src={fikile.image || '/assets/fikile-polaroid.jpg'}
            alt="Fikile Arrived Leather Crossbody"
            loading="eager"
            decoding="async"
            className="h-auto w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
        </div>
      </div>

      {/* Right Half: Signature Crimson Panel (#BC0A0F) */}
      <div className="flex items-center justify-center bg-[#BC0A0F] px-8 py-20 text-center text-white sm:px-14 lg:px-20">
        <div ref={textColRef} className="flex max-w-xl flex-col items-center">
          <span className="font-questrial text-xs tracking-[0.25em] text-white/95 uppercase sm:text-sm">
            CLIENT FAVORITE
          </span>

          <h2 className="mt-6 flex flex-wrap items-baseline justify-center gap-3 leading-none">
            <span className="font-cinzel text-[clamp(1.6rem,2.6vw,2.75rem)] font-normal text-white">
              Meet
            </span>
            <span className="font-satisfy text-[clamp(3.2rem,5.4vw,5.4rem)] text-white">
              Fikile
            </span>
          </h2>

          <ScrollRevealText
            as="p"
            text="Structured full-grain cowhide with unmistakable poise. Built to move effortlessly from morning meetings to evening dinners."
            className="type-body-1 mt-6 max-w-[34ch] text-center font-normal text-white/95"
          />

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => addToCart(fikile, 'Classic Black')}
              className="type-btn cursor-pointer rounded-full bg-black px-8 py-4 text-white shadow-[0_14px_34px_rgba(0,0,0,0.3)] transition-all duration-100 hover:-translate-y-0.5 hover:bg-[#161616] hover:ring-2 hover:ring-white/60"
            >
              Shop Fikile in Classic Black
            </button>
            <button
              type="button"
              onClick={() => openProductModal(fikile, 'Arrived Coral Red')}
              className="font-questrial cursor-pointer rounded-full border border-white/45 px-5 py-3 text-xs tracking-[0.16em] text-white uppercase transition hover:border-white hover:bg-white/10"
            >
              View Coral & Details
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
