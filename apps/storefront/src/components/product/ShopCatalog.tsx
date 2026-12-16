'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import styles from './ShopCatalog.module.css';
import { Product } from '@/lib/schemas';
import { getLowestPrice, getSavingsPercent } from '@/data/products';
import PerfumeCard from './PerfumeCard';

interface ShopCatalogProps {
  products: Product[];
  initialCategory?: string;
  initialTier?: string;
  initialFamily?: string;
  initialQuery?: string;
}

const CATEGORIES = [
  { value: 'all', label: 'All Items' },
  { value: 'fragrance', label: 'Fragrances (EDP / Extrait)' },
  { value: 'oil', label: 'Pure Oils & Attars' },
  { value: 'deal', label: 'Bundle Deals' },
];

const TIERS = [
  { value: 'all', label: 'All Pricing' },
  { value: 'sale', label: 'On Sale & Deals' },
  { value: 'regular', label: 'Regular Signature' },
];

const FAMILIES = [
  'All',
  'Oud & Resin',
  'Green Moss & Vetiver',
  'Botanical Citrus',
  'Spiced Amber',
  'Velvet Floral',
];

export default function ShopCatalog({
  products,
  initialCategory = 'all',
  initialTier = 'all',
  initialFamily = 'All',
  initialQuery = '',
}: ShopCatalogProps) {
  const [category, setCategory] = useState(
    ['fragrance', 'oil', 'deal'].includes(initialCategory) ? initialCategory : 'all',
  );
  const [tier, setTier] = useState(
    ['sale', 'deal', 'regular'].includes(initialTier) ? initialTier : 'all',
  );
  const [family, setFamily] = useState(initialFamily || 'All');
  const [query, setQuery] = useState(initialQuery || '');
  const [sortBy, setSortBy] = useState('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.variants.some((variant) => variant.inStock)) return false;
      if (category !== 'all' && p.category !== category) return false;

      if (tier === 'sale') {
        if (p.pricingTier !== 'sale' && p.pricingTier !== 'deal') return false;
      } else if (tier !== 'all' && p.pricingTier !== tier) {
        return false;
      }

      if (family !== 'All' && p.scentFamily !== family) return false;

      if (q) {
        const haystack = [
          p.name,
          p.subtitle,
          p.scentFamily,
          p.concentration,
          ...p.notes.top,
          ...p.notes.heart,
          ...p.notes.base,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return getLowestPrice(a) - getLowestPrice(b);
      if (sortBy === 'price-desc') return getLowestPrice(b) - getLowestPrice(a);
      if (sortBy === 'longevity') return b.longevityHours - a.longevityHours;
      if (sortBy === 'savings') {
        const sa = getSavingsPercent(a.variants[0].price, a.variants[0].compareAtPrice);
        const sb = getSavingsPercent(b.variants[0].price, b.variants[0].compareAtPrice);
        return sb - sa;
      }
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, category, tier, family, query, sortBy]);

  const resetFilters = () => {
    setCategory('all');
    setTier('all');
    setFamily('All');
    setQuery('');
    setSortBy('featured');
  };

  return (
    <div className={styles.catalog}>
      <div className={styles.controlsBar}>
        <div className={styles.topRow}>
          <div className={styles.searchWrap}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes (oud, saffron, rose, neroli, vetiver)..."
              className={styles.searchInput}
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={styles.sortSelect}
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="savings">Sort: Biggest Sale Savings</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="longevity">Longest Lasting</option>
          </select>
        </div>

        <div className={styles.filterGroups}>
          <div className={styles.filterRow}>
            <span className={styles.filterLabel}>Format</span>
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setCategory(c.value)}
                className={`${styles.chip} ${category === c.value ? styles.chipActive : ''}`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className={styles.filterRow}>
            <span className={styles.filterLabel}>Pricing</span>
            {TIERS.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTier(t.value)}
                className={`${styles.chip} ${tier === t.value ? styles.chipActive : ''}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className={styles.filterRow}>
            <span className={styles.filterLabel}>Family</span>
            {FAMILIES.map((fam) => (
              <button
                key={fam}
                type="button"
                onClick={() => setFamily(fam)}
                className={`${styles.chip} ${family === fam ? styles.chipActive : ''}`}
              >
                {fam}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.resultsMeta}>
        <span>
          Showing <strong>{filtered.length}</strong> of {products.length} botanical creations
        </span>
        {(category !== 'all' || tier !== 'all' || family !== 'All' || query) && (
          <button type="button" onClick={resetFilters} className={styles.resetBtn}>
            Reset all filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className={styles.emptyBox}>
          <h3>No Scents Matched Your Filter</h3>
          <p>Try clearing a scent family or searching a single botanical note like oud or rose.</p>
          <button type="button" onClick={resetFilters} className={styles.chipActive}>
            View Full Collection
          </button>
        </div>
      ) : (
        <div className={styles.grid} style={{ perspective: 1100 }}>
          {filtered.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 24, rotateX: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              transition={{
                duration: 0.38,
                delay: Math.min(index * 0.05, 0.35),
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -6, scale: 1.02 }}
              style={{ display: 'flex' }}
            >
              <div style={{ width: '100%', display: 'flex' }}>
                <PerfumeCard product={product} />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}