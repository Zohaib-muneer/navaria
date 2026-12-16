'use client';

import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import styles from './NavariaLogo.module.css';

interface NavariaLogoProps {
  variant?: 'navbar' | 'hero' | 'footer';
  surface?: 'light' | 'dark';
  showTagline?: boolean;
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

export default function NavariaLogo({
  variant = 'navbar',
  surface = 'light',
  showTagline = true,
}: NavariaLogoProps) {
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
        isNavbar ? styles.variantNavbar : styles.variantFull
      } ${isHero && isDark ? styles.heroFrame : ''}`}
      onPointerEnter={() => setSprayBurstId((n) => n + 1)}
      initial={{ opacity: 0, y: -3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Perfume Flacon With Animated Liquid & Atomizer Spray */}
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
          className={styles.svg}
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

          {/* Animated Spray Cap */}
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
            {/* Right-Facing Atomizer Nozzle */}
            <rect x="75" y="14.5" width="4.5" height="6" rx="1" fill="#1C2420" />
            <circle cx="78" cy="17.5" r="1.4" fill="#FAF8F5" />
          </motion.g>

          {/* Neck Collar */}
          <rect
            x="51"
            y="26"
            width="18"
            height="6"
            rx="1"
            fill={isDark ? '#FAF8F5' : '#1B4332'}
            fillOpacity={isDark ? 0.88 : 0.92}
          />

          {/* Liquid Chamber (Sloshing Liquid + Dip Tube + Micro-Bubbles) */}
          <g clipPath={`url(#${chamberClipId})`}>
            {/* Internal Atomizer Dip Tube */}
            <path
              d="M 60 33 V 84 Q 60 95 51 101"
              fill="none"
              stroke="#EAD08D"
              strokeOpacity="0.55"
              strokeWidth="1.6"
              strokeLinecap="round"
            />

            {/* Liquid Body That Sloshes & Dips When Sprayed */}
            <motion.g
              style={{ transformOrigin: '60px 78px' }}
              initial={{ y: 58 }}
              animate={{
                y: [0, 2.2, 1.2, 0],
                rotate: [0, -6.5, 3.5, 0],
              }}
              transition={bottleSyncTransition}
            >
              {/* Curved Wavy Parfum Liquid Fill */}
              <path
                d="M 22 48 Q 41 44 60 48 T 98 48 V 116 H 22 Z"
                fill={`url(#${liquidGradId})`}
              />
              {/* Luminous Gold Meniscus Surface Highlight */}
              <path
                d="M 22 48 Q 41 44 60 48 T 98 48"
                fill="none"
                stroke="#EAD08D"
                strokeWidth="1.6"
                strokeOpacity="0.88"
              />
            </motion.g>

            {/* Glowing Essence Pulse Shooting Up the Dip Tube on Spray */}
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

            {/* Sparkling Essence Micro-Bubbles Rising Inside Liquid */}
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

          {/* Left Crystal Glass Bevel Reflection */}
          <path d="M 31 50 L 41 41 V 99 L 31 92 Z" fill={`url(#${glassGradId})`} />

          {/* Outer Chamfered Crystal Flacon Outline */}
          <path
            d="M 42 33 H 78 L 95 49 V 99 L 83 110 H 37 L 25 99 V 49 Z"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Compact Sleek Front Plaque so Liquid Remains Prominently Visible */}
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

      {/* Spray Cone & Golden Mist Particles Landing on Wordmark */}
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

      {/* Wordmark Catching the Golden Spray Shimmer */}
      <div className={`${styles.wordmark} ${!isNavbar ? styles.wordmarkFull : ''}`}>
        <span
          className={`${styles.primaryName} ${
            isNavbar ? styles.primaryNavbar : styles.primaryFull
          } ${isDark ? styles.primaryDark : ''}`}
        >
          NAVARIA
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