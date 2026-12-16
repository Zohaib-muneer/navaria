'use client';

import { useRef, useState, useEffect, useCallback, ReactNode } from 'react';
import Link from 'next/link';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import styles from './ProductRail.module.css';
import { Product } from '@/lib/schemas';
import PerfumeCard from '@/components/product/PerfumeCard';

interface ProductRailProps {
  id?: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  products: Product[];
  viewAllHref: string;
  viewAllLabel: string;
  variant?: 'alabaster' | 'sand';
}

interface Rail3DCardProps {
  children: ReactNode;
  index: number;
  trackRef: React.RefObject<HTMLDivElement | null>;
  scrollTick: number;
  className: string;
  registerSlot: (index: number, el: HTMLDivElement | null) => void;
}

function Rail3DCard({
  children,
  index,
  trackRef,
  scrollTick,
  className,
  registerSlot,
}: Rail3DCardProps) {
  const slotRef = useRef<HTMLDivElement>(null);

  // Scroll-driven coverflow offset (-1 = left edge, 0 = center spotlight, +1 = right edge)
  const rawOffset = useMotionValue(0);
  const smoothOffset = useSpring(rawOffset, {
    stiffness: 210,
    damping: 26,
    mass: 0.55,
  });

  // Pointer micro-tilt for physical 3D glass/card feel on hover
  const tiltXRaw = useMotionValue(0);
  const tiltYRaw = useMotionValue(0);
  const tiltX = useSpring(tiltXRaw, { stiffness: 260, damping: 24 });
  const tiltY = useSpring(tiltYRaw, { stiffness: 260, damping: 24 });

  // True 3D Coverflow transforms
  const scale = useTransform(smoothOffset, [-1, -0.45, 0, 0.45, 1], [0.84, 0.93, 1.05, 0.93, 0.84]);
  const rotateY = useTransform(smoothOffset, [-1, -0.4, 0, 0.4, 1], [26, 12, 0, -12, -26]);
  const z = useTransform(smoothOffset, [-1, -0.45, 0, 0.45, 1], [-115, -40, 48, -40, -115]);
  const y = useTransform(smoothOffset, [-1, 0, 1], [16, -6, 16]);
  const opacity = useTransform(smoothOffset, [-1, -0.55, 0, 0.55, 1], [0.68, 0.92, 1, 0.92, 0.68]);
  const zIndex = useTransform(smoothOffset, [-1, -0.25, 0, 0.25, 1], [1, 6, 20, 6, 1]);

  // Dynamic specular sheen & contact floor shadow
  const sheenOpacity = useTransform(smoothOffset, [-1, -0.25, 0, 0.25, 1], [0.45, 0.18, 0.05, 0.18, 0.45]);
  const shadowScale = useTransform(smoothOffset, [-1, 0, 1], [0.78, 1.06, 0.78]);
  const shadowOpacity = useTransform(smoothOffset, [-1, 0, 1], [0.35, 0.95, 0.35]);

  useEffect(() => {
    registerSlot(index, slotRef.current);
    return () => registerSlot(index, null);
  }, [index, registerSlot]);

  useEffect(() => {
    const track = trackRef.current;
    const slot = slotRef.current;
    if (!track || !slot) return;

    const trackRect = track.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;
    const slotCenter = slotRect.left + slotRect.width / 2;

    const halfWidth = Math.max(1, trackRect.width / 2);
    const normalized = Math.max(-1, Math.min(1, (slotCenter - trackCenter) / halfWidth));
    rawOffset.set(normalized);
  }, [trackRef, scrollTick, rawOffset]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    tiltYRaw.set(px * 9);
    tiltXRaw.set(-py * 7);
  };

  const handleMouseLeave = () => {
    tiltXRaw.set(0);
    tiltYRaw.set(0);
  };

  return (
    <motion.div
      ref={slotRef}
      className={className}
      style={{
        scale,
        rotateY,
        z,
        y,
        opacity,
        zIndex,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        className={styles.cardInnerTilt}
        style={{
          rotateX: tiltX,
          rotateY: tiltY,
        }}
        whileHover={{
          y: -6,
          transition: { type: 'spring', stiffness: 320, damping: 22 },
        }}
      >
        {children}
        <motion.div className={styles.sheenOverlay} style={{ opacity: sheenOpacity }} />
      </motion.div>

      <motion.div
        className={styles.floorShadow}
        style={{ scaleX: shadowScale, opacity: shadowOpacity }}
      />
    </motion.div>
  );
}

export default function ProductRail({
  id,
  eyebrow,
  title,
  subtitle,
  products,
  viewAllHref,
  viewAllLabel,
  variant = 'alabaster',
}: ProductRailProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const slotElementsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollTick, setScrollTick] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragState = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const progressRaw = useMotionValue(0.1);
  const progressScaleX = useSpring(progressRaw, { stiffness: 220, damping: 28 });

  const totalSlots = products.length + 1; // all section cards + Explore More portal card

  const registerSlot = useCallback((index: number, el: HTMLDivElement | null) => {
    slotElementsRef.current[index] = el;
  }, []);

  const syncScrollMetrics = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const ratio = Math.min(1, Math.max(0.08, el.scrollLeft / maxScroll));
    progressRaw.set(el.scrollWidth <= el.clientWidth ? 1 : ratio);

    setCanScrollLeft(el.scrollLeft > 12);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 12);

    // Find which card is closest to center spotlight
    const trackRect = el.getBoundingClientRect();
    const center = trackRect.left + trackRect.width / 2;
    let closestIdx = 0;
    let closestDist = Infinity;

    slotElementsRef.current.forEach((slotEl, idx) => {
      if (!slotEl) return;
      const r = slotEl.getBoundingClientRect();
      const dist = Math.abs(r.left + r.width / 2 - center);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    setActiveIndex(closestIdx);
    setScrollTick((t) => t + 1);
  }, [progressRaw]);

  useEffect(() => {
    syncScrollMetrics();
    window.addEventListener('resize', syncScrollMetrics);
    return () => window.removeEventListener('resize', syncScrollMetrics);
  }, [syncScrollMetrics, products.length]);

  const scrollToSlot = (index: number) => {
    const track = trackRef.current;
    const target = slotElementsRef.current[index];
    if (!track || !target) return;

    const targetLeft =
      target.offsetLeft - track.clientWidth / 2 + target.clientWidth / 2;
    track.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  const scrollTrack = (direction: 'left' | 'right') => {
    const nextIdx =
      direction === 'left'
        ? Math.max(0, activeIndex - 1)
        : Math.min(totalSlots - 1, activeIndex + 1);
    scrollToSlot(nextIdx);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || e.pointerType === 'touch' || e.button !== 0) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || !dragState.current.active) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 6) {
      dragState.current.moved = true;
    }
    el.scrollLeft = dragState.current.startScrollLeft - dx;
  };

  const endDrag = () => {
    dragState.current.active = false;
    setIsDragging(false);
    setTimeout(() => {
      dragState.current.moved = false;
    }, 60);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragState.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <section
      id={id}
      className={`${styles.section} ${variant === 'sand' ? styles.sectionSand : ''}`}
    >
      <div className={styles.inner}>
        <div className={styles.header}>
          <div>
            <span className={styles.eyebrow}>{eyebrow}</span>
            <h2 className={styles.title}>{title}</h2>
            <p className={styles.subtitle}>{subtitle}</p>
          </div>

          <div className={styles.headerControls}>
            <div className={styles.arrowGroup}>
              <button
                type="button"
                onClick={() => scrollTrack('left')}
                disabled={!canScrollLeft && activeIndex === 0}
                className={styles.arrowBtn}
                aria-label={`Previous ${title} card`}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack('right')}
                disabled={!canScrollRight && activeIndex >= totalSlots - 1}
                className={styles.arrowBtn}
                aria-label={`Next ${title} card`}
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <Link href={viewAllHref} className={styles.viewAll}>
              <span>
                {viewAllLabel} ({products.length})
              </span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        <div className={styles.railViewport}>
          <div
            ref={trackRef}
            onScroll={syncScrollMetrics}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerLeave={endDrag}
            onClickCapture={handleClickCapture}
            className={`${styles.horizontalTrack} ${
              isDragging ? styles.horizontalTrackDragging : ''
            }`}
          >
            {/* Show ALL cards in this section horizontally */}
            {products.map((product, index) => (
              <Rail3DCard
                key={product.id}
                index={index}
                trackRef={trackRef}
                scrollTick={scrollTick}
                className={styles.cardSlot}
                registerSlot={registerSlot}
              >
                <PerfumeCard product={product} />
              </Rail3DCard>
            ))}

            {/* End-of-rail Explore More Portal */}
            <Rail3DCard
              index={products.length}
              trackRef={trackRef}
              scrollTick={scrollTick}
              className={styles.exploreSlot}
              registerSlot={registerSlot}
            >
              <Link href={viewAllHref} className={styles.exploreCard}>
                <div>
                  <span className={styles.exploreEyebrow}>
                    <Sparkles
                      size={12}
                      style={{ display: 'inline', marginRight: 5, verticalAlign: 'text-top' }}
                    />
                    Whole Section Grid
                  </span>
                  <h3 className={styles.exploreHeading}>
                    Explore More ({products.length} Creations)
                  </h3>
                  <p className={styles.exploreCopy}>
                    Open the dedicated page showing every fragrance, pure oil, filter, and
                    sale deal in {title.toLowerCase()}.
                  </p>
                </div>

                <span className={styles.exploreCta}>
                  <span>{viewAllLabel}</span>
                  <ArrowRight size={15} />
                </span>
              </Link>
            </Rail3DCard>
          </div>
        </div>

        <div className={styles.footerControls}>
          <div className={styles.dotsRow} aria-label="Slide selector">
            {Array.from({ length: totalSlots }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToSlot(idx)}
                className={`${styles.dotBtn} ${
                  activeIndex === idx ? styles.dotBtnActive : ''
                }`}
                aria-label={`Focus item ${idx + 1}`}
              />
            ))}
          </div>

          <div className={styles.progressWrap}>
            <div className={styles.progressTrack}>
              <motion.div
                className={styles.progressFill}
                style={{ scaleX: progressScaleX }}
              />
            </div>
            <span className={styles.counterLabel}>
              {String(Math.min(activeIndex + 1, totalSlots)).padStart(2, '0')} /{' '}
              {String(totalSlots).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}