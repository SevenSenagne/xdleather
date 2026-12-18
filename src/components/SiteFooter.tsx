import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { LegalModal, type LegalTab } from './LegalModal';
import { WaveSectionTransition } from './WaveSectionTransition';
import { ScrollRevealText } from './ScrollRevealText';
import type { PageRoute } from '../types/routes';

gsap.registerPlugin(ScrollTrigger);

interface SiteFooterProps {
  onNavigate: (target: string) => void;
  onBackToTop?: () => void;
  topWaveFrom?: string;
  topWaveSplitDesktop?: { left: string; right: string };
}

const FOOTER_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: '/' },
  { label: 'Shop', route: '/shop' },
  { label: 'The Craft', route: '/craft' },
  { label: 'The Maker', route: '/maker' },
  { label: 'Bespoke', route: '/bespoke' },
  { label: 'Client Stories', route: '/stories' },
];

const WHATSAPP_URL =
  'https://wa.me/27762436712?text=Hello%20XD%20Leather%20Accessories%2C%20I%20would%20like%20to%20inquire%20about%20your%20handcrafted%20leather%20pieces.';

const SOCIAL_LINKS = [
  { label: 'Instagram', href: 'https://www.instagram.com/xd_leatheraccessories/' },
  { label: 'Facebook', href: 'https://www.facebook.com/XDLeather/' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@xd_leather' },
  { label: 'WhatsApp', href: WHATSAPP_URL },
];

export const SiteFooter: React.FC<SiteFooterProps> = ({
  onNavigate,
  onBackToTop,
  topWaveFrom = '#BC0A0F',
  topWaveSplitDesktop,
}) => {
  const { subscribeNewsletter } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);

  const blackBandRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const band = blackBandRef.current;
    const mark = wordmarkRef.current;
    if (!band || !mark) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        mark,
        { yPercent: -38, opacity: 0.28 },
        {
          yPercent: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: band,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: true,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, blackBandRef);

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    await subscribeNewsletter(email);
    setSubscribed(true);
    setEmail('');
  };

  const handleBackToTop = () => {
    if (onBackToTop) {
      onBackToTop();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="relative w-full overflow-hidden">
      <WaveSectionTransition
        fromColor={topWaveFrom}
        splitDesktopColors={topWaveSplitDesktop}
        showGrid
      />

      {/* Upper Architectural White Section */}
      <div className="relative z-10 border-t border-[#ECEFEB] bg-white px-[4.5vw] pt-24 pb-10 text-[#0A0A0A] sm:pt-28 sm:pb-12">
        {/* Top 3-Column Row */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Col 1: StoryBrand Prompt + Bold Underlined WhatsApp CTA */}
          <div className="lg:col-span-5">
            <ScrollRevealText
              as="p"
              text="Talk to us about your piece"
              className="font-questrial text-[clamp(1.5rem,2.4vw,2.6rem)] leading-tight text-[#7D7A74]"
            />
            <div className="mt-1">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="tc-underline font-questrial text-[clamp(1.5rem,2.4vw,2.6rem)] leading-tight text-[#0A0A0A] transition-opacity hover:opacity-80"
              >
                WhatsApp us
              </a>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/bespoke')}
              className="tc-hover-line font-questrial mt-5 cursor-pointer text-xs tracking-[0.14em] text-[#555] uppercase transition hover:text-[#BC0A0F]"
            >
              Or request a bespoke commission
            </button>
          </div>

          {/* Col 2: Vertical Page Directory */}
          <div className="lg:col-span-3">
            <ul className="space-y-1.5">
              {FOOTER_LINKS.map((item) => (
                <li key={item.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="tc-hover-line font-questrial cursor-pointer text-sm text-[#0A0A0A] transition hover:text-[#BC0A0F]"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Architectural Single-Letter Contact Directory */}
          <div className="font-questrial space-y-4 text-sm text-[#0A0A0A] lg:col-span-4">
            <div className="grid grid-cols-[24px_1fr] gap-3">
              <span className="text-[#777]">L</span>
              <div className="leading-snug">
                <p>10 Van Beek Street</p>
                <p>New Doornfontein</p>
                <p>Johannesburg, 2094</p>
              </div>
            </div>

            <div className="grid grid-cols-[24px_1fr] gap-3">
              <span className="text-[#777]">W</span>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="tc-hover-line w-fit transition hover:text-[#BC0A0F]"
              >
                WhatsApp 076 243 6712
              </a>
            </div>

            <div className="grid grid-cols-[24px_1fr] gap-3">
              <span className="text-[#777]">P</span>
              <a
                href="tel:+27762436712"
                className="tc-hover-line w-fit transition hover:text-[#BC0A0F]"
              >
                +27 76 243 6712
              </a>
            </div>

            <div className="grid grid-cols-[24px_1fr] gap-3">
              <span className="text-[#777]">E</span>
              <a
                href="mailto:atelier@xdleather.co.za"
                className="tc-hover-line w-fit transition hover:text-[#BC0A0F]"
              >
                atelier@xdleather.co.za
              </a>
            </div>
          </div>
        </div>

        {/* Bottom 4-Slot Utility Row */}
        <div className="mt-16 grid grid-cols-1 items-end gap-6 sm:mt-24 sm:grid-cols-2 lg:grid-cols-12">
          {/* Slot 1: Label */}
          <div className="lg:col-span-3">
            <span className="font-questrial text-xs text-[#0A0A0A] sm:text-sm">
              Subscribe to our newsletter
            </span>
          </div>

          {/* Slot 2: Minimal Bottom-Bordered Email Newsletter Input */}
          <div className="lg:col-span-3">
            {subscribed ? (
              <div className="flex items-center justify-between border-b border-[#0A0A0A] pb-1.5">
                <span className="font-questrial text-xs text-[#0A0A0A] sm:text-sm">
                  Thank you. You are on the atelier list.
                </span>
                <button
                  type="button"
                  onClick={() => setSubscribed(false)}
                  className="font-questrial cursor-pointer text-[11px] text-[#666] underline"
                >
                  Reset
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="group flex items-center justify-between gap-2 border-b border-[#0A0A0A] pb-1.5"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address for newsletter"
                  className="font-questrial w-full bg-transparent text-xs text-[#0A0A0A] placeholder:text-[#8A8782] focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="cursor-pointer text-[#0A0A0A] transition-transform duration-300 group-hover:translate-x-1 hover:text-[#BC0A0F]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>

          {/* Slot 3: Back to top */}
          <div className="lg:col-span-3 lg:text-center">
            <button
              type="button"
              onClick={handleBackToTop}
              className="font-questrial cursor-pointer text-xs text-[#A8A5A0] transition hover:text-[#0A0A0A] sm:text-sm"
            >
              Back to top
            </button>
          </div>

          {/* Slot 4: Official XD Leather Social Media Links */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 lg:col-span-3 lg:justify-end">
            {SOCIAL_LINKS.map((social, idx) => (
              <React.Fragment key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tc-hover-line font-questrial text-xs text-[#0A0A0A] transition hover:text-[#BC0A0F] sm:text-sm"
                >
                  {social.label}
                </a>
                {idx < SOCIAL_LINKS.length - 1 && (
                  <span className="font-questrial text-xs text-[#0A0A0A]">,</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Jet-Black Monumental Wordmark Curtain */}
      <div
        ref={blackBandRef}
        className="overflow-hidden bg-[#0A0A0A] px-[4.5vw] pt-4 pb-6 text-white sm:pt-6 sm:pb-8"
      >
        <div className="overflow-hidden">
          <svg
            ref={wordmarkRef}
            viewBox="0 0 1200 175"
            className="block h-auto w-full select-none will-change-transform"
            aria-label="XD LEATHER"
          >
            <text
              x="600"
              y="148"
              textAnchor="middle"
              textLength="1190"
              lengthAdjust="spacingAndGlyphs"
              fill="#FFFFFF"
              className="font-cinzel"
              style={{
                fontSize: '158px',
                fontWeight: 500,
                letterSpacing: '0.02em',
              }}
            >
              XD LEATHER
            </text>
          </svg>
        </div>

        {/* Bottom 4-Column Legal & Owner Portal Strip */}
        <div className="font-questrial mt-5 grid grid-cols-1 items-center gap-2.5 text-center text-[11px] text-white/60 sm:grid-cols-2 sm:gap-3 sm:text-left lg:grid-cols-4">
          <span>All rights reserved © XD Leather Accessories {new Date().getFullYear()}</span>
          <div className="sm:text-right lg:text-center">
            <button
              type="button"
              onClick={() => setLegalTab('copyright')}
              className="cursor-pointer text-white/75 underline underline-offset-4 transition hover:text-white"
            >
              Copyright Policy
            </button>
          </div>
          <div className="lg:text-center">
            <button
              type="button"
              onClick={() => setLegalTab('privacy')}
              className="cursor-pointer text-white/75 underline underline-offset-4 transition hover:text-white"
            >
              Privacy & Terms
            </button>
          </div>
          <div className="sm:text-right">
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="cursor-pointer text-white/75 underline underline-offset-4 transition hover:text-white"
            >
              Owner Portal
            </button>
          </div>
        </div>
      </div>

      <LegalModal
        activeTab={legalTab}
        onTabChange={(tab) => setLegalTab(tab)}
        onClose={() => setLegalTab(null)}
      />
    </footer>
  );
};
