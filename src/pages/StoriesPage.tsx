import React, { useMemo } from 'react';
import { SplitEditorialShowcase, type SplitChapter } from '../components/SplitEditorialShowcase';
import type { PageRoute } from '../types/routes';

interface StoriesPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const StoriesPage: React.FC<StoriesPageProps> = ({ onNavigate }) => {
  const chapters: SplitChapter[] = useMemo(
    () => [
      {
        index: '01',
        leftLabel: 'SANDTON',
        leftImage: '/assets/bundle-homegoing-passport.jpg',
        rightImage: '/assets/bundle-homegoing-travel.jpg',
        cardTitle: 'NOMSA M. | HOMEGOING SET',
        cardMeta: '★★★★★ 5.0',
        paragraphs: [
          '"My two-toned XD Leather duffle has crossed three continents and only grows richer with every flight."',
        ],
      },
      {
        index: '02',
        leftLabel: 'CAPE TOWN',
        leftImage: '/assets/fikile-polaroid.jpg',
        rightImage: '/assets/product-round-bag.jpg',
        cardTitle: 'THATO K. | FIKILE CROSSBODY',
        cardMeta: '★★★★★ 4.9',
        paragraphs: [
          '"I bought the Fikile for boardroom days and now carry it every weekend. Structured poise that turns heads."',
        ],
      },
      {
        index: '03',
        leftLabel: 'PRETORIA',
        leftImage: '/assets/hero-journal-cover.jpg',
        leftImageWhiteBg: true,
        rightImage: '/assets/bundle-julile-bible.jpg',
        cardTitle: 'LERATO D. | JULILE SET',
        cardMeta: '★★★★★ 5.0',
        paragraphs: [
          '"My personalised Bible cover and A5 journal sleeve arrived smelling like rich cowhide with my name debossed cleanly on the spine."',
        ],
      },
      {
        index: '04',
        leftLabel: 'JOHANNESBURG',
        leftImage: '/assets/product-thandiwe-lifestyle.jpg',
        rightImage: '/assets/bundle-sebenza-backpack.jpg',
        cardTitle: 'SIPHO N. | SEBENZA BUNDLE',
        cardMeta: '★★★★★ 4.9',
        paragraphs: [
          '"Two years into client pitches and flights, the chestnut hide looks even better than unboxing day."',
        ],
        cta: {
          label: 'Start Your Collection',
          onClick: () => onNavigate('/shop'),
        },
      },
    ],
    [onNavigate]
  );

  return (
    <SplitEditorialShowcase
      pageTitle="Client Stories"
      introLeft="Daily commutes and long-haul flights reveal true leather craftsmanship."
      introRight="Rated 4.9 stars by repeat collectors across South Africa."
      pageLabel="XD LEATHER • CLIENT STORIES"
      chapters={chapters}
      closingStatement="Loved by repeat collectors."
      nextPage={{ label: 'Shop All', path: '/shop' }}
      onNavigate={onNavigate}
    />
  );
};
