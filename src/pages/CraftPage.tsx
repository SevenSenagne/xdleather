import React, { useMemo } from 'react';
import { SplitEditorialShowcase, type SplitChapter } from '../components/SplitEditorialShowcase';
import type { PageRoute } from '../types/routes';

interface CraftPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const CraftPage: React.FC<CraftPageProps> = ({ onNavigate }) => {
  const chapters: SplitChapter[] = useMemo(
    () => [
      {
        index: '01',
        leftLabel: 'FULL GRAIN',
        leftImage: '/assets/cowhide-bg.jpg',
        rightImage: '/assets/bundles-herd-bg.jpg',
        cardTitle: 'ETHICAL SOUTH AFRICAN HIDE',
        cardMeta: '01 / 04',
        paragraphs: [
          'Every XD Leather hide is selected from South African tanneries with intact outer grain for natural fiber strength and lasting water resistance.',
        ],
      },
      {
        index: '02',
        leftLabel: 'HAND CUT',
        leftImage: '/assets/product-belt.jpg',
        rightImage: '/assets/product-apron.jpg',
        cardTitle: 'PRECISION PATTERN & SKIVING',
        cardMeta: '02 / 04',
        paragraphs: [
          'Each panel is hand-cut along the strongest grain direction, then bevelled, burnished, and reinforced at stress points so straps hold their shape.',
        ],
      },
      {
        index: '03',
        leftLabel: 'BRASS & STITCH',
        leftImage: '/assets/hero-watch-straps.jpg',
        leftImageWhiteBg: true,
        rightImage: '/assets/product-laptop-bag.jpg',
        cardTitle: 'HEIRLOOM HARDWARE',
        cardMeta: '03 / 04',
        paragraphs: [
          'Solid brass rings, hand-peened rivets, heavy-gauge zippers, and waxed thread keep every seam locked under daily weight.',
        ],
      },
      {
        index: '04',
        leftLabel: 'PATINA',
        leftImage: '/assets/hero-journal-cover.jpg',
        leftImageWhiteBg: true,
        rightImage: '/assets/bundle-homegoing-travel.jpg',
        cardTitle: 'BUILT TO AGE WITH YOU',
        cardMeta: '04 / 04',
        paragraphs: [
          'Genuine full-grain hide absorbs sunlight and natural oils to build a richer, unmistakable sheen with every mile.',
        ],
        cta: {
          label: 'Shop Full-Grain Pieces',
          onClick: () => onNavigate('/shop'),
        },
      },
    ],
    [onNavigate]
  );

  return (
    <SplitEditorialShowcase
      pageTitle="The Craft"
      introLeft="Disposable bags crack and peel within months, costing you time and poise."
      introRight="Follow the four Johannesburg workshop standards behind every XD Leather piece built for decades."
      pageLabel="XD LEATHER • THE CRAFT"
      chapters={chapters}
      closingStatement="True luxury never peels away."
      nextPage={{ label: 'The Maker', path: '/maker' }}
      onNavigate={onNavigate}
    />
  );
};
