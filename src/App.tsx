import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { StoreProvider, useStore } from './context/StoreContext';
import { TransitionProvider, useTransition } from './context/TransitionContext';
import { CartProvider, useCart } from './context/CartContext';
import { LoaderSequence } from './components/LoaderSequence';
import { Navbar } from './components/Navbar';
import { ProductDetailView } from './components/ProductDetailView';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { CraftPage } from './pages/CraftPage';
import { MakerPage } from './pages/MakerPage';
import { BespokePage } from './pages/BespokePage';
import { StoriesPage } from './pages/StoriesPage';
import { applyPageSeo } from './utils/seo';
import { preloadAllSiteImages } from './utils/preloadImages';
import type { PageRoute } from './types/routes';

const AdminPage = React.lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);

gsap.registerPlugin(ScrollTrigger);

const VALID_ROUTES: PageRoute[] = [
  '/',
  '/shop',
  '/craft',
  '/maker',
  '/bespoke',
  '/stories',
  '/admin',
];

function parseRoute(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.includes(clean as PageRoute) ? (clean as PageRoute) : '/';
}

function getInitialRoute(): PageRoute {
  const parsed = parseRoute(window.location.pathname);
  if (parsed === '/admin') return '/admin';
  if (window.location.pathname !== '/' || window.location.hash) {
    window.history.replaceState({}, '', '/');
  }
  return '/';
}

const AppShell: React.FC = () => {
  const { activeProducts } = useStore();
  const { selectedProduct, clearSelectedProductImmediate } = useCart();
  const { registerMainRef, runPageTransition, playSectionReveal } = useTransition();

  const [currentRoute, setCurrentRoute] = useState<PageRoute>(getInitialRoute);
  const [loaderDone, setLoaderDone] = useState(() => parseRoute(window.location.pathname) === '/admin');
  const prevLoaderDoneRef = useRef(loaderDone);
  const lenisRef = useRef<Lenis | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    preloadAllSiteImages();
  }, []);

  useEffect(() => {
    applyPageSeo(currentRoute, selectedProduct?.product, activeProducts);
  }, [activeProducts, currentRoute, selectedProduct]);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    registerMainRef(mainRef.current);
    return () => registerMainRef(null);
  }, [registerMainRef]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 0.8,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const justFinishedLoader = !prevLoaderDoneRef.current && loaderDone;
    prevLoaderDoneRef.current = loaderDone;

    if (!loaderDone) {
      lenisRef.current?.stop();
      document.body.style.overflow = 'hidden';
      return;
    }

    document.body.style.overflow = '';
    if (justFinishedLoader && currentRoute === '/' && !selectedProduct) {
      lenisRef.current?.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
    }
    lenisRef.current?.start();
    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(rafId);
  }, [loaderDone, selectedProduct, currentRoute]);

  useEffect(() => {
    let timerId: number | undefined;
    const handleViewportChange = () => {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        lenisRef.current?.resize();
        ScrollTrigger.refresh();
      }, 150);
    };
    window.addEventListener('resize', handleViewportChange, { passive: true });
    window.addEventListener('orientationchange', handleViewportChange, { passive: true });
    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('orientationchange', handleViewportChange);
    };
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = parseRoute(window.location.pathname);
      clearSelectedProductImmediate();
      setCurrentRoute(next);
      window.scrollTo(0, 0);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [clearSelectedProductImmediate]);

  const handleNavigate = useCallback(
    (target: string, onMidpointExtra?: () => void) => {
      const isHashTarget = target.startsWith('#') || target.startsWith('/#');
      const hash = target.startsWith('/#') ? target.slice(1) : target;

      // In-page hash navigation on Home: smooth scroll immediately without heavy sheet transition
      if (isHashTarget && currentRoute === '/' && !selectedProduct) {
        onMidpointExtra?.();
        lenisRef.current?.start();
        if (lenisRef.current) {
          lenisRef.current.scrollTo(hash, { duration: 0.65 });
        } else {
          document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
        }
        window.setTimeout(() => ScrollTrigger.refresh(), 120);
        return;
      }

      // Already on the target route without an open product detail view: scroll smoothly to top
      if (!isHashTarget && !selectedProduct && parseRoute(target) === currentRoute) {
        onMidpointExtra?.();
        lenisRef.current?.start();
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { duration: 0.45 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      runPageTransition(
        () => {
          onMidpointExtra?.();
          clearSelectedProductImmediate();
          lenisRef.current?.start();

          if (isHashTarget) {
            setCurrentRoute('/');
            if (window.location.pathname !== '/') {
              window.history.pushState({}, '', '/');
            }
            requestAnimationFrame(() => {
              if (lenisRef.current) {
                lenisRef.current.scrollTo(hash, { immediate: true });
              } else {
                document.querySelector(hash)?.scrollIntoView();
              }
              ScrollTrigger.refresh();
            });
          } else {
            const nextRoute = parseRoute(target);
            setCurrentRoute(nextRoute);
            if (window.location.pathname !== nextRoute) {
              window.history.pushState({}, '', nextRoute);
            }
            requestAnimationFrame(() => {
              lenisRef.current?.scrollTo(0, { immediate: true });
              window.scrollTo(0, 0);
              ScrollTrigger.refresh();
              window.setTimeout(() => ScrollTrigger.refresh(), 100);
            });
          }
        },
        () => {
          requestAnimationFrame(() => {
            playSectionReveal(isHashTarget ? hash : 'main');
          });
        }
      );
    },
    [clearSelectedProductImmediate, currentRoute, playSectionReveal, runPageTransition, selectedProduct]
  );

  const renderPage = () => {
    if (selectedProduct) {
      return <ProductDetailView />;
    }
    switch (currentRoute) {
      case '/admin':
        return (
          <React.Suspense
            fallback={
              <div className="font-questrial flex min-h-screen items-center justify-center bg-white text-xs tracking-[0.2em] text-[#555] uppercase">
                Loading Portal...
              </div>
            }
          >
            <AdminPage onNavigate={(r) => handleNavigate(r)} />
          </React.Suspense>
        );
      case '/shop':
        return <ShopPage onNavigate={(r) => handleNavigate(r)} />;
      case '/craft':
        return <CraftPage onNavigate={(r) => handleNavigate(r)} />;
      case '/maker':
        return <MakerPage onNavigate={(r) => handleNavigate(r)} />;
      case '/bespoke':
        return <BespokePage onNavigate={(r) => handleNavigate(r)} />;
      case '/stories':
        return <StoriesPage onNavigate={(r) => handleNavigate(r)} />;
      case '/':
      default:
        return (
          <HomePage
            loaderDone={loaderDone}
            onScrollTo={(target) => handleNavigate(target)}
          />
        );
    }
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[110] focus:rounded-full focus:bg-[#BC0A0F] focus:px-4 focus:py-2 focus:text-xs focus:tracking-[0.14em] focus:text-white focus:uppercase"
      >
        Skip to main content
      </a>

      {!loaderDone && <LoaderSequence onComplete={() => setLoaderDone(true)} />}

      {currentRoute !== '/admin' && (
        <Navbar
          loaderDone={loaderDone}
          currentRoute={currentRoute}
          onNavigate={handleNavigate}
        />
      )}

      <main id="main-content" ref={mainRef} className="relative w-full overflow-x-clip bg-white">
        {renderPage()}
      </main>

      <CartDrawer />
    </>
  );
};

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <TransitionProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </TransitionProvider>
    </StoreProvider>
  );
};

export default App;
