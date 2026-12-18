import React, { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';

export type LegalTab = 'copyright' | 'privacy';

interface LegalModalProps {
  activeTab: LegalTab | null;
  onTabChange: (tab: LegalTab) => void;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ activeTab, onTabChange, onClose }) => {
  useEffect(() => {
    if (!activeTab) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeTab, onClose]);

  if (!activeTab) return null;

  const year = new Date().getFullYear();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div
        data-lenis-prevent
        className="relative z-10 max-h-[88dvh] w-full max-w-2xl overflow-y-auto border border-[#ECEFEB] bg-white text-[#0A0A0A] shadow-[0_30px_90px_rgba(0,0,0,0.3)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#ECEFEB] px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-[#BC0A0F]" />
            <div>
              <h2 id="legal-modal-title" className="font-cinzel text-lg font-medium uppercase sm:text-xl">
                XD Leather Accessories Legal Notice
              </h2>
              <p className="font-questrial text-xs text-[#666]">
                10 Van Beek Street, New Doornfontein, Johannesburg
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal policy"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#ECEFEB] text-[#0A0A0A] transition hover:border-[#0A0A0A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-[#ECEFEB] bg-[#ECEFEB]/30 px-6 py-3 sm:px-8">
          <button
            type="button"
            onClick={() => onTabChange('copyright')}
            className={`font-questrial cursor-pointer rounded-full px-4 py-2 text-xs tracking-[0.14em] uppercase transition ${
              activeTab === 'copyright'
                ? 'bg-[#BC0A0F] text-white'
                : 'border border-[#ECEFEB] bg-white text-[#444] hover:border-[#0A0A0A]'
            }`}
          >
            Copyright Policy
          </button>
          <button
            type="button"
            onClick={() => onTabChange('privacy')}
            className={`font-questrial cursor-pointer rounded-full px-4 py-2 text-xs tracking-[0.14em] uppercase transition ${
              activeTab === 'privacy'
                ? 'bg-[#BC0A0F] text-white'
                : 'border border-[#ECEFEB] bg-white text-[#444] hover:border-[#0A0A0A]'
            }`}
          >
            Privacy & Terms
          </button>
        </div>

        {/* Body */}
        <div className="font-questrial space-y-5 px-6 py-6 text-sm leading-relaxed text-[#2B2B2B] sm:px-8 sm:py-7">
          {activeTab === 'copyright' ? (
            <>
              <div className="border-l-2 border-[#BC0A0F] pl-4">
                <p className="font-cinzel text-base font-medium text-[#0A0A0A]">
                  Copyright Notice & Intellectual Property
                </p>
                <p className="mt-1 text-xs text-[#666]">
                  Effective {year} | XD Leather Accessories (Pty) Ltd, Johannesburg, South Africa
                </p>
              </div>

              <p>
                All content displayed on this website, including original handbag and accessory
                patterns, bespoke naming, studio photography, visual layouts, editorial copy, brand
                marks, and source code, is the exclusive intellectual property of XD Leather
                Accessories (Pty) Ltd.
              </p>

              <p>
                This work is protected under the South African Copyright Act (Act 98 of 1978) and
                applicable international intellectual property conventions.
              </p>

              <div className="grid grid-cols-1 gap-4 border border-[#ECEFEB] bg-[#ECEFEB]/25 p-4 sm:grid-cols-2">
                <div>
                  <h3 className="font-cinzel text-xs font-semibold tracking-[0.14em] text-[#0A0A0A] uppercase">
                    Permitted Use
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#444]">
                    Visitors may browse, inspect pieces, and share direct links to official XD
                    Leather pages for personal shopping or press attribution with clear credit.
                  </p>
                </div>
                <div>
                  <h3 className="font-cinzel text-xs font-semibold tracking-[0.14em] text-[#BC0A0F] uppercase">
                    Restricted Actions
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#444]">
                    Commercial reproduction, pattern copying, automated scraping, redistribution of
                    product imagery, or misrepresentation of XD Leather trademarks is strictly
                    prohibited without written consent.
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#555]">
                For editorial licensing, press asset permissions, or copyright inquiries, contact our
                Johannesburg studio at{' '}
                <a
                  href="mailto:atelier@xdleather.co.za"
                  className="text-[#BC0A0F] underline underline-offset-4"
                >
                  atelier@xdleather.co.za
                </a>
                .
              </p>
            </>
          ) : (
            <>
              <div className="border-l-2 border-[#BC0A0F] pl-4">
                <p className="font-cinzel text-base font-medium text-[#0A0A0A]">
                  Privacy Policy (POPIA) & Atelier Terms
                </p>
                <p className="mt-1 text-xs text-[#666]">
                  Committed to transparent data stewardship and handcrafted quality
                </p>
              </div>

              <p>
                In accordance with the Protection of Personal Information Act (POPIA), XD Leather
                Accessories collects your name, email, phone number, and delivery address solely to
                process orders, coordinate insured courier dispatch, and respond to bespoke
                commission briefs. We never sell or share client details with third parties.
              </p>

              <p>
                Every XD Leather piece is cut from natural South African full-grain cowhide in our
                New Doornfontein workshop. Subtle grain variations affirm genuine hide character.
                Custom debossed and bespoke commissions are handcrafted to order with turnaround
                times confirmed prior to crafting.
              </p>

              <p className="text-xs text-[#555]">
                Reach our team anytime via WhatsApp at 076 243 6712 or{' '}
                <a
                  href="mailto:atelier@xdleather.co.za"
                  className="text-[#BC0A0F] underline underline-offset-4"
                >
                  atelier@xdleather.co.za
                </a>
                .
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#ECEFEB] px-6 py-4 sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="font-questrial cursor-pointer rounded-full bg-[#0A0A0A] px-6 py-2.5 text-xs tracking-[0.16em] text-white uppercase transition hover:bg-[#BC0A0F]"
          >
            Close Notice
          </button>
        </div>
      </div>
    </div>
  );
};
