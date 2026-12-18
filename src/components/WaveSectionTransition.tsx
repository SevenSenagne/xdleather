import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface WaveSectionTransitionProps {
  fill: string;
  ridgeStroke?: string;
  showGrid?: boolean;
}

function buildWavePath(p: number): string {
  // Smooth ease-out curve progression matching Savvia liquid bell-curve -> sweeping arch -> flat edge
  const eased = 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 1.65);

  const edgeY = (114 * (1 - eased)).toFixed(2);
  const crestY = (14 * (1 - eased)).toFixed(2);

  // Control points widen cleanly from a narrow Gaussian center hump into a broad flat horizon
  const x1 = (320 - 150 * eased).toFixed(2);
  const x2 = (415 - 115 * eased).toFixed(2);
  const x3 = (585 + 115 * eased).toFixed(2);
  const x4 = (680 + 150 * eased).toFixed(2);

  return `M 0 120 L 0 ${edgeY} C ${x1} ${edgeY}, ${x2} ${crestY}, 500 ${crestY} C ${x3} ${crestY}, ${x4} ${edgeY}, 1000 ${edgeY} L 1000 120 Z`;
}

function buildRidgePath(p: number): string {
  const eased = 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 1.65);
  const edgeY = (114 * (1 - eased)).toFixed(2);
  const crestY = (14 * (1 - eased)).toFixed(2);
  const x1 = (320 - 150 * eased).toFixed(2);
  const x2 = (415 - 115 * eased).toFixed(2);
  const x3 = (585 + 115 * eased).toFixed(2);
  const x4 = (680 + 150 * eased).toFixed(2);
  return `M 0 ${edgeY} C ${x1} ${edgeY}, ${x2} ${crestY}, 500 ${crestY} C ${x3} ${crestY}, ${x4} ${edgeY}, 1000 ${edgeY}`;
}

export const WaveSectionTransition: React.FC<WaveSectionTransitionProps> = ({
  fill,
  ridgeStroke,
  showGrid = false,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const fillPathRef = useRef<SVGPathElement>(null);
  const ridgePathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const fillPath = fillPathRef.current;
    if (!wrap || !fillPath) return;

    const proxy = { p: 0 };
    const ctx = gsap.context(() => {
      gsap.to(proxy, {
        p: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 98%',
          end: 'top 18%',
          scrub: 0.45,
          invalidateOnRefresh: true,
          onUpdate: () => {
            fillPath.setAttribute('d', buildWavePath(proxy.p));
            if (ridgePathRef.current) {
              ridgePathRef.current.setAttribute('d', buildRidgePath(proxy.p));
            }
          },
        },
      });
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <div
        ref={wrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-[clamp(62px,9vw,132px)] z-30 h-[clamp(64px,9.2vw,134px)] w-full overflow-visible"
      >
        <svg
          viewBox="0 0 1000 120"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <path ref={fillPathRef} d={buildWavePath(0)} fill={fill} />
          {ridgeStroke && (
            <path
              ref={ridgePathRef}
              d={buildRidgePath(0)}
              fill="none"
              stroke={ridgeStroke}
              strokeWidth="1.25"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
      </div>

      {/* Savvia Architectural Grid Margin Hairlines & Registration Marks */}
      {showGrid && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 mx-[4.5vw] border-x border-[#0A0A0A]/[0.06]"
        >
          <span className="absolute top-0 -left-[5px] -translate-y-1/2 font-questrial text-[11px] leading-none text-[#0A0A0A]/25 select-none">
            +
          </span>
          <span className="absolute top-0 -right-[5px] -translate-y-1/2 font-questrial text-[11px] leading-none text-[#0A0A0A]/25 select-none">
            +
          </span>
        </div>
      )}
    </>
  );
};
