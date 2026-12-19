'use client';

import { useState, useEffect, useId, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  AnimatePresence,
  motion,
  useScroll,
  useMotionValueEvent,
} from 'framer-motion';
import {
  ShoppingBag,
  Sparkles,
  Menu,
  X,
  Search,
  ChevronDown,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import styles from './Navbar.module.css';
import { UserMenu } from '@/components/layout/UserMenu';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontConfig } from './StorefrontConfigProvider';

export const OPEN_SOMMELIER_EVENT = 'navaria:open-sommelier';

const emptySubscribe = () => () => {};
function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

/* =========================================================
   Shared Spraying Perfume Bottle Logo (for Navbar, Hero & Footer)
   ========================================================= */
interface NavariaBottleLogoProps {
  variant?: 'navbar' | 'hero' | 'footer';
  surface?: 'light' | 'dark';
  showTagline?: boolean;
  brandName?: string;
}

const NAVBAR_MIST_DROPLETS = [
  { tx: 28, ty: -4, r: 1.8, delay: 0.04 },
  { tx: 46, ty: 6, r: 2.2, delay: 0.08 },
  { tx: 64, ty: -6, r: 1.5, delay: 0.1 },
  { tx: 78, ty: 14, r: 2.0, delay: 0.12 },
  { tx: 96, ty: 2, r: 1.7, delay: 0.14 },
  { tx: 112, ty: 18, r: 2.1, delay: 0.16 },
  { tx: 128, ty: 6, r: 1.5, delay: 0.18 },
  { tx: 146, ty: 16, r: 1.8, delay: 0.2 },
  { tx: 158, ty: 26, r: 1.4, delay: 0.22 },
  { tx: 88, ty: 28, r: 1.4, delay: 0.15 },
];

const FULL_MIST_DROPLETS = [
  { cx: 146, cy: 14, tx: 22, ty: 48, r: 2.3, delay: 0.05 },
  { cx: 146, cy: 14, tx: -18, ty: 74, r: 2.0, delay: 0.08 },
  { cx: 146, cy: 14, tx: 44, ty: 92, r: 2.4, delay: 0.1 },
  { cx: 146, cy: 14, tx: 6, ty: 116, r: 1.8, delay: 0.12 },
  { cx: 146, cy: 14, tx: -52, ty: 144, r: 2.2, delay: 0.15 },
  { cx: 146, cy: 14, tx: -14, ty: 158, r: 2.5, delay: 0.17 },
  { cx: 146, cy: 14, tx: 32, ty: 162, r: 2.1, delay: 0.19 },
  { cx: 146, cy: 14, tx: 68, ty: 148, r: 2.0, delay: 0.21 },
  { cx: 146, cy: 14, tx: -76, ty: 168, r: 1.7, delay: 0.23 },
  { cx: 146, cy: 14, tx: 12, ty: 176, r: 1.9, delay: 0.25 },
];

const LIQUID_BUBBLES = [
  { cx: 38, startY: 94, rise: -36, r: 1.4, delay: 0.06 },
  { cx: 48, startY: 98, rise: -40, r: 1.1, delay: 0.14 },
  { cx: 74, startY: 95, rise: -34, r: 1.5, delay: 0.1 },
  { cx: 81, startY: 90, rise: -30, r: 1.2, delay: 0.2 },
];

