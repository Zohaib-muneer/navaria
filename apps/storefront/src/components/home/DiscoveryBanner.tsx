'use client';

import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import styles from './DiscoveryBanner.module.css';
import { getAvailableVariants, getProductBySlug, isProductAvailable } from '@/data/products';
import { useCartStore } from '@/store/useCartStore';
import ProductImage from '@/components/product/ProductImage';

export default function DiscoveryBanner() {
  const addItem = useCartStore((s) => s.addItem);
  const coffret = getProductBySlug('mongia-discovery-wardrobe');

  if (!coffret || !isProductAvailable(coffret)) return null;
  const variant = getAvailableVariants(coffret)[0];

  return (
    <section className={styles.wrapper}>
      <div className={styles.banner}>
        <div>
          <span className={styles.badge}>Most Popular Deal • Includes Rs 25 Voucher</span>
          <h2 className={styles.title}>Experience 3 Oils &amp; 3 Extraits at Home</h2>
          <p className={styles.copy}>
            Unsure whether you prefer alcohol-free attar oils or airy botanical sprays?
            Our 6-piece Atelier Discovery Coffret lets you test nine layering combinations—and
            includes a Rs 25 credit toward your next full flacon.
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              onClick={() => addItem(coffret, variant, 1)}
              className={styles.addBtn}
            >
              <ShoppingBag size={16} />
              <span>Add Coffret — Rs {variant.price}</span>
            </button>
            <Link href={`/products/${coffret.slug}`} className={styles.detailsBtn}>
              Inspect All 6 Vials
            </Link>
          </div>
        </div>

        <div className={styles.rightCard}>
          <ProductImage image={coffret.image} size="md" />
          <div className={styles.rightMeta}>
            <h3>{coffret.name}</h3>
            <p>{coffret.subtitle}</p>
            <div className={styles.priceLine}>
              <span className={styles.priceNow}>Rs {variant.price}</span>
              {variant.compareAtPrice && (
                <span className={styles.priceWas}>Rs {variant.compareAtPrice}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}