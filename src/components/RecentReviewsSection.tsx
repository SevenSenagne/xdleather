import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GBP_REVIEWS, GBP_RATING, GBP_REVIEW_COUNT, GBP_URL } from '../data/reviews';
import { WaveSectionTransition } from './WaveSectionTransition';

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_REPEATS = [0, 1, 2, 3];
const DOUBLED_REVIEWS = [...GBP_REVIEWS, ...GBP_REVIEWS];

export const RecentReviewsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const marqueeHalfRef = useRef<HTMLDivElement>(null);
  const cardsTrackRef = useRef<HTMLDivElement>(null);

  const animState = useRef({
    marqueeX: 0,
    marqueeHalfWidth: 0,
    cardsX: 0,
    cardsHalfWidth: 0,
    pointerDown: false,
    pointerId: null as number | null,
    axisLock: null as 'x' | 'y' | null,
    startX: 0,
    startY: 0,
    isDragging: false,
    isHovered: false,
    lastPointerX: 0,
    velocity: 0,
    scrollBoost: 0,
  });

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const marqueeTrack = marqueeTrackRef.current;
    const marqueeHalf = marqueeHalfRef.current;
    const cardsTrack = cardsTrackRef.current;
    if (!sectionEl || !marqueeTrack || !marqueeHalf || !cardsTrack) return;

    const measure = () => {
      animState.current.marqueeHalfWidth = marqueeHalf.getBoundingClientRect().width || 600;
      animState.current.cardsHalfWidth = cardsTrack.scrollWidth / 2 || 2400;
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(marqueeHalf);
    ro.observe(cardsTrack);

    let lastProgress: number | null = null;
    const st = ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        if (lastProgress === null) {
          lastProgress = self.progress;
          return;
        }
        const delta = self.progress - lastProgress;
        lastProgress = self.progress;
        // Translate vertical scroll momentum into subtle horizontal glide (Casa Momo feel)
        animState.current.scrollBoost += delta * 260;
      },
    });

    const onTick = (_time: number, deltaMs: number) => {
      const s = animState.current;
      const dtFactor = Math.min(2.5, Math.max(0.4, (deltaMs || 16.67) / 16.67));

      // 1. Top "Recent Reviews" continuous marquee
      if (s.marqueeHalfWidth > 0) {
        s.marqueeX -= (0.65 + Math.min(1.6, Math.abs(s.scrollBoost) * 0.08)) * dtFactor;
        s.marqueeX = gsap.utils.wrap(-s.marqueeHalfWidth, 0, s.marqueeX);
        marqueeTrack.style.transform = `translate3d(${s.marqueeX}px, 0, 0)`;
      }

      // 2. Horizontal infinite review strip (auto-glide + scroll boost + drag inertia)
      if (s.cardsHalfWidth > 0) {
        if (!s.isDragging) {
          if (!s.isHovered) {
            s.cardsX -= 0.48 * dtFactor;
          }
          if (Math.abs(s.velocity) > 0.05) {
            s.cardsX += s.velocity * dtFactor;
            s.velocity *= Math.pow(0.935, dtFactor);
          } else {
            s.velocity = 0;
          }
        }

        if (Math.abs(s.scrollBoost) > 0.05) {
          s.cardsX -= s.scrollBoost * 0.16 * dtFactor;
          s.scrollBoost *= Math.pow(0.86, dtFactor);
        } else {
          s.scrollBoost = 0;
        }

        s.cardsX = gsap.utils.wrap(-s.cardsHalfWidth, 0, s.cardsX);
        cardsTrack.style.transform = `translate3d(${s.cardsX}px, 0, 0)`;
      }
    };

    gsap.ticker.add(onTick);

    return () => {
      gsap.ticker.remove(onTick);
      st.kill();
      ro.disconnect();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = animState.current;
    s.pointerDown = true;
    s.pointerId = e.pointerId;
    s.startX = e.clientX;
    s.startY = e.clientY;
    s.lastPointerX = e.clientX;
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
    const s = animState.current;
    if (!s.pointerDown) return;

    if (s.axisLock === null) {
      const dxTotal = Math.abs(e.clientX - s.startX);
      const dyTotal = Math.abs(e.clientY - s.startY);
      if (Math.hypot(dxTotal, dyTotal) < 6) return;
      if (dxTotal > dyTotal) {
        s.axisLock = 'x';
        s.isDragging = true;
        s.lastPointerX = e.clientX;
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
    const dx = e.clientX - s.lastPointerX;
    s.lastPointerX = e.clientX;
    s.cardsX += dx;
    s.velocity = dx * 0.85;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = animState.current;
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
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      animState.current.cardsX -= e.deltaX * 0.75;
    }
  };

  return (
    <section
      id="reviews"
      ref={sectionRef}
      aria-label="Recent Google Business Profile Reviews"
      className="relative w-full overflow-hidden bg-white pt-24 pb-20 text-[#0A0A0A] sm:pt-28 sm:pb-24"
    >
      {/* Savvia White Liquid Bell-Curve Wave rising out of Cut to Endure's #0A0A0A bottom edge */}
      <WaveSectionTransition fromColor="#0A0A0A" showGrid />

      {/* Top Infinite Horizontal Marquee Header (Casa Momo Style) */}
      <div className="relative z-10 w-full overflow-hidden border-b border-[#ECEFEB] pb-6 sm:pb-8">
        <div
          ref={marqueeTrackRef}
          className="flex w-max items-center will-change-transform select-none"
        >
          <div ref={marqueeHalfRef} className="flex shrink-0 items-center">
            {MARQUEE_REPEATS.map((idx) => (
              <div key={`mq-a-${idx}`} className="flex items-center">
                <h2 className="font-cinzel whitespace-nowrap px-6 text-[clamp(2.2rem,4.6vw,4.6rem)] leading-none font-normal tracking-tight text-[#0A0A0A] sm:px-10">
                  Recent Reviews
                </h2>
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 rounded-full bg-[#BC0A0F]"
                />
              </div>
            ))}
          </div>

          <div aria-hidden="true" className="flex shrink-0 items-center">
            {MARQUEE_REPEATS.map((idx) => (
              <div key={`mq-b-${idx}`} className="flex items-center">
                <span className="font-cinzel whitespace-nowrap px-6 text-[clamp(2.2rem,4.6vw,4.6rem)] leading-none font-normal tracking-tight text-[#0A0A0A] sm:px-10">
                  Recent Reviews
                </span>
                <span className="inline-block h-2 w-2 rounded-full bg-[#BC0A0F]" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Horizontal Draggable + Scroll-Linked Review Strip with Soft Edge Fades */}
      <div
        className="relative w-full cursor-grab overflow-hidden py-10 select-none active:cursor-grabbing sm:py-14"
        style={{ touchAction: 'pan-y' }}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') {
            animState.current.isHovered = true;
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') {
            animState.current.isHovered = false;
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        {/* Left & Right White Atmospheric Edge Fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[7vw] bg-gradient-to-r from-white via-white/80 to-transparent sm:w-[9vw]" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[7vw] bg-gradient-to-l from-white via-white/80 to-transparent sm:w-[9vw]" />

        <div
          ref={cardsTrackRef}
          className="flex w-max items-start gap-8 will-change-transform sm:gap-12"
        >
          {DOUBLED_REVIEWS.map((review, idx) => (
            <article
              key={`${review.id}-${idx}`}
              className={`w-[295px] shrink-0 sm:w-[360px] lg:w-[390px] ${
                idx % 2 === 1 ? 'mt-3 sm:mt-4' : ''
              }`}
            >
              {/* Top Hairline Divider + Star Rating & Score */}
              <div className="flex items-center justify-between border-t border-[#ECEFEB] pt-4">
                <div
                  aria-label="5 out of 5 stars"
                  className="flex items-center gap-0.5 text-xs tracking-wider text-[#BC0A0F]"
                >
                  <span>★★★★★</span>
                </div>
                <span className="font-questrial text-xs text-[#666] tabular-nums">
                  {review.rating}
                </span>
              </div>

              {/* Verbatim GBP Customer Review Copy */}
              <blockquote className="font-questrial mt-4 text-[14px] leading-[1.62] text-[#1A1A1A] sm:text-[15px]">
                &ldquo;{review.text}&rdquo;
              </blockquote>

              {/* Optional Owner Response */}
              {review.ownerReply && (
                <p className="font-questrial mt-3 border-l-2 border-[#BC0A0F]/60 pl-3 text-xs leading-relaxed text-[#555]">
                  <span className="font-medium text-[#0A0A0A]">XD Leather:</span>{' '}
                  {review.ownerReply}
                </p>
              )}

              {/* Author Row */}
              <div className="mt-6 flex items-center gap-3">
                <span className="font-cinzel flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-[#0A0A0A] text-[10px] font-medium text-white">
                  {review.initials}
                </span>
                <div className="min-w-0">
                  <p className="font-questrial truncate text-xs font-medium text-[#0A0A0A]">
                    {review.author}
                  </p>
                  <p className="font-questrial text-[11px] text-[#777]">{review.timeAgo}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Centered 3-Column Verified Google Rating Summary Bar (Casa Momo Style) */}
      <div className="mx-auto mt-2 flex max-w-3xl flex-wrap items-center justify-center gap-10 px-[4.5vw] text-center sm:mt-6 sm:gap-20">
        <div>
          <p className="font-cinzel text-[clamp(1.75rem,2.6vw,2.6rem)] leading-none font-normal text-[#0A0A0A] tabular-nums">
            {GBP_REVIEW_COUNT}
          </p>
          <p className="font-questrial mt-2 text-xs text-[#666]">Verified Reviews</p>
        </div>

        <div>
          <p className="font-cinzel text-[clamp(1.75rem,2.6vw,2.6rem)] leading-none font-normal text-[#0A0A0A] tabular-nums">
            {GBP_RATING} / 5
          </p>
          <p className="font-questrial mt-2 text-xs text-[#666]">Google Rating</p>
        </div>

        <div>
          <a
            href={GBP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-block transition-opacity hover:opacity-80"
          >
            <p className="font-cinzel text-[clamp(1.75rem,2.6vw,2.6rem)] leading-none font-normal text-[#0A0A0A]">
              5.0 <span className="text-[#BC0A0F]">★</span>
            </p>
            <p className="font-questrial mt-2 text-xs text-[#666] underline-offset-4 group-hover:text-[#BC0A0F] group-hover:underline">
              Google Business Profile
            </p>
          </a>
        </div>
      </div>
    </section>
  );
};
