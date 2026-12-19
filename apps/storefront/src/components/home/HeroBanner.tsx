'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Star } from 'lucide-react';
import styles from './HeroBanner.module.css';
import { getAvailableProducts, getAvailableVariants } from '@/data/products';
import ProductImage from '@/components/product/ProductImage';
import { OPEN_SOMMELIER_EVENT } from '@/components/layout/Navbar';
import { useStorefrontConfig } from '@/components/layout/StorefrontConfigProvider';

export default function HeroBanner() {
  const config = useStorefrontConfig();
  const PRODUCTS = getAvailableProducts();
  const featuredDeal =
    PRODUCTS.find((p) => p.slug === 'royal-layering-duo-deal') ?? PRODUCTS[0];
  if (!featuredDeal) return null;
  const defaultVariant = getAvailableVariants(featuredDeal)[0];

  return (
    <section className={styles.hero}>
      <div className={styles.inner}>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <span className={styles.eyebrow}>
            <Sparkles size={14} />
            {config.brandName} • Autumn Reserve Collection
          </span>
          <h1 className={styles.title}>
            Botanical Parfums &amp; <em>Pure Attar Oils</em> Steeped in Heritage
          </h1>
          <p className={styles.subtitle}>
            From 100% alcohol-free sandalwood attars to 32% Extrait de Parfums. Discover
            regular reserve icons, limited seasonal sales, and oil-plus-spray deals built for
            20-hour skin longevity.
          </p>

          <div className={styles.ctaRow}>
            <Link href="/shop?tier=sale" className={styles.primaryCta}>
              <span>Shop Sale &amp; Deals</span>
              <ArrowRight size={17} />
            </Link>
            <Link href="/shop?category=oil" className={styles.secondaryCta}>
              Explore Pure Oils
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent(OPEN_SOMMELIER_EVENT))}
              className={styles.secondaryCta}
            >
              <Sparkles size={15} />
              Ask AI Sommelier
            </button>
          </div>

          <div className={styles.statsRow}>
            <div className={styles.statItem}>
              <strong>18–22 hrs</strong>
              <span>Pure Oil Layering Wear</span>
            </div>
            <div className={styles.statItem}>
              <strong>Up to 25%</strong>
              <span>Off Seasonal &amp; Duo Deals</span>
            </div>
            <div className={styles.statItem}>
              <strong>{config.locations.length} Boutiques</strong>
              <span>{config.locations.map((location) => location.city).join(' • ')}</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          className={styles.showcaseCard}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className={styles.showcaseTop}>
            <span className={styles.dealPill}>{featuredDeal.dealTag ?? 'FEATURED DEAL'}</span>
            <span className={styles.ratingText}>
              <Star
                size={14}
                fill="#C5A059"
                color="#C5A059"
                style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-top' }}
              />
              {featuredDeal.rating} ({featuredDeal.reviewCount} reviews)
            </span>
          </div>

          <div className={styles.imageStage}>
            <ProductImage image={featuredDeal.image} size="lg" loading="eager" />
          </div>

          <div>
            <h2 className={styles.showcaseTitle}>{featuredDeal.name}</h2>
            <p className={styles.showcaseDesc}>{featuredDeal.subtitle}</p>
          </div>

          <div className={styles.showcaseFooter}>
            <div>
              <span className={styles.priceNow}>Rs {defaultVariant.price}</span>
              {defaultVariant.compareAtPrice && (
                <span className={styles.priceWas}>Rs {defaultVariant.compareAtPrice}</span>
              )}
            </div>
            <Link href={`/products/${featuredDeal.slug}`} className={styles.showcaseAction}>
              <span>Inspect Ritual</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}