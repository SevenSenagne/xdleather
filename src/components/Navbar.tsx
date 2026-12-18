import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useCart } from '../context/CartContext';
import type { PageRoute } from '../types/routes';

interface NavbarProps {
  loaderDone: boolean;
  currentRoute: PageRoute;
  onNavigate: (target: string, onMidpointExtra?: () => void) => void;
}

const PRIMARY_LINKS: { index: string; label: string; target: PageRoute }[] = [
  { index: '01', label: 'SHOP', target: '/shop' },
  { index: '02', label: 'THE CRAFT', target: '/craft' },
  { index: '03', label: 'THE MAKER', target: '/maker' },
  { index: '04', label: 'BESPOKE', target: '/bespoke' },
  { index: '05', label: 'CLIENT STORIES', target: '/stories' },
];

const SECONDARY_LINKS = [
  { label: 'HOME', target: '/' },
  { label: 'BUNDLES', target: '/#bundles' },
  { label: 'MEET FIKILE', target: '/#fikile' },
  { label: 'YOUR BAG', target: 'CART' },
];

export const Navbar: React.FC<NavbarProps> = ({ loaderDone, currentRoute, onNavigate }) => {
  const { itemCount, openCart } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredPrimary, setHoveredPrimary] = useState<string | null>(null);
  const [hoveredSecondary, setHoveredSecondary] = useState<string | null>(null);

  const curtainRef = useRef<HTMLDivElement>(null);
  const primaryLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const indexRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const secondaryLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const metaRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (curtainRef.current) {
      gsap.set(curtainRef.current, { clipPath: 'inset(0% 0% 100% 0%)' });
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openMenu = useCallback(() => {
    if (!curtainRef.current) return;
    tlRef.current?.kill();
    setIsOpen(true);
    document.body.style.overflow = 'hidden';

    const primaryLines = primaryLineRefs.current.filter(Boolean);
    const indices = indexRefs.current.filter(Boolean);
    const secondaryLines = secondaryLineRefs.current.filter(Boolean);

    const tl = gsap.timeline();
    tlRef.current = tl;

    tl.fromTo(
      curtainRef.current,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.45,
        ease: 'expo.inOut',
      },
      0
    )
      .fromTo(
        primaryLines,
        { yPercent: 118, rotate: 3.5, transformOrigin: 'left bottom' },
        {
          yPercent: 0,
          rotate: 0,
          duration: 0.42,
          stagger: 0.035,
          ease: 'power4.out',
        },
        0.1
      )
      .fromTo(
        indices,
        { opacity: 0, y: 12 },
        {
          opacity: 0.72,
          y: 0,
          duration: 0.35,
          stagger: 0.035,
          ease: 'power3.out',
        },
        0.12
      )
      .fromTo(
        secondaryLines,
        { yPercent: 115, rotate: 2.5, transformOrigin: 'left bottom' },
        {
          yPercent: 0,
          rotate: 0,
          duration: 0.38,
          stagger: 0.03,
          ease: 'power4.out',
        },
        0.14
      )
      .fromTo(
        metaRef.current,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: 'power3.out',
        },
        0.22
      );
  }, []);

  const closeMenu = useCallback((afterClose?: () => void) => {
    if (!curtainRef.current) return;
    tlRef.current?.kill();

    const primaryLines = primaryLineRefs.current.filter(Boolean);
    const indices = indexRefs.current.filter(Boolean);
    const secondaryLines = secondaryLineRefs.current.filter(Boolean);

    const tl = gsap.timeline({
      onComplete: () => {
        setIsOpen(false);
        setHoveredPrimary(null);
        setHoveredSecondary(null);
        document.body.style.overflow = '';
        if (afterClose) afterClose();
      },
    });
    tlRef.current = tl;

    tl.to(
      [...primaryLines, ...secondaryLines],
      {
        yPercent: 118,
        rotate: 2.5,
        duration: 0.22,
        stagger: 0.015,
        ease: 'power3.in',
      },
      0
    )
      .to(
        [...indices, metaRef.current],
        {
          opacity: 0,
          duration: 0.16,
          ease: 'power2.in',
        },
        0
      )
      .to(
        curtainRef.current,
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.35,
          ease: 'expo.inOut',
        },
        0.06
      );
  }, []);

  const closeMenuSilent = useCallback(() => {
    tlRef.current?.kill();
    setIsOpen(false);
    setHoveredPrimary(null);
    setHoveredSecondary(null);
    document.body.style.overflow = '';
    if (curtainRef.current) {
      gsap.set(curtainRef.current, { clipPath: 'inset(0% 0% 100% 0%)' });
    }
  }, []);

  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        closeMenu();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeMenu]);

  const handleLinkNavigation = (target: string) => {
    if (target === 'CART') {
      closeMenu(() => openCart());
      return;
    }
    if (isOpen) {
      onNavigate(target, closeMenuSilent);
    } else {
      onNavigate(target);
    }
  };

  return (
    <>
      {/* Persistent Top Header Bar */}
      <header
        className={`fixed top-0 right-0 left-0 z-[85] px-[4.5vw] py-4 transition-colors duration-300 ${
          !loaderDone ? 'pointer-events-none opacity-0' : 'opacity-100'
        } ${
          isOpen
            ? 'bg-transparent text-white'
            : isScrolled
              ? 'border-b border-[#ECEFEB]/80 bg-white/92 text-[#0A0A0A] backdrop-blur-md'
              : 'bg-transparent text-[#0A0A0A]'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          {/* Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleLinkNavigation('/');
            }}
            className="font-questrial whitespace-nowrap text-[clamp(0.82rem,1.45vw,1.65rem)] tracking-[0.12em] uppercase transition-opacity hover:opacity-75"
          >
            XD LEATHER ACCESSORIES
          </a>

          {/* Primary Top Links + Masked Roll MENU / CLOSE Trigger */}
          <nav className="flex items-center gap-4 sm:gap-10">
            <button
              type="button"
              onClick={() => handleLinkNavigation('/')}
              className={`type-link hidden cursor-pointer tracking-[0.14em] uppercase transition sm:inline-block ${
                isOpen
                  ? 'hover:text-white/75'
                  : currentRoute === '/'
                    ? 'text-[#BC0A0F]'
                    : 'hover:text-[#BC0A0F]'
              }`}
            >
              HOME
            </button>
            <button
              type="button"
              onClick={() => handleLinkNavigation('/shop')}
              className={`type-link hidden cursor-pointer tracking-[0.14em] uppercase transition sm:inline-block ${
                isOpen
                  ? 'hover:text-white/75'
                  : currentRoute === '/shop'
                    ? 'text-[#BC0A0F]'
                    : 'hover:text-[#BC0A0F]'
              }`}
            >
              SHOP
            </button>
            <button
              type="button"
              onClick={() => {
                if (isOpen) {
                  closeMenu(() => openCart());
                } else {
                  openCart();
                }
              }}
              className={`type-link relative flex cursor-pointer items-center gap-1.5 tracking-[0.14em] uppercase transition ${
                isOpen ? 'hover:text-white/75' : 'hover:text-[#BC0A0F]'
              }`}
            >
              <span>CART</span>
              {itemCount > 0 && (
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-medium transition-colors ${
                    isOpen ? 'bg-white text-[#BC0A0F]' : 'bg-[#BC0A0F] text-white'
                  }`}
                >
                  {itemCount}
                </span>
              )}
            </button>

            {/* Masked Text Roll MENU / CLOSE Toggle */}
            <button
              type="button"
              onClick={() => (isOpen ? closeMenu() : openMenu())}
              aria-expanded={isOpen}
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`type-link relative cursor-pointer tracking-[0.14em] uppercase transition ${
                isOpen ? 'text-white hover:opacity-75' : 'text-[#0A0A0A] hover:text-[#BC0A0F]'
              }`}
            >
              <span className="relative block h-[1.25em] overflow-hidden">
                <span
                  className={`block transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                    isOpen ? '-translate-y-full' : 'translate-y-0'
                  }`}
                >
                  MENU
                </span>
                <span
                  className={`block transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                    isOpen ? '-translate-y-full' : 'translate-y-0'
                  }`}
                >
                  CLOSE
                </span>
              </span>
            </button>
          </nav>
        </div>
      </header>

      {/* Fullscreen Top-Down Crimson Curtain Overlay */}
      <div
        ref={curtainRef}
        data-lenis-prevent
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-[80] flex flex-col justify-between overflow-y-auto bg-[#BC0A0F] px-[4.5vw] pt-24 pb-10 text-white will-change-[clip-path] sm:pt-28 sm:pb-12 ${
          isOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div className="my-auto grid w-full max-w-7xl grid-cols-1 items-end gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Monumental Masked Skewed-Rise Primary Page Links */}
          <div className="lg:col-span-8">
            <ul className="flex flex-col gap-2 sm:gap-3">
              {PRIMARY_LINKS.map((item, idx) => {
                const dimmed = hoveredPrimary !== null && hoveredPrimary !== item.label;
                const isActive = currentRoute === item.target;
                return (
                  <li key={item.label} className="flex items-baseline gap-4 sm:gap-7">
                    <span
                      ref={(el) => {
                        indexRefs.current[idx] = el;
                      }}
                      className="font-questrial w-6 shrink-0 text-xs tracking-[0.18em] text-white/70 sm:text-sm"
                    >
                      {item.index}
                    </span>

                    <div className="overflow-hidden pb-1">
                      <span
                        ref={(el) => {
                          primaryLineRefs.current[idx] = el;
                        }}
                        className="inline-block will-change-transform"
                      >
                        <button
                          type="button"
                          onClick={() => handleLinkNavigation(item.target)}
                          onMouseEnter={() => setHoveredPrimary(item.label)}
                          onMouseLeave={() => setHoveredPrimary(null)}
                          className={`font-cinzel cursor-pointer text-left text-[clamp(2rem,5vw,4.5rem)] leading-[1.06] font-normal tracking-tight uppercase transition-all duration-300 ${
                            isActive
                              ? 'text-white underline decoration-white/80 decoration-2 underline-offset-8'
                              : 'text-white'
                          } ${dimmed ? 'opacity-40' : 'opacity-100 hover:translate-x-2.5'}`}
                        >
                          {item.label}
                        </button>
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right Column: Secondary Stacked Links + Studio Details */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-4 lg:items-end lg:text-right">
            <ul className="flex flex-col gap-2.5">
              {SECONDARY_LINKS.map((item, idx) => {
                const dimmed = hoveredSecondary !== null && hoveredSecondary !== item.label;
                return (
                  <li key={item.label} className="overflow-hidden pb-0.5">
                    <span
                      ref={(el) => {
                        secondaryLineRefs.current[idx] = el;
                      }}
                      className="inline-block will-change-transform"
                    >
                      <button
                        type="button"
                        onClick={() => handleLinkNavigation(item.target)}
                        onMouseEnter={() => setHoveredSecondary(item.label)}
                        onMouseLeave={() => setHoveredSecondary(null)}
                        className={`font-questrial cursor-pointer text-[clamp(1.1rem,1.9vw,1.75rem)] tracking-[0.16em] text-white uppercase transition-all duration-300 ${
                          dimmed ? 'opacity-45' : 'opacity-100 hover:opacity-80'
                        }`}
                      >
                        {item.label}
                      </button>
                    </span>
                  </li>
                );
              })}
            </ul>

            <div
              ref={metaRef}
              className="flex items-center gap-4 border-t border-white/20 pt-5 lg:flex-row-reverse"
            >
              <img
                src="/assets/xd-crest.jpg"
                alt="XD Leather Crest"
                className="h-12 w-12 rounded-sm border border-white/25 object-cover"
              />
              <div className="font-questrial text-xs leading-relaxed text-white/90">
                <p className="font-satisfy text-base text-white">
                  Quiet Luxury, Cut to Endure.
                </p>
                <p>10 Van Beek St, New Doornfontein, Johannesburg</p>
                <button
                  type="button"
                  onClick={() => handleLinkNavigation('/admin')}
                  className="mt-1.5 cursor-pointer text-[11px] tracking-[0.14em] text-white/80 uppercase underline underline-offset-4 hover:text-white"
                >
                  Owner Portal
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
