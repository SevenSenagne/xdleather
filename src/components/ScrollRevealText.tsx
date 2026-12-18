import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealTextProps {
  text: string;
  as?: 'h2' | 'h3' | 'p' | 'span';
  className?: string;
}

export const ScrollRevealText: React.FC<ScrollRevealTextProps> = ({
  text,
  as: Tag = 'p',
  className = '',
}) => {
  const containerRef = useRef<HTMLElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const words = useMemo(() => text.trim().split(/\s+/).filter(Boolean), [text]);

  useEffect(() => {
    const el = containerRef.current;
    wordRefs.current = wordRefs.current.slice(0, words.length);
    const targets = wordRefs.current.filter(Boolean);
    if (!el || targets.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { opacity: 0.28, y: 5 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.03,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            end: 'top 62%',
            scrub: 0.35,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [words.length]);

  return (
    <Tag
      ref={(node) => {
        containerRef.current = node;
      }}
      className={className}
    >
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span
            ref={(el) => {
              wordRefs.current[idx] = el;
            }}
            className="inline-block will-change-[opacity,transform]"
          >
            {word}
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </Tag>
  );
};
