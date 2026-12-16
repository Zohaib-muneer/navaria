import { Droplets, Sparkles, Tag, MapPin } from 'lucide-react';
import styles from './page.module.css';
import HeroBanner from '@/components/home/HeroBanner';
import ProductRail from '@/components/home/ProductRail';
import CraftStory from '@/components/home/CraftStory';
import DiscoveryBanner from '@/components/home/DiscoveryBanner';
import { getServerBackendProducts } from '@/lib/backend-api';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const PRODUCTS = (await getServerBackendProducts()).filter((product) =>
    product.variants.some((variant) => variant.inStock),
  );
  const dealsAndSales = PRODUCTS.filter(
    (p) => p.pricingTier === 'sale' || p.pricingTier === 'deal',
  );
  const pureOils = PRODUCTS.filter((p) => p.category === 'oil');
  const signatureFragrances = PRODUCTS.filter((p) => p.category === 'fragrance');

  return (
    <div className={styles.homePage}>
      <HeroBanner />

      <section className={styles.offerStrip} aria-label="Navaria Fragrances offers">
        <div className={styles.offerStripInner}>
          <div className={styles.offerItem}>
            <span className={styles.offerIcon}>
              <Droplets size={17} />
            </span>
            <div>
              <span className={styles.offerTitle}>100% Pure Attar Oils</span>
              <span className={styles.offerSub}>Alcohol-free jojoba & sandalwood bases</span>
            </div>
          </div>

          <div className={styles.offerItem}>
            <span className={styles.offerIcon}>
              <Tag size={17} />
            </span>
            <div>
              <span className={styles.offerTitle}>Save up to 25% on Duos</span>
              <span className={styles.offerSub}>Use code NAVARIA15 for 15% off</span>
            </div>
          </div>

          <div className={styles.offerItem}>
            <span className={styles.offerIcon}>
              <Sparkles size={17} />
            </span>
            <div>
              <span className={styles.offerTitle}>Complimentary 3ml Vial</span>
              <span className={styles.offerSub}>On every order over Rs 110</span>
            </div>
          </div>

          <div className={styles.offerItem}>
            <span className={styles.offerIcon}>
              <MapPin size={17} />
            </span>
            <div>
              <span className={styles.offerTitle}>3 Flagship Salons</span>
              <span className={styles.offerSub}>Lahore • Karachi • Islamabad</span>
            </div>
          </div>
        </div>
      </section>

      <ProductRail
        id="deals"
        eyebrow="Seasonal Offers & Layering Bundles"
        title="Limited Sales & Value Deals"
        subtitle="Curated oil-and-parfum rituals and seasonal reserve markdowns crafted for enduring skin sillage."
        products={dealsAndSales}
        viewAllHref="/shop?tier=sale"
        viewAllLabel="Explore All Deals & Sales"
      />

      <ProductRail
        id="oils"
        eyebrow="Alcohol-Free Concentrates"
        title="Pure Botanical Perfume Oils"
        subtitle="Slow-macerated attars in sandalwood and moringa oils that nourish skin and project for 10–18 hours."
        products={pureOils}
        viewAllHref="/shop?category=oil"
        viewAllLabel="Shop All Perfume Oils"
        variant="sand"
      />

      <DiscoveryBanner />

      <ProductRail
        id="fragrances"
        eyebrow="Fine Botanical Sprays"
        title="Signature Extraits & Eau de Parfums"
        subtitle="High-concentration 20%–32% parfums rested in dark glass for effortless daytime brightness or velvet evening depth."
        products={signatureFragrances}
        viewAllHref="/shop?category=fragrance"
        viewAllLabel="Shop All Fragrances"
      />

      <CraftStory />
    </div>
  );
}