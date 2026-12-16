'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Star, ShoppingBag, Plus, Minus, MapPin, Droplets } from 'lucide-react';
import styles from './ProductDetails.module.css';
import { Product } from '@/lib/schemas';
import { getSavingsPercent } from '@/data/products';
import { useCartStore } from '@/store/useCartStore';
import ProductImage from './ProductImage';
import ScentPyramid from './ScentPyramid';
import LongevityMeter from './LongevityMeter';

interface ProductDetailsProps {
  product: Product;
  pairedProduct?: Product;
}

export default function ProductDetails({ product, pairedProduct }: ProductDetailsProps) {
  const availableVariants = product.variants.filter((variant) => variant.inStock);
  const [selectedVariant, setSelectedVariant] = useState(
    availableVariants[0] ?? product.variants[0],
  );
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);

  const savings = getSavingsPercent(
    selectedVariant.price,
    selectedVariant.compareAtPrice,
  );

  return (
    <div className={styles.grid}>
      <div className={styles.visualColumn}>
        <div className={styles.stageCard}>
          {product.dealTag && <span className={styles.stageBadge}>{product.dealTag}</span>}
          {/* <ProductImage image={product.image} size="lg" loading="eager" /> */}
          <ProductImage image={product.image} size="xl" loading="eager" />
          <span className={styles.stageOilTag}>
            <Droplets size={13} style={{ display: 'inline', marginRight: 5 }} />
            {product.oilBase ?? product.concentration}
          </span>
        </div>

        <LongevityMeter
          longevityHours={product.longevityHours}
          longevityScore={product.longevityScore}
          sillageScore={product.sillageScore}
          seasonality={product.seasonality}
          alcoholFree={product.alcoholFree}
        />
      </div>

      <div className={styles.infoColumn}>
        <div className={styles.kickerRow}>
          <span className={styles.concentrationPill}>{product.concentration}</span>
          <span>{product.scentFamily}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Star size={14} fill="#C5A059" color="#C5A059" />
            <strong>{product.rating.toFixed(1)}</strong> ({product.reviewCount} verified)
          </span>
        </div>

        <div>
          <h1 className={styles.title}>{product.name}</h1>
          <p className={styles.subtitle}>{product.subtitle}</p>
        </div>

        <div className={styles.priceBlock}>
          <span className={styles.priceNow}>Rs {selectedVariant.price}</span>
          {selectedVariant.compareAtPrice && (
            <span className={styles.priceWas}>Rs {selectedVariant.compareAtPrice}</span>
          )}
          {savings > 0 && <span className={styles.saveChip}>Save {savings}%</span>}
        </div>

        <div>
          <span className={styles.variantsLabel}>Select Bottle / Volume</span>
          <div className={styles.variantsGrid}>
            {availableVariants.map((variant) => {
              const active = variant.id === selectedVariant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={`${styles.variantBtn} ${active ? styles.variantBtnActive : ''}`}
                >
                  <span className={styles.variantTitle}>{variant.label}</span>
                  <span className={styles.variantPrice}>
                    Rs {variant.price}
                    {variant.compareAtPrice ? ` (was Rs ${variant.compareAtPrice})` : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.purchaseRow}>
          <div className={styles.qtyBox}>
            <button
              type="button"
              className={styles.qtyBtn}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              <Minus size={15} />
            </button>
            <span className={styles.qtyVal}>{quantity}</span>
            <button
              type="button"
              className={styles.qtyBtn}
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
            >
              <Plus size={15} />
            </button>
          </div>

          <button
            type="button"
            className={styles.addBtn}
            onClick={() => addItem(product, selectedVariant, quantity)}
          >
            <ShoppingBag size={17} />
            <span>Add to Bag — Rs {selectedVariant.price * quantity}</span>
          </button>
        </div>

        <p style={{ margin: 0, lineHeight: 1.7 }}>{product.description}</p>

        <div className={styles.storyBox}>
          <strong>Distillation &amp; Layering Ritual</strong>
          <span>{product.craftStory} </span>
          <span style={{ color: '#1B4332', fontWeight: 600 }}>{product.layeringTip}</span>
        </div>

        <ScentPyramid notes={product.notes} />

        {pairedProduct && (
          <div className={styles.pairedCard}>
            <div>
              <span>Recommended Layering Partner</span>
              <h4>{pairedProduct.name}</h4>
              <p>{pairedProduct.subtitle}</p>
            </div>
            <Link href={`/products/${pairedProduct.slug}`} className={styles.pairedLink}>
              View Pairing
            </Link>
          </div>
        )}

        <div className={styles.storeCheck}>
          <MapPin size={16} color="#1B4332" />
          <span>
            Available in-salon at Lahore (Gulberg III), Karachi (Clifton) &amp; Islamabad (F-6/3)
          </span>
        </div>
      </div>
    </div>
  );
}