import React, { useEffect, useId, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface WaveSectionTransitionProps {
  fromColor?: string;
  fromGradient?: [string, string, string];
  splitDesktopColors?: { left: string; right: string };
  showGrid?: boolean;
}

function buildCutoutPath(p: number): string {
  // Inverse top cutout: carves the incoming section's OWN surface into a rising Gaussian bell-curve
  // At p=0: narrow high center crest; at p=1: 0px flat top edge (no leftover bar, zero overlap)
  const eased = 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 1.55);

  const edgeY = (114 * (1 - eased)).toFixed(2);
  const crestY = (14 * (1 - eased)).toFixed(2);

  const x1 = (320 - 150 * eased).toFixed(2);
  const x2 = (415 - 115 * eased).toFixed(2);
  const x3 = (585 + 115 * eased).toFixed(2);
  const x4 = (680 + 150 * eased).toFixed(2);

  return `M 0 0 L 1000 0 L 1000 ${edgeY} C ${x4} ${edgeY}, ${x3} ${crestY}, 500 ${crestY} C ${x2} ${crestY}, ${x1} ${edgeY}, 0 ${edgeY} Z`;
}

export const WaveSectionTransition: React.FC<WaveSectionTransitionProps> = ({
  fromColor = '#0A0A0A',
  fromGradient,
  splitDesktopColors,
  showGrid = false,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const desktopPathRef = useRef<SVGPathElement>(null);
  const mobilePathRef = useRef<SVGPathElement>(null);
  const uid = useId().replace(/:/g, '');

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const applyProgress = (val: number) => {
      const d = buildCutoutPath(val);
      if (desktopPathRef.current) desktopPathRef.current.setAttribute('d', d);
      if (mobilePathRef.current) mobilePathRef.current.setAttribute('d', d);
    };

    const proxy = { p: 0 };
    const ctx = gsap.context(() => {
      gsap.to(proxy, {
        p: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 96%',
          end: 'top 42%',
          scrub: 0.35,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            proxy.p = self.progress;
            applyProgress(self.progress);
          },
          onUpdate: () => {
            applyProgress(proxy.p);
          },
        },
      });
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  const gradId = `wave-grad-${uid}`;
  const splitGradId = `wave-split-${uid}`;

  const desktopFill = splitDesktopColors
    ? `url(#${splitGradId})`
    : fromGradient
      ? `url(#${gradId})`
      : fromColor;

  const mobileFill = splitDesktopColors
    ? splitDesktopColors.right
    : fromGradient
      ? `url(#${gradId})`
      : fromColor;

  return (
    <>
      <div
        ref={wrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[clamp(56px,7.5vw,104px)] w-full overflow-hidden"
      >
        {/* Desktop & Tablet SVG (handles split desktop colors cleanly) */}
        <svg
          viewBox="0 0 1000 120"
          preserveAspectRatio="none"
          className={splitDesktopColors ? 'hidden h-full w-full lg:block' : 'block h-full w-full'}
        >
          {fromGradient && (
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={fromGradient[0]} />
                <stop offset="50%" stopColor={fromGradient[1]} />
                <stop offset="100%" stopColor={fromGradient[2]} />
              </linearGradient>
            </defs>
          )}
          {splitDesktopColors && (
            <defs>
              <linearGradient id={splitGradId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="50%" stopColor={splitDesktopColors.left} />
                <stop offset="50%" stopColor={splitDesktopColors.right} />
              </linearGradient>
            </defs>
          )}
          <path ref={desktopPathRef} d={buildCutoutPath(0)} fill={desktopFill} />
        </svg>

        {/* Mobile Stacked Fallback SVG for Split Sections */}
        {splitDesktopColors && (
          <svg
            viewBox="0 0 1000 120"
            preserveAspectRatio="none"
            className="block h-full w-full lg:hidden"
          >
            <path ref={mobilePathRef} d={buildCutoutPath(0)} fill={mobileFill} />
          </svg>
        )}
      </div>

      {/* Savvia Architectural Grid Margin Hairlines & Registration Marks */}
      {showGrid && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 mx-[4.5vw] border-x border-[#0A0A0A]/[0.06]"
        >
          <span className="font-questrial absolute top-10 -left-[5px] text-[11px] leading-none text-[#0A0A0A]/25 select-none">
            +
          </span>
          <span className="font-questrial absolute top-10 -right-[5px] text-[11px] leading-none text-[#0A0A0A]/25 select-none">
            +
          </span>
        </div>
      )}
    </>
  );
};
