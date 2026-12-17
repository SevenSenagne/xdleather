import React, { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SplitEditorialShowcase, type SplitChapter } from '../components/SplitEditorialShowcase';
import { useStore } from '../context/StoreContext';
import type { PageRoute } from '../types/routes';

interface BespokePageProps {
  onNavigate: (route: PageRoute) => void;
}

export const BespokePage: React.FC<BespokePageProps> = ({ onNavigate }) => {
  const { submitBespokeInquiry } = useStore();
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pieceType, setPieceType] = useState('Personalised Bible or Journal Cover');
  const [monogram, setMonogram] = useState('');
  const [notes, setNotes] = useState('');

  const chapters: SplitChapter[] = useMemo(
    () => [
      {
        index: '01',
        leftLabel: 'DEBOSSING',
        leftImage: '/assets/hero-bookmarks.jpg',
        leftImageWhiteBg: true,
        rightImage: '/assets/bundle-julile-bible.jpg',
        cardTitle: 'PERSONALIZED INITIALS',
        cardMeta: '01 / 04',
        paragraphs: [
          'Custom blind-debossed initials, names, or milestone dates pressed by brass stamp turn a fine leather cover into a lifelong keepsake.',
        ],
      },
      {
        index: '02',
        leftLabel: 'SHADES',
        leftImage: '/assets/hero-cardholders.jpg',
        leftImageWhiteBg: true,
        rightImage: '/assets/product-wrist-clutch.jpg',
        cardTitle: 'CURATED HIDE PALETTE',
        cardMeta: '02 / 04',
        paragraphs: [
          'Pair Chicago Green, Classic Black, Rust Cognac, or Saddle Tan hide with solid brass hardware tailored to your collection.',
        ],
      },
      {
        index: '03',
        leftLabel: 'CORPORATE',
        leftImage: '/assets/product-laptop-bag.jpg',
        rightImage: '/assets/bundle-homegoing-passport.jpg',
        cardTitle: 'EXECUTIVE & MILESTONE GIFTING',
        cardMeta: '03 / 04',
        paragraphs: [
          'Equip leadership teams and special events with custom-embossed passport holders, laptop sleeves, and cardholders crafted in Johannesburg.',
        ],
      },
      {
        index: '04',
        leftLabel: 'COMMISSION',
        leftImage: '/assets/hero-journal-cover.jpg',
        leftImageWhiteBg: true,
        rightImage: '/assets/product-round-bag.jpg',
        cardTitle: 'THREE SIMPLE STEPS',
        cardMeta: '04 / 04',
        paragraphs: [
          'Share your piece, approve your hide quote, and receive custom handcrafted leather delivered nationwide.',
        ],
        cta: {
          label: 'Start Commission Form',
          onClick: () => {
            document.getElementById('bespoke-form')?.scrollIntoView({ behavior: 'smooth' });
          },
        },
      },
    ],
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitBespokeInquiry({
      name,
      email,
      pieceType,
      monogram,
      notes,
    });
    setSubmitted(true);
  };

  return (
    <SplitEditorialShowcase
      pageTitle="Bespoke Commissions"
      introLeft="Generic store gifts rarely reflect the person or milestone being honored."
      introRight="Choose custom hides, brass hardware, and blind-debossed lettering tailored at our Johannesburg atelier."
      pageLabel="XD LEATHER • BESPOKE"
      chapters={chapters}
      closingStatement="Cut to order. Marked for life."
      nextPage={{ label: 'Client Stories', path: '/stories' }}
      onNavigate={onNavigate}
    >
      {/* Interactive Bespoke Commission Request Section */}
      <section
        id="bespoke-form"
        className="border-t border-[#ECEFEB] bg-white px-[4.5vw] py-20 sm:py-24"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-cinzel text-3xl font-medium text-[#0A0A0A] sm:text-4xl">
              Request Your Bespoke Piece
            </h2>
            <p className="font-questrial mt-4 text-sm leading-relaxed text-[#333] sm:text-base">
              Share your dimensions, hide shade, and embossing text for a custom quote within one business day.
            </p>
            <div className="font-questrial mt-8 space-y-2 border-t border-[#ECEFEB] pt-6 text-xs text-[#555]">
              <p>Studio Address: 10 Van Beek St, New Doornfontein, Johannesburg</p>
              <p>Email: atelier@xdleather.co.za</p>
            </div>
          </div>

          <div className="border border-[#ECEFEB] bg-[#ECEFEB]/30 p-7 sm:p-9 lg:col-span-7">
            {submitted ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <CheckCircle2 className="h-12 w-12 text-[#BC0A0F]" />
                <h3 className="font-cinzel mt-4 text-2xl text-[#0A0A0A]">
                  Commission Brief Received
                </h3>
                <p className="font-questrial mt-2 max-w-md text-sm text-[#444]">
                  Thank you, {name || 'Collector'}. Our Johannesburg atelier has received your
                  request for {pieceType} and will reach out to {email || 'your email'} shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMonogram('');
                    setNotes('');
                  }}
                  className="font-questrial mt-6 cursor-pointer rounded-full border border-[#0A0A0A] px-6 py-2.5 text-xs tracking-[0.16em] uppercase transition hover:bg-[#0A0A0A] hover:text-white"
                >
                  Submit Another Brief
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="font-questrial mt-1.5 w-full border border-[#D9DBD7] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                    />
                  </div>
                  <div>
                    <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="font-questrial mt-1.5 w-full border border-[#D9DBD7] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                      Piece or Set
                    </label>
                    <select
                      value={pieceType}
                      onChange={(e) => setPieceType(e.target.value)}
                      className="font-questrial mt-1.5 w-full border border-[#D9DBD7] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                    >
                      <option>Personalised Bible or Journal Cover</option>
                      <option>Custom Tote or Crossbody Colorway</option>
                      <option>Corporate Gifting Bundle</option>
                      <option>Travel Duffle + Passport Set</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                      Debossing Text / Initials
                    </label>
                    <input
                      type="text"
                      value={monogram}
                      onChange={(e) => setMonogram(e.target.value)}
                      placeholder="e.g. N.M. or Company Crest"
                      className="font-questrial mt-1.5 w-full border border-[#D9DBD7] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                    Hide Shade & Sizing Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share preferred colors, Bible dimensions, or quantity..."
                    className="font-questrial mt-1.5 w-full border border-[#DDD5CC] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                  />
                </div>

                <button
                  type="submit"
                  className="font-questrial w-full cursor-pointer rounded-full bg-[#BC0A0F] py-3.5 text-xs tracking-[0.18em] text-white uppercase shadow-md transition hover:bg-[#96080C]"
                >
                  Send Commission Request
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </SplitEditorialShowcase>
  );
};
