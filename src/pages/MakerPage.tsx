import React, { useMemo } from 'react';
import { SplitEditorialShowcase, type SplitChapter } from '../components/SplitEditorialShowcase';
import type { PageRoute } from '../types/routes';

interface MakerPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const MakerPage: React.FC<MakerPageProps> = ({ onNavigate }) => {
  const chapters: SplitChapter[] = useMemo(
    () => [
      {
        index: '01',
        leftLabel: 'FOUNDER',
        leftImage: '/assets/xd-crest.jpg',
        rightImage: '/assets/product-thandiwe-lifestyle.jpg',
        cardTitle: 'XOLELWA DWADWA',
        cardMeta: 'EST. 2020',
        paragraphs: [
          'Founded in 2020 by Xolelwa Dwadwa, XD Leather Accessories elevates South African leathercraft into lasting everyday luxury.',
        ],
      },
      {
        index: '02',
        leftLabel: 'WORKSHOP',
        leftImage: '/assets/bundle-homegoing-toiletry.jpg',
        rightImage: '/assets/bundle-sebenza-backpack.jpg',
        cardTitle: '10 VAN BEEK STREET',
        cardMeta: 'NEW DOORNFONTEIN',
        paragraphs: [
          'At 10 Van Beek Street in Johannesburg, every hide is cut, skived, and hand-stitched in small batches under one roof.',
        ],
      },
      {
        index: '03',
        leftLabel: 'HERITAGE',
        leftImage: '/assets/bundle-homegoing-passport.jpg',
        rightImage: '/assets/bundle-julile-bible.jpg',
        cardTitle: 'ISISHWESHWE & SOUL',
        cardMeta: '03 / 04',
        paragraphs: [
          'Signature pieces pair full-grain cowhide exteriors with authentic Isishweshwe linings, honoring South African grit and grace.',
        ],
      },
      {
        index: '04',
        leftLabel: 'PROMISE',
        leftImage: '/assets/hero-thandiwe-bag.jpg',
        leftImageWhiteBg: true,
        rightImage: '/assets/bundle-phandle-tote.jpg',
        cardTitle: 'PROUDLY SOUTH AFRICAN',
        cardMeta: '4.9 ★ RATED',
        paragraphs: [
          'As a Proudly South African atelier, we stand behind every stitch with transparent materials and attentive personal care.',
        ],
        cta: {
          label: 'Commission Bespoke',
          onClick: () => onNavigate('/bespoke'),
        },
      },
    ],
    [onNavigate]
  );

  return (
    <SplitEditorialShowcase
      pageTitle="The Maker"
      introLeft="You deserve to know the real artisans and accountability behind every bag you carry."
      introRight="Meet founder Xolelwa Dwadwa and explore our New Doornfontein workshop in Johannesburg."
      pageLabel="XD LEATHER • THE MAKER"
      chapters={chapters}
      closingStatement="Crafted by hand in Johannesburg."
      nextPage={{ label: 'Bespoke', path: '/bespoke' }}
      onNavigate={onNavigate}
    />
  );
};
