import React, { createContext, useCallback, useContext, useRef } from 'react';
import gsap from 'gsap';

interface TransitionContextValue {
  registerMainRef: (el: HTMLElement | null) => void;
  runPageTransition: (onMidpoint: () => void, onEntered?: () => void) => void;
  playSectionReveal: (targetSelector: string) => void;
}

const TransitionContext = createContext<TransitionContextValue | null>(null);

export const TransitionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const scrimRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const mainElRef = useRef<HTMLElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const registerMainRef = useCallback((el: HTMLElement | null) => {
    mainElRef.current = el;
  }, []);

  const playSectionReveal = useCallback((targetSelector: string) => {
    const section = document.querySelector(targetSelector);
    if (!section) return;

    const titles = section.querySelectorAll('[data-seg-reveal-title]');
    const media = section.querySelectorAll('[data-seg-reveal-media]');

    if (titles.length > 0) {
      gsap.killTweensOf(titles);
      gsap.fromTo(
        titles,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.45,
          delay: 0,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    if (media.length > 0) {
      gsap.killTweensOf(media);
      gsap.fromTo(
        media,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          delay: 0,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }
  }, []);

  const runPageTransition = useCallback((onMidpoint: () => void, onEntered?: () => void) => {
    const scrim = scrimRef.current;
    const sheet = sheetRef.current;
    if (!scrim || !sheet) {
      onMidpoint();
      onEntered?.();
      return;
    }

    tlRef.current?.kill();
    gsap.killTweensOf([scrim, sheet]);
    if (mainElRef.current) {
      gsap.killTweensOf(mainElRef.current);
      gsap.set(mainElRef.current, { scale: 1 });
    }

    let midpointFired = false;
    let enteredFired = false;

    const resetOverlay = () => {
      gsap.set(scrim, { opacity: 0, pointerEvents: 'none' });
      gsap.set(sheet, {
        yPercent: 100,
        scaleX: 0.85,
        opacity: 1,
        pointerEvents: 'none',
      });
      if (mainElRef.current) {
        gsap.set(mainElRef.current, { clearProps: 'transform' });
      }
    };

    gsap.set(scrim, { opacity: 0, pointerEvents: 'auto' });
    gsap.set(sheet, {
      yPercent: 100,
      scaleX: 0.85,
      opacity: 1,
      transformOrigin: 'center bottom',
      pointerEvents: 'auto',
    });

    const tl = gsap.timeline({
      onComplete: resetOverlay,
      onInterrupt: resetOverlay,
    });
    tlRef.current = tl;

    // Immediate visual response (0.00s -> 0.10s) with 0.1s swap
    if (mainElRef.current) {
      tl.to(
        mainElRef.current,
        {
          scale: 0.98,
          transformOrigin: 'center top',
          duration: 0.1,
          ease: 'power2.out',
        },
        0
      );
    }

    tl.to(
      scrim,
      {
        opacity: 0.35,
        duration: 0.1,
        ease: 'power2.out',
      },
      0
    )
      .to(
        sheet,
        {
          yPercent: 0,
          scaleX: 1,
          duration: 0.1,
          ease: 'power3.out',
        },
        0
      )
      // Swap view cleanly at 0.10s
      .call(
        () => {
          if (midpointFired) return;
          midpointFired = true;
          onMidpoint();
          if (mainElRef.current) {
            gsap.set(mainElRef.current, { scale: 1 });
          }
        },
        [],
        0.1
      )
      // Reveal incoming view at 0.105s while sheet & scrim lift away quickly
      .call(
        () => {
          if (enteredFired) return;
          enteredFired = true;
          onEntered?.();
        },
        [],
        0.105
      )
      .to(
        [sheet, scrim],
        {
          opacity: 0,
          duration: 0.12,
          ease: 'power2.out',
        },
        0.105
      );
  }, []);

  return (
    <TransitionContext.Provider
      value={{ registerMainRef, runPageTransition, playSectionReveal }}
    >
      {children}

      {/* Global Segerman Page Transition Scrim & Rising 80vw Inset Sheet */}
      <div
        ref={scrimRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[92] bg-black opacity-0"
      />
      <div
        ref={sheetRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[93] mx-auto bg-white shadow-[0_-20px_70px_rgba(0,0,0,0.22)] will-change-transform"
        style={{ transform: 'translateY(100%) scaleX(0.8)' }}
      />
    </TransitionContext.Provider>
  );
};

export function useTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error('useTransition must be used within TransitionProvider');
  return ctx;
}