export function NavariaBottleLogo({
  variant = 'navbar',
  surface = 'light',
  showTagline = true,
  brandName = 'Navaria',
}: NavariaBottleLogoProps) {
  const uid = useId().replace(/:/g, '');
  const [sprayBurstId, setSprayBurstId] = useState(0);

  const isNavbar = variant === 'navbar';
  const isHero = variant === 'hero';
  const isDark = surface === 'dark';

  const goldGradId = `nv-spray-gold-${uid}`;
  const liquidGradId = `nv-spray-liquid-${uid}`;
  const glassGradId = `nv-spray-glass-${uid}`;
  const chamberClipId = `nv-spray-clip-${uid}`;
  const coneGradId = `nv-spray-cone-${uid}`;

  const bottleClass = isNavbar
    ? styles.bottleNavbar
    : isHero
      ? styles.bottleHero
      : styles.bottleFooter;

  const svgSize = isNavbar ? 46 : isHero ? 156 : 94;

  const sprayCycleTiming = {
    duration: 1.25,
    repeat: Infinity,
    repeatDelay: 4.8,
    delay: 0.4,
    ease: 'easeOut' as const,
  };

  const bottleSyncTransition = {
    duration: 1.25,
    times: [0, 0.18, 0.55, 1],
    repeat: Infinity,
    repeatDelay: 4.8,
    delay: 0.35,
    ease: 'easeInOut' as const,
  };

  return (
    <motion.div
      className={`${styles.logoRoot} ${
        isNavbar ? styles.logoNavbar : styles.logoFull
      } ${isHero && isDark ? styles.logoHeroFrame : ''}`}
      onPointerEnter={() => setSprayBurstId((n) => n + 1)}
      initial={{ opacity: 0, y: -3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        key={`bottle-${sprayBurstId}`}
        className={`${styles.bottleWrap} ${bottleClass}`}
        animate={{ rotate: [0, 7, 7, 0] }}
        transition={bottleSyncTransition}
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 120 120"
          className={styles.bottleSvg}
          role="img"
          aria-label="Navaria Fragrances Spraying Perfume Bottle"
        >
          <defs>
            <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EAD08D" />
              <stop offset="48%" stopColor="#C5A059" />
              <stop offset="100%" stopColor="#946F2D" />
            </linearGradient>

            <linearGradient id={liquidGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              {isDark ? (
                <>
                  <stop offset="0%" stopColor="#EAD08D" stopOpacity="0.92" />
                  <stop offset="45%" stopColor="#C5A059" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#2D5A27" stopOpacity="0.96" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#3B7433" />
                  <stop offset="50%" stopColor="#1B4332" />
                  <stop offset="100%" stopColor="#112B20" />
                </>
              )}
            </linearGradient>

            <linearGradient id={glassGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FAF8F5" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#FAF8F5" stopOpacity="0.05" />
            </linearGradient>

            <clipPath id={chamberClipId}>
              <path d="M 44 38 H 76 L 90 51 V 96 L 80 105 H 40 L 30 96 V 51 Z" />
            </clipPath>
          </defs>

          <motion.g
            animate={{ y: [0, 2.5, 2.5, 0] }}
            transition={{
              duration: 1.25,
              times: [0, 0.18, 0.45, 1],
              repeat: Infinity,
              repeatDelay: 4.8,
              delay: 0.35,
            }}
          >
            <rect
              x="44"
              y="10"
              width="32"
              height="15"
              rx="2.5"
              fill={`url(#${goldGradId})`}
            />
            <rect
              x="48"
              y="12"
              width="24"
              height="2.2"
              rx="1"
              fill="#FAF8F5"
              fillOpacity="0.45"
            />
            <rect x="75" y="14.5" width="4.5" height="6" rx="1" fill="#1C2420" />
            <circle cx="78" cy="17.5" r="1.4" fill="#FAF8F5" />
          </motion.g>

          <rect
            x="51"
            y="26"
            width="18"
            height="6"
            rx="1"
            fill={isDark ? '#FAF8F5' : '#1B4332'}
            fillOpacity={isDark ? 0.88 : 0.92}
          />

          <g clipPath={`url(#${chamberClipId})`}>
            <path
              d="M 60 33 V 84 Q 60 95 51 101"
              fill="none"
              stroke="#EAD08D"
              strokeOpacity="0.55"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <motion.g
              style={{ transformOrigin: '60px 78px' }}
              initial={{ y: 58 }}
              animate={{
                y: [0, 2.2, 1.2, 0],
                rotate: [0, -6.5, 3.5, 0],
              }}
              transition={bottleSyncTransition}
            >
              <path
                d="M 22 48 Q 41 44 60 48 T 98 48 V 116 H 22 Z"
                fill={`url(#${liquidGradId})`}
              />
              <path
                d="M 22 48 Q 41 44 60 48 T 98 48"
                fill="none"
                stroke="#EAD08D"
                strokeWidth="1.6"
                strokeOpacity="0.88"
              />
            </motion.g>

            <motion.circle
              cx="60"
              cy="92"
              r="1.8"
              fill="#EAD08D"
              initial={{ opacity: 0, y: 0 }}
              animate={{
                opacity: [0, 0.95, 0.95, 0],
                y: [0, -28, -56, -60],
              }}
              transition={{
                duration: 0.55,
                repeat: Infinity,
                repeatDelay: 5.5,
                delay: 0.35,
                ease: 'easeOut',
              }}
            />

            {LIQUID_BUBBLES.map((b, i) => (
              <motion.circle
                key={i}
                cx={b.cx}
                cy={b.startY}
                r={b.r}
                fill="#EAD08D"
                initial={{ opacity: 0, y: 0, scale: 0.5 }}
                animate={{
                  opacity: [0, 0.85, 0.7, 0],
                  y: [0, b.rise * 0.55, b.rise, b.rise - 4],
                  scale: [0.5, 1.15, 0.9, 0.4],
                }}
                transition={{
                  ...sprayCycleTiming,
                  delay: 0.4 + b.delay,
                }}
              />
            ))}
          </g>

          <path d="M 31 50 L 41 41 V 99 L 31 92 Z" fill={`url(#${glassGradId})`} />

          <path
            d="M 42 33 H 78 L 95 49 V 99 L 83 110 H 37 L 25 99 V 49 Z"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          <rect
            x="46"
            y="64"
            width="28"
            height="24"
            rx="2.5"
            fill={isDark ? '#133124' : '#FAF8F5'}
            fillOpacity={0.92}
            stroke={`url(#${goldGradId})`}
            strokeWidth="1.6"
          />
          <path
            d="M 54.5 82 V 70 H 57.5 L 62.5 77.5 V 70 H 65.5 V 82 H 62.5 L 57.5 74.5 V 82 Z"
            fill={isDark ? '#C5A059' : '#1B4332'}
          />
        </svg>
      </motion.div>

      {isNavbar ? (
        <svg
          key={`spray-nav-${sprayBurstId}`}
          className={styles.sprayLayerNavbar}
          viewBox="0 0 175 52"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={coneGradId} x1="0%" y1="30%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#EAD08D" stopOpacity="0.68" />
              <stop offset="45%" stopColor="#C5A059" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#C5A059" stopOpacity="0" />
            </linearGradient>
          </defs>

          <motion.polygon
            points="2,11 168,-4 168,46"
            fill={`url(#${coneGradId})`}
            style={{ transformOrigin: '2px 11px' }}
            initial={{ opacity: 0, scaleX: 0.15, scaleY: 0.4 }}
            animate={{
              opacity: [0, 0.85, 0.4, 0],
              scaleX: [0.15, 1.05, 1.12, 1.15],
              scaleY: [0.4, 1, 1.05, 1.1],
            }}
            transition={sprayCycleTiming}
          />

          {NAVBAR_MIST_DROPLETS.map((d, i) => (
            <motion.circle
              key={i}
              cx={4}
              cy={11}
              r={d.r}
              fill={i % 2 === 0 ? '#C5A059' : '#EAD08D'}
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.3 }}
              animate={{
                opacity: [0, 0.95, 0.75, 0],
                x: [0, d.tx * 0.7, d.tx, d.tx + 8],
                y: [0, d.ty * 0.6, d.ty, d.ty + 4],
                scale: [0.3, 1.2, 0.9, 0.3],
              }}
              transition={{
                ...sprayCycleTiming,
                delay: 0.4 + d.delay,
              }}
            />
          ))}
        </svg>
      ) : (
        <svg
          key={`spray-full-${sprayBurstId}`}
          className={`${styles.sprayLayerFull} ${
            !isHero ? styles.sprayLayerFooter : ''
          }`}
          viewBox="0 0 260 220"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={coneGradId} x1="55%" y1="5%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#EAD08D" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#C5A059" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#C5A059" stopOpacity="0" />
            </linearGradient>
          </defs>

          <motion.polygon
            points="146,14 250,188 18,188"
            fill={`url(#${coneGradId})`}
            style={{ transformOrigin: '146px 14px' }}
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{
              opacity: [0, 0.75, 0.35, 0],
              scale: [0.2, 1.02, 1.08, 1.1],
            }}
            transition={sprayCycleTiming}
          />

          {FULL_MIST_DROPLETS.map((d, i) => (
            <motion.circle
              key={i}
              cx={d.cx}
              cy={d.cy}
              r={d.r}
              fill={i % 2 === 0 ? '#EAD08D' : '#C5A059'}
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.3 }}
              animate={{
                opacity: [0, 0.95, 0.7, 0],
                x: [0, d.tx * 0.65, d.tx, d.tx * 1.08],
                y: [0, d.ty * 0.6, d.ty, d.ty + 10],
                scale: [0.3, 1.25, 0.95, 0.3],
              }}
              transition={{
                ...sprayCycleTiming,
                delay: 0.4 + d.delay,
              }}
            />
          ))}
        </svg>
      )}

      <div className={`${styles.wordmark} ${!isNavbar ? styles.wordmarkFull : ''}`}>
        <span
          className={`${styles.primaryName} ${
            isNavbar ? styles.primaryNavbar : styles.primaryFull
          } ${isDark ? styles.primaryDark : ''}`}
        >
          {brandName.toUpperCase()}
          <motion.span
            key={`sheen-${sprayBurstId}`}
            className={styles.textMistSheen}
            aria-hidden="true"
            initial={{ x: '-140%', opacity: 0 }}
            animate={{
              x: ['-140%', '260%'],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: 0.95,
              repeat: Infinity,
              repeatDelay: 5.1,
              delay: 0.62,
              ease: 'easeInOut',
            }}
          />
        </span>

        {showTagline && (
          <div className={`${styles.subRow} ${!isNavbar ? styles.subRowFull : ''}`}>
            {!isNavbar && (
              <motion.span
                className={`${styles.hairline} ${styles.hairlineLeft}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.55, delay: 0.3 }}
              />
            )}
            <span
              className={`${styles.secondaryLabel} ${
                !isNavbar ? styles.secondaryFull : ''
              }`}
            >
              FRAGRANCES
            </span>
            <motion.span
              className={styles.hairline}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.55, delay: 0.3 }}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* =========================================================
   Random Global Background Spray Layer Across Every Page
   ========================================================= */
type LiquidTheme = 'emerald' | 'moss' | 'amber';

interface AmbientBurst {
  id: number;
  side: 'left' | 'right';
  topPercent: number;
  edgePercent: number;
  scale: number;
  baseTilt: number;
  liquidTheme: LiquidTheme;
}

const AMBIENT_THEMES: LiquidTheme[] = ['emerald', 'moss', 'amber'];

const AMBIENT_CLOUD = [
  { tx: 75, ty: -18, r: 2.6, delay: 0.04 },
  { tx: 120, ty: 14, r: 3.4, delay: 0.08 },
  { tx: 165, ty: -26, r: 2.2, delay: 0.1 },
  { tx: 195, ty: 44, r: 3.8, delay: 0.12 },
  { tx: 235, ty: 8, r: 2.9, delay: 0.15 },
  { tx: 270, ty: -14, r: 3.1, delay: 0.17 },
  { tx: 295, ty: 68, r: 2.5, delay: 0.2 },
  { tx: 330, ty: 28, r: 3.5, delay: 0.22 },
  { tx: 365, ty: -4, r: 2.2, delay: 0.25 },
  { tx: 385, ty: 56, r: 2.8, delay: 0.28 },
  { tx: 155, ty: 78, r: 2.1, delay: 0.16 },
  { tx: 250, ty: 92, r: 2.4, delay: 0.21 },
];

const INITIAL_AMBIENT: AmbientBurst = {
  id: 0,
  side: 'right',
  topPercent: 22,
  edgePercent: 4,
  scale: 1,
  baseTilt: -6,
  liquidTheme: 'emerald',
};

function createAmbientBurst(nextId: number): AmbientBurst {
  return {
    id: nextId,
    side: Math.random() > 0.5 ? 'left' : 'right',
    topPercent: Math.round(14 + Math.random() * 62),
    edgePercent: Math.round(2 + Math.random() * 8),
    scale: Number((0.86 + Math.random() * 0.3).toFixed(2)),
    baseTilt: Math.round(-8 + Math.random() * 14),
    liquidTheme: AMBIENT_THEMES[Math.floor(Math.random() * AMBIENT_THEMES.length)],
  };
}

function AmbientBackgroundSpray({ pathname }: { pathname: string }) {
  const uid = useId().replace(/:/g, '');
  const [burst, setBurst] = useState<AmbientBurst>(INITIAL_AMBIENT);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const startTimer = setTimeout(() => {
      setVisible(true);
      setBurst((prev) => createAmbientBurst(prev.id + 1));
    }, 550);

    const interval = setInterval(() => {
      setVisible(true);
      setBurst((prev) => createAmbientBurst(prev.id + 1));
    }, 6400);

    return () => {
      clearTimeout(startTimer);
      clearInterval(interval);
    };
  }, [pathname]);

  if (!visible) return null;

  const goldId = `amb-g-${uid}`;
  const liqId = `amb-l-${uid}`;
  const clipId = `amb-c-${uid}`;
  const coneId = `amb-k-${uid}`;

  const posStyle: React.CSSProperties =
    burst.side === 'left'
      ? { top: `${burst.topPercent}%`, left: `${burst.edgePercent}%` }
      : { top: `${burst.topPercent}%`, right: `${burst.edgePercent}%` };

  const stops =
    burst.liquidTheme === 'amber'
      ? ['#EAD08D', '#C5A059', '#7A541D']
      : burst.liquidTheme === 'moss'
        ? ['#4E7A44', '#2D5A27', '#1B4332']
        : ['#2D5A27', '#1B4332', '#10291E'];

  return (
    <div className={styles.ambientOverlay} aria-hidden="true">
      <AnimatePresence mode="wait">
        <motion.div
          key={burst.id}
          className={styles.ambientSpot}
          style={{ ...posStyle, transformOrigin: 'center center' }}
          initial={{
            opacity: 0,
            scale: burst.scale * 0.84,
            scaleX: burst.side === 'right' ? -burst.scale * 0.84 : burst.scale * 0.84,
            y: 14,
          }}
          animate={{
            opacity: [0, 0.25, 0.25, 0],
            scale: burst.scale,
            scaleX: burst.side === 'right' ? -burst.scale : burst.scale,
            y: [14, 0, -6, -12],
          }}
          exit={{ opacity: 0 }}
          transition={{ duration: 5.4, times: [0, 0.14, 0.82, 1], ease: 'easeInOut' }}
        >
          <motion.div
            className={styles.ambientFlacon}
            initial={{ rotate: burst.baseTilt }}
            animate={{
              rotate: [
                burst.baseTilt,
                burst.baseTilt + 9,
                burst.baseTilt + 9,
                burst.baseTilt,
              ],
            }}
            transition={{
              duration: 1.5,
              times: [0, 0.2, 0.58, 1],
              delay: 0.45,
              ease: 'easeInOut',
            }}
          >
            <svg width="112" height="112" viewBox="0 0 120 120" style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#EAD08D" />
                  <stop offset="50%" stopColor="#C5A059" />
                  <stop offset="100%" stopColor="#946F2D" />
                </linearGradient>
                <linearGradient id={liqId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={stops[0]} />
                  <stop offset="55%" stopColor={stops[1]} />
                  <stop offset="100%" stopColor={stops[2]} />
                </linearGradient>
                <clipPath id={clipId}>
                  <path d="M 44 38 H 76 L 90 51 V 96 L 80 105 H 40 L 30 96 V 51 Z" />
                </clipPath>
              </defs>

              <motion.g
                animate={{ y: [0, 2.8, 2.8, 0] }}
                transition={{ duration: 1.5, times: [0, 0.2, 0.5, 1], delay: 0.45 }}
              >
                <rect x="44" y="10" width="32" height="15" rx="2.5" fill={`url(#${goldId})`} />
                <rect x="75" y="14.5" width="4.5" height="6" rx="1" fill="#1C2420" />
                <circle cx="78" cy="17.5" r="1.4" fill="#FAF8F5" />
              </motion.g>

              <rect x="51" y="26" width="18" height="6" rx="1" fill="#1B4332" />

              <g clipPath={`url(#${clipId})`}>
                <path
                  d="M 60 33 V 84 Q 60 95 51 101"
                  fill="none"
                  stroke="#EAD08D"
                  strokeOpacity="0.6"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <motion.g
                  style={{ transformOrigin: '60px 78px' }}
                  animate={{ y: [0, 2.5, 1.2, 0], rotate: [0, -7, 4, 0] }}
                  transition={{
                    duration: 1.5,
                    times: [0, 0.22, 0.6, 1],
                    delay: 0.45,
                    ease: 'easeInOut',
                  }}
                >
                  <path
                    d="M 22 48 Q 41 44 60 48 T 98 48 V 116 H 22 Z"
                    fill={`url(#${liqId})`}
                  />
                  <path
                    d="M 22 48 Q 41 44 60 48 T 98 48"
                    fill="none"
                    stroke="#EAD08D"
                    strokeWidth="1.6"
                  />
                </motion.g>
              </g>

              <path
                d="M 42 33 H 78 L 95 49 V 99 L 83 110 H 37 L 25 99 V 49 Z"
                fill="none"
                stroke={`url(#${goldId})`}
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <rect
                x="46"
                y="64"
                width="28"
                height="24"
                rx="2.5"
                fill="#FAF8F5"
                fillOpacity={0.9}
                stroke={`url(#${goldId})`}
                strokeWidth="1.6"
              />
              <path
                d="M 54.5 82 V 70 H 57.5 L 62.5 77.5 V 70 H 65.5 V 82 H 62.5 L 57.5 74.5 V 82 Z"
                fill="#1B4332"
              />
            </svg>
          </motion.div>

          <svg className={styles.ambientPlume} viewBox="0 0 420 240" aria-hidden="true">
            <defs>
              <linearGradient id={coneId} x1="0%" y1="20%" x2="100%" y2="55%">
                <stop offset="0%" stopColor="#EAD08D" stopOpacity="0.65" />
                <stop offset="40%" stopColor="#C5A059" stopOpacity="0.28" />
                <stop offset="75%" stopColor="#2D5A27" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#C5A059" stopOpacity="0" />
              </linearGradient>
            </defs>

            <motion.polygon
              points="4,46 410,-10 410,195"
              fill={`url(#${coneId})`}
              style={{ transformOrigin: '4px 46px' }}
              initial={{ opacity: 0, scaleX: 0.1, scaleY: 0.35 }}
              animate={{
                opacity: [0, 0.85, 0.45, 0],
                scaleX: [0.1, 1, 1.12, 1.18],
                scaleY: [0.35, 1, 1.08, 1.14],
              }}
              transition={{ duration: 2.1, delay: 0.55, ease: 'easeOut' }}
            />

            {AMBIENT_CLOUD.map((m, idx) => (
              <motion.circle
                key={idx}
                cx={8}
                cy={46}
                r={m.r}
                fill={idx % 3 === 0 ? '#C5A059' : idx % 3 === 1 ? '#EAD08D' : '#2D5A27'}
                initial={{ opacity: 0, x: 0, y: 0, scale: 0.3 }}
                animate={{
                  opacity: [0, 0.9, 0.65, 0],
                  x: [0, m.tx * 0.65, m.tx, m.tx + 24],
                  y: [0, m.ty * 0.65, m.ty, m.ty + 14],
                  scale: [0.3, 1.25, 1, 0.4],
                }}
                transition={{ duration: 2.3, delay: 0.55 + m.delay, ease: 'easeOut' }}
              />
            ))}
          </svg>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* =========================================================
   Main Transparent Navbar
   ========================================================= */
const ANNOUNCEMENTS = [
  {
    id: 'sale',
    content: (
      <>
        Autumn Reserve Sale: Up to <strong>25% Off</strong> Pure Attar Oils &amp; Layering Duos •
        Code <strong>NAVARIA15</strong>
      </>
    ),
  },
  {
    id: 'gift',
    content: (
      <>
        Complimentary <strong>3ml Attar Sample</strong> Over Rs 110 • Free Express Delivery Over{' '}
        <strong>Rs 150</strong>
      </>
    ),
  },
  {
    id: 'stores',
    content: (
      <>
        Visit Our Botanical Salons: <strong>Lahore</strong> (Gulberg III) •{' '}
        <strong>Karachi</strong> (Clifton) • <strong>Islamabad</strong> (Kohsar F-6)
      </>
    ),
  },
];

interface MegaItem {
  label: string;
  sub: string;
  href: string;
}

const FRAGRANCE_MENU: MegaItem[] = [
  {
    label: 'All Extraits & EDPs',
    sub: '20%–32% botanical concentration',
    href: '/shop?category=fragrance',
  },
  {
    label: 'Oud & Resin Sprays',
    sub: 'Saffron, cedar & smoked agarwood',
    href: '/shop?category=fragrance&family=Oud+%26+Resin',
  },
  {
    label: 'Botanical Citrus & Fig',
    sub: 'Daytime verbena & coastal fig',
    href: '/shop?category=fragrance&family=Botanical+Citrus',
  },
  {
    label: 'Spiced Amber & Floral',
    sub: 'Evening benzoin & Florentine orris',
    href: '/shop?category=fragrance&family=Spiced+Amber',
  },
];

const OIL_MENU: MegaItem[] = [
  {
    label: 'All Pure Attar Oils',
    sub: '100% alcohol-free jojoba & sandalwood',
    href: '/shop?category=oil',
  },
  {
    label: 'Oud & Sandalwood Attars',
    sub: 'Up to 18-hour traditional distillation',
    href: '/shop?category=oil&family=Oud+%26+Resin',
  },
  {
    label: 'Floral & Skin Elixirs',
    sub: 'Taif rose, Motia jasmine & neroli',
    href: '/shop?category=oil&family=Velvet+Floral',
  },
  {
    label: 'Oil + Spray Bundle Deals',
    sub: 'Save up to Rs 53 on layering duos',
    href: '/shop?category=deal',
  },
];

export default function Navbar() {
  const config = useStorefrontConfig();
  const pathname = usePathname();
  const router = useRouter();
  const isClient = useIsClient();
  const { scrollY } = useScroll();

  const [scrolled, setScrolled] = useState(false);
  const [tickerIdx, setTickerIdx] = useState(0);
  const [clickedKey, setClickedKey] = useState<string | null>(null);
  const [hoveredMenu, setHoveredMenu] = useState<'fragrance' | 'oil' | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const openCart = useCartStore((s) => s.openCart);
  const totalItems = useCartStore((s) => s.getTotalItems());
  const subtotal = useCartStore((s) => s.getSubtotal());
  const authUser = useAuthStore((s) => s.user);
  const authFetched = useAuthStore((s) => s.hasFetched);
  const refreshSession = useAuthStore((s) => s.refreshSession);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    if (!authFetched) void refreshSession();
  }, [authFetched, refreshSession]);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 24);
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const derivedKey = (() => {
    if (pathname === '/') return 'home';
    if (pathname.startsWith('/shop')) {
      if (clickedKey && ['all', 'fragrance', 'oil', 'sale'].includes(clickedKey)) {
        return clickedKey;
      }
      if (isClient) {
        const sp = new URLSearchParams(window.location.search);
        const cat = sp.get('category');
        const tier = sp.get('tier');
        if (tier === 'sale' || tier === 'deal') return 'sale';
        if (cat === 'oil') return 'oil';
        if (cat === 'fragrance') return 'fragrance';
      }
      return 'all';
    }
    return '';
  })();

  const handleOpenSommelier = () => {
    window.dispatchEvent(new CustomEvent(OPEN_SOMMELIER_EVENT));
    setMobileOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    setClickedKey('all');
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const navTabs = [
    { key: 'all', label: 'Shop All', href: '/shop', dropdown: null },
    {
      key: 'fragrance',
      label: 'Fragrances',
      href: '/shop?category=fragrance',
      dropdown: 'fragrance' as const,
    },
    {
      key: 'oil',
      label: 'Pure Oils',
      href: '/shop?category=oil',
      dropdown: 'oil' as const,
    },
    {
      key: 'sale',
      label: 'Sale & Deals',
      href: '/shop?tier=sale',
      dropdown: null,
      badge: '25%',
    },
    { key: 'boutiques', label: 'Boutiques', href: '/#boutiques', dropdown: null },
  ];

  return (
    <>
      <AmbientBackgroundSpray pathname={pathname} />

      <header className={styles.wrapper}>
        <div className={styles.announcement}>
          <AnimatePresence mode="wait">
            <motion.span
              key={ANNOUNCEMENTS[tickerIdx].id}
              className={styles.announcementText}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {ANNOUNCEMENTS[tickerIdx].content}
            </motion.span>
          </AnimatePresence>
        </div>

        <nav
          className={`${styles.navbar} ${scrolled ? styles.navbarScrolled : ''}`}
          aria-label="Main Navigation"
        >
          <div className={styles.inner}>
            <Link
              href="/"
              className={styles.brandLink}
              aria-label={`${config.brandName} Home`}
              onClick={() => setClickedKey('home')}
            >
              <NavariaBottleLogo
                variant="navbar"
                surface="light"
                showTagline
                brandName={config.brandName}
              />
            </Link>

            <div className={styles.navLinks}>
              {navTabs.map((tab) => {
                const isActive = derivedKey === tab.key;
                return (
                  <div
                    key={tab.key}
                    className={styles.navItemWrap}
                    onPointerEnter={(event) => {
                      if (tab.dropdown && event.pointerType === 'mouse') {
                        setHoveredMenu(tab.dropdown);
                      }
                    }}
                    onPointerLeave={(event) => {
                      if (
                        tab.dropdown &&
                        event.pointerType === 'mouse' &&
                        !event.currentTarget.contains(document.activeElement)
                      ) {
                        setHoveredMenu(null);
                      }
                    }}
                    onFocus={() => tab.dropdown && setHoveredMenu(tab.dropdown)}
                    onBlur={(event) => {
                      if (
                        tab.dropdown &&
                        !event.currentTarget.contains(event.relatedTarget as Node | null)
                      ) {
                        setHoveredMenu(null);
                      }
                    }}
                  >
                    <Link
                      href={tab.href}
                      aria-expanded={tab.dropdown ? hoveredMenu === tab.dropdown : undefined}
                      onClick={(event) => {
                        if (tab.dropdown && window.matchMedia('(hover: none)').matches) {
                          event.preventDefault();
                          setHoveredMenu((current) =>
                            current === tab.dropdown ? null : tab.dropdown,
                          );
                          return;
                        }

                        setClickedKey(tab.key);
                        setHoveredMenu(null);
                      }}
                      className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="navaria-active-nav-pill"
                          className={styles.activePillBg}
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        />
                      )}
                      <span>{tab.label}</span>
                      {tab.badge && <span className={styles.dealBadge}>{tab.badge}</span>}
                      {tab.dropdown && <ChevronDown size={13} />}
                    </Link>

                    <AnimatePresence>
                      {tab.dropdown && hoveredMenu === tab.dropdown && (
                        <div className={styles.megaPos}>
                          <motion.div
                            className={styles.megaDropdown}
                            initial={{ opacity: 0, y: 8, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.97 }}
                            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          >
                            <div className={styles.megaHeader}>
                              {tab.dropdown === 'fragrance'
                                ? 'Artisanal Sprays & Extraits'
                                : '100% Alcohol-Free Oils'}
                            </div>
                            <div className={styles.megaList}>
                              {(tab.dropdown === 'fragrance' ? FRAGRANCE_MENU : OIL_MENU).map(
                                (item) => (
                                  <Link
                                    key={item.href}
                                    href={item.href}
                                    className={styles.megaLink}
                                    onClick={() => {
                                      setClickedKey(tab.key);
                                      setHoveredMenu(null);
                                    }}
                                  >
                                    <div>
                                      <span className={styles.megaTitle}>{item.label}</span>
                                      <span className={styles.megaSub}>{item.sub}</span>
                                    </div>
                                    <ArrowRight size={14} color="#C5A059" />
                                  </Link>
                                ),
                              )}
                            </div>
                          </motion.div>
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <div className={styles.actions}>
              <motion.button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                className={styles.iconBtn}
                aria-label="Toggle quick search"
                aria-expanded={searchOpen}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
              >
                {searchOpen ? <X size={16} /> : <Search size={16} />}
              </motion.button>

              <motion.button
                type="button"
                onClick={handleOpenSommelier}
                className={styles.sommelierBtn}
                aria-label="Open AI Scent Sommelier"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
              >
                <Sparkles size={15} color="#C5A059" />
                <span className={styles.sommelierText}>AI Sommelier</span>
              </motion.button>

              <motion.button
                type="button"
                onClick={openCart}
                className={styles.cartBtn}
                aria-label="Open Shopping Bag"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
              >
                <ShoppingBag size={15} />
                <span className={styles.cartLabel}>Bag</span>
                {isClient && totalItems > 0 && (
                  <span className={styles.cartSubtotal}>Rs {subtotal}</span>
                )}
                <motion.span
                  key={isClient ? totalItems : 0}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                  className={styles.cartBadge}
                >
                  {isClient ? totalItems : 0}
                </motion.span>
              </motion.button>

              <UserMenu />

              <button
                type="button"
                className={styles.mobileMenuBtn}
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </nav>

        <AnimatePresence>
          {searchOpen && (
            <motion.div
              className={styles.searchTray}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <form onSubmit={handleSearchSubmit} className={styles.searchTrayInner}>
                <div className={styles.searchInputWrap}>
                  <Search size={16} className={styles.searchIcon} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search oud, rose, sandalwood oil, bergamot, deal..."
                    className={styles.searchInput}
                  />
                </div>
                <button type="submit" className={styles.searchGoBtn}>
                  Search
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              className={styles.mobileDrawer}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
            >
              <Link
                href="/shop"
                className={styles.mobileLink}
                onClick={() => setMobileOpen(false)}
              >
                <span>All Creations</span>
                <ArrowRight size={15} color="#C5A059" />
              </Link>
              <Link
                href="/shop?category=fragrance"
                className={styles.mobileLink}
                onClick={() => setMobileOpen(false)}
              >
                <span>Fragrances (EDP &amp; Extraits)</span>
                <ArrowRight size={15} color="#C5A059" />
              </Link>
              <Link
                href="/shop?category=oil"
                className={styles.mobileLink}
                onClick={() => setMobileOpen(false)}
              >
                <span>Pure Oils &amp; Attars</span>
                <ArrowRight size={15} color="#C5A059" />
              </Link>
              <Link
                href="/shop?tier=sale"
                className={styles.mobileLink}
                onClick={() => setMobileOpen(false)}
              >
                <span>Sale &amp; Layering Deals</span>
                <span className={styles.dealBadge}>SAVE 25%</span>
              </Link>

              <div className={styles.mobileFooterRow}>
                <Link
                  href="/#boutiques"
                  className={styles.mobileLink}
                  onClick={() => setMobileOpen(false)}
                >
                  <span>Boutiques</span>
                  <MapPin size={15} color="#1B4332" />
                </Link>
                <button
                  type="button"
                  onClick={handleOpenSommelier}
                  className={styles.mobileLink}
                >
                  <span>AI Sommelier</span>
                  <Sparkles size={15} color="#C5A059" />
                </button>
              </div>
              {authFetched && (
                authUser ? (
                  <div className={styles.mobileAccountPanel}>
                    <div>
                      <span className={styles.mobileAccountName}>
                        {authUser.name.split(" ")[0]}
                      </span>
                      <span className={styles.mobileAccountEmail}>{authUser.email}</span>
                    </div>
                    <div className={styles.mobileAccountActions}>
                      {authUser.role === "admin" && (
                        <Link href="/admin" onClick={() => setMobileOpen(false)}>
                          Atelier Control
                        </Link>
                      )}
                      <Link href="/account" onClick={() => setMobileOpen(false)}>
                        My Account
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          await logout();
                          setMobileOpen(false);
                          router.push("/");
                          router.refresh();
                        }}
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                ) : (
                  <Link
                    href="/auth/login"
                    className={styles.mobileSignIn}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span>Sign In</span>
                    <ArrowRight size={15} />
                  </Link>
                )
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}