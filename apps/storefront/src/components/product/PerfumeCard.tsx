'use client';

import Link from 'next/link';
import { Star, ShoppingBag } from 'lucide-react';
import styles from './PerfumeCard.module.css';
import { Product } from '@/lib/schemas';
import { getAvailableVariants, getSavingsPercent } from '@/data/products';
import { useCartStore } from '@/store/useCartStore';
import ProductImage from './ProductImage';

interface PerfumeCardProps {
  product: Product;
  /** Optional override URL if you want clicking the card to open a section page */
  hrefOverride?: string;
}

export default function PerfumeCard({ product, hrefOverride }: PerfumeCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const availableVariants = getAvailableVariants(product);
  if (availableVariants.length === 0) return null;
  const defaultVariant = availableVariants[0];
  const savings = getSavingsPercent(defaultVariant.price, defaultVariant.compareAtPrice);
  const targetHref = hrefOverride ?? `/products/${product.slug}`;

  const categoryText =
    product.category === 'oil'
      ? 'Pure Oil'
      : product.category === 'deal'
        ? 'Bundle Deal'
        : 'Fragrance';

  return (
    <article className={styles.card}>
      <Link
        href={targetHref}
        className={styles.cardCoverLink}
        aria-label={`Open ${product.name}`}
      />

      <div>
        <div className={styles.topBadges}>
          <span className={styles.categoryPill}>{categoryText}</span>
          {product.dealTag ? (
            <span className={styles.dealBadge}>{product.dealTag}</span>
          ) : savings > 0 ? (
            <span className={styles.dealBadge}>SAVE {savings}%</span>
          ) : (
            <span className={styles.regularBadge}>Signature Regular</span>
          )}
        </div>

        <div className={styles.visualBox} style={{ marginTop: 10 }}>
          <ProductImage image={product.image} size="card" />
          {product.alcoholFree && (
            <span className={styles.alcoholFreeTag}>100% Alcohol-Free</span>
          )}
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.metaRow}>
          <span>{product.scentFamily}</span>
          <span className={styles.rating}>
            <Star size={13} fill="#C5A059" color="#C5A059" />
            {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
        </div>

        <h3 className={styles.titleHeading}>{product.name}</h3>
        <p className={styles.subtitle}>{product.subtitle}</p>
        <div className={styles.notesLine}>
          {product.notes.top[0]} • {product.notes.heart[0]} • {product.notes.base[0]}
        </div>
      </div>

      <div className={styles.footer}>
        <div>
          <span className={styles.priceNow}>Rs {defaultVariant.price}</span>
          {defaultVariant.compareAtPrice && (
            <span className={styles.priceWas}>Rs {defaultVariant.compareAtPrice}</span>
          )}
          <span className={styles.volumeHint}>
            {defaultVariant.volume} • {product.longevityHours}h wear
          </span>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.quickAddBtn}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addItem(product, defaultVariant, 1);
            }}
            aria-label={`Add ${product.name} to bag`}
          >
            <ShoppingBag size={14} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </article>
  );
}