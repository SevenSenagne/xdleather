export type PageRoute = '/' | '/shop' | '/craft' | '/maker' | '/bespoke' | '/stories' | '/admin';

export const PAGE_ROUTES: { path: PageRoute; label: string }[] = [
  { path: '/', label: 'HOME' },
  { path: '/shop', label: 'SHOP' },
  { path: '/craft', label: 'THE CRAFT' },
  { path: '/maker', label: 'THE MAKER' },
  { path: '/bespoke', label: 'BESPOKE' },
  { path: '/stories', label: 'CLIENT STORIES' },
];
