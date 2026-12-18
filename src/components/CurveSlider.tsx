import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Eye } from 'lucide-react';
import { HERO_SLIDER_PRODUCTS, type ProductItem } from '../data/catalog';
import { useCart } from '../context/CartContext';

interface CurveSliderProps {
  isReady: boolean;
}

// 2x circular loop (10 panels) for seamless panoramic cylinder rotation
const SLIDER_ITEMS: ProductItem[] = [...HERO_SLIDER_PRODUCTS, ...HERO_SLIDER_PRODUCTS];

export const CurveSlider: React.FC<CurveSliderProps> = ({ isReady }) => {
  const { openProductModal } = useCart();
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeBaseIndex, setActiveBaseIndex] = useState(0);

  const stateRef = useRef({
    targetOffset: 0,
    currentOffset: 0,
    pointerDown: false,
    pointerId: null as number | null,
    axisLock: null as 'x' | 'y' | null,
    isDragging: false,
    isHovered: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    dragDistance: 0,
    velocity: 0,
    lastActiveIdx: 0,
  });

  useEffect(() => {
    const total = SLIDER_ITEMS.length;
    const half = total / 2;

    const updateCylinder = () => {
      const s = stateRef.current;

      // Smooth continuous horizontal scroll along the inner cylinder
      if (isReady && !s.isDragging && !s.isHovered) {
        s.targetOffset += 0.0028;
      }

      // Silky exponential lerp
      s.currentOffset += (s.targetOffset - s.currentOffset) * 0.085;

      const stageWidth = stageRef.current?.clientWidth || window.innerWidth;
      const stageHeight = stageRef.current?.clientHeight || 200;
      const perspective = Math.max(520, stageWidth * 0.56);
      const radius = Math.max(660, stageWidth * 0.72);
      const slotAngle = 0.275; // ~15.8° per card
      const z0 = -stageWidth * 0.16;
      const cardHeight = stageHeight * 0.98;
      const cardWidth = Math.min(radius * slotAngle * 0.91, cardHeight * 1.15);

      if (sceneRef.current) {
        sceneRef.current.style.perspective = `${perspective}px`;
      }

      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rel = gsap.utils.wrap(-half, half, idx - s.currentOffset);
        const absRel = Math.abs(rel);

        if (absRel > 3.2) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }

        const theta = rel * slotAngle;
        const x = radius * Math.sin(theta);
        const z = z0 + radius * (1 - Math.cos(theta));
        const rotateYDeg = -(theta * 180) / Math.PI;

        el.style.width = `${cardWidth}px`;
        el.style.height = `${cardHeight}px`;
        el.style.transform = `translate3d(calc(-50% + ${x}px), -50%, ${z}px) rotateY(${rotateYDeg}deg)`;
        el.style.zIndex = String(10 + Math.round(absRel * 10));
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      });

      const nearest =
        ((Math.round(s.currentOffset) % HERO_SLIDER_PRODUCTS.length) +
          HERO_SLIDER_PRODUCTS.length) %
        HERO_SLIDER_PRODUCTS.length;
      if (nearest !== s.lastActiveIdx) {
        s.lastActiveIdx = nearest;
        setActiveBaseIndex(nearest);
      }
    };

    gsap.ticker.add(updateCylinder);
    updateCylinder();

    return () => {
      gsap.ticker.remove(updateCylinder);
    };
  }, [isReady]);

  const stepBy = (delta: number) => {
    stateRef.current.targetOffset = Math.round(stateRef.current.targetOffset) + delta;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    s.pointerDown = true;
    s.pointerId = e.pointerId;
    s.startX = e.clientX;
    s.startY = e.clientY;
    s.lastX = e.clientX;
    s.dragDistance = 0;
    s.velocity = 0;
    if (e.pointerType === 'mouse') {
      s.axisLock = 'x';
      s.isDragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    } else {
      s.axisLock = null;
      s.isDragging = false;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.pointerDown) return;

    if (s.axisLock === null) {
      const dxTotal = Math.abs(e.clientX - s.startX);
      const dyTotal = Math.abs(e.clientY - s.startY);
      if (Math.hypot(dxTotal, dyTotal) < 6) return;
      if (dxTotal > dyTotal) {
        s.axisLock = 'x';
        s.isDragging = true;
        s.lastX = e.clientX;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if pointer cannot be captured
        }
      } else {
        s.axisLock = 'y';
        s.pointerDown = false;
        s.isDragging = false;
        return;
      }
    }

    if (!s.isDragging || s.axisLock !== 'x') return;
    const dx = e.clientX - s.lastX;
    s.lastX = e.clientX;
    s.dragDistance += Math.abs(dx);
    const deltaSlots = dx / 270;
    s.velocity = deltaSlots;
    s.targetOffset -= deltaSlots;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    s.pointerDown = false;
    s.axisLock = null;
    if (!s.isDragging) return;
    s.isDragging = false;
    try {
      if (s.pointerId !== null) {
        e.currentTarget.releasePointerCapture(s.pointerId);
      }
    } catch {
      // Ignore if pointer already released
    }
    s.pointerId = null;
    s.targetOffset -= s.velocity * 2.0;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      stateRef.current.targetOffset += e.deltaX / 360;
    }
  };

  const activeProduct = HERO_SLIDER_PRODUCTS[activeBaseIndex];

  return (
    <div
      className="relative w-full select-none"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') {
          stateRef.current.isHovered = true;
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') {
          stateRef.current.isHovered = false;
        }
      }}
    >
      {/* Shared Transparent Concave Lens Clip-Path */}
      <svg width="0" height="0" className="pointer-events-none absolute" aria-hidden="true">
        <defs>
          <clipPath id="hero-concave-lens" clipPathUnits="objectBoundingBox">
            <path d="M 0 0.01 Q 0.5 0.16 1 0.01 L 1 0.99 Q 0.5 0.84 0 0.99 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Full-Bleed Concave Cylindrical Stage (transparent background shows hero gallery bg) */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className="relative h-[clamp(150px,24vh,235px)] w-full cursor-grab overflow-hidden bg-transparent active:cursor-grabbing"
        style={{ touchAction: 'pan-y', clipPath: 'url(#hero-concave-lens)' }}
      >
        {/* 3D Inner-Cylinder Perspective Wrapper */}
        <div
          ref={sceneRef}
          className="relative h-full w-full"
          style={{
            perspectiveOrigin: '50% 50%',
            transformStyle: 'preserve-3d',
          }}
        >
          {SLIDER_ITEMS.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={() => {
                if (stateRef.current.dragDistance < 8) {
                  openProductModal(item);
                }
              }}
              style={{ backfaceVisibility: 'hidden' }}
              className="group absolute top-1/2 left-1/2 origin-center will-change-transform"
            >
              {/* Sharp Rectangular Studio Card with seamless studio white lifting */}
              <div className="relative h-full w-full overflow-hidden rounded-none bg-[#F2F1EE] p-2 sm:p-3">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/assets/hero-thandiwe-bag.jpg';
                  }}
                  className="h-full w-full object-contain brightness-[1.07] contrast-[1.06] mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />

                {/* Minimal Hover Quick-View Pill */}
                <div className="pointer-events-none absolute inset-x-4 bottom-8 flex items-center justify-between rounded-full border border-[#ECEFEB] bg-white/95 px-3.5 py-1.5 opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                  <div className="min-w-0 pr-2">
                    <p className="font-questrial truncate text-xs font-medium text-[#0A0A0A]">
                      {item.name}
                    </p>
                    <p className="font-cinzel text-[11px] text-[#BC0A0F]">{item.priceDisplay}</p>
                  </div>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0A0A0A] text-white">
                    <Eye className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Compact Slider Controls & Active Piece Readout */}
      <div className="mt-1.5 flex justify-center px-4">
        <div className="inline-flex items-center gap-3 rounded-full bg-white/85 px-3 py-1 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Previous leather piece"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#ECEFEB] bg-white text-[#0A0A0A] transition duration-100 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white sm:h-8 sm:w-8"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => openProductModal(activeProduct)}
            className="cursor-pointer px-1 text-center transition hover:opacity-75"
          >
            <span className="font-questrial block text-[11px] tracking-[0.15em] text-[#0A0A0A] uppercase">
              {activeProduct.name} |{' '}
              <span className="font-cinzel text-[#BC0A0F]">{activeProduct.priceDisplay}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Next leather piece"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#ECEFEB] bg-white text-[#0A0A0A] transition duration-100 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white sm:h-8 sm:w-8"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
