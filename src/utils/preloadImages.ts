export const PRIORITY_ASSETS = [
  '/assets/hero-gallery-bg.jpg',
  '/assets/cowhide-bg.jpg',
  '/assets/xd-crest.jpg',
  '/assets/hero-thandiwe-bag.jpg',
  '/assets/hero-cardholders.jpg',
  '/assets/hero-journal-cover.jpg',
  '/assets/hero-watch-straps.jpg',
  '/assets/hero-bookmarks.jpg',
  '/assets/bundles-herd-bg.jpg',
  '/assets/fikile-polaroid.jpg',
  '/assets/bundle-homegoing-travel.jpg',
  '/assets/bundle-phandle-tote.jpg',
  '/assets/bundle-julile-bible.jpg',
  '/assets/bundle-sebenza-backpack.jpg',
] as const;

export const SECONDARY_ASSETS = [
  '/assets/bundle-homegoing-passport.jpg',
  '/assets/bundle-homegoing-toiletry.jpg',
  '/assets/product-apron.jpg',
  '/assets/product-belt.jpg',
  '/assets/product-laptop-bag.jpg',
  '/assets/product-mmathapelo.jpg',
  '/assets/product-round-bag.jpg',
  '/assets/product-thandiwe-lifestyle.jpg',
  '/assets/product-wrist-clutch.jpg',
] as const;

let preloadStarted = false;

function warmImage(src: string, highPriority: boolean): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    if (highPriority && 'fetchPriority' in img) {
      (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high';
    }
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(resolve).catch(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

export function preloadAllSiteImages(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;

  void Promise.all(PRIORITY_ASSETS.map((src) => warmImage(src, true))).then(() => {
    void Promise.all(SECONDARY_ASSETS.map((src) => warmImage(src, false)));
  });
}
