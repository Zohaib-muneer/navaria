"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { ProductCatalogItem } from "@/lib/user-repository";
import { useAuthStore } from "@/store/useAuthStore";
import styles from "./WishlistGrid.module.css";

export function WishlistGrid({
  initialItems,
}: {
  initialItems: ProductCatalogItem[];
}) {
  const [items, setItems] = useState(initialItems);
  const toggleWishlist = useAuthStore((s) => s.toggleWishlist);

  async function handleRemove(slug: string) {
    const ok = await toggleWishlist(slug);
    if (ok) {
      setItems((prev) => prev.filter((item) => item.slug !== slug));
    }
  }

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <p>Your Scent Wardrobe is currently empty.</p>
        <Link href="/shop" className={styles.shopLink}>
          Browse Fragrances
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {items.map((item) => (
        <article key={item.slug} className={styles.card}>
          <Link href={`/products/${item.slug}`} className={styles.imageWrap}>
            <Image
              src={item.image}
              alt={item.title}
              width={320}
              height={400}
              className={styles.image}
            />
          </Link>
          <div className={styles.body}>
            <Link href={`/products/${item.slug}`} className={styles.title}>
              {item.title}
            </Link>
            <p className={styles.subtitle}>{item.subtitle}</p>
            <div className={styles.price}>Rs {item.price.toFixed(2)}</div>
            <div className={styles.actions}>
              <Link href={`/products/${item.slug}`} className={styles.viewBtn}>
                View Bottle
              </Link>
              <button
                type="button"
                onClick={() => handleRemove(item.slug)}
                className={styles.removeBtn}
              >
                Remove
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}