import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import styles from './page.module.css';
import ShopCatalog from '@/components/product/ShopCatalog';
import { getServerBackendProducts } from '@/lib/backend-api';

export const dynamic = 'force-dynamic';

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    tier?: string;
    family?: string;
    q?: string;
  }>;
}

function getSectionHeader(category?: string, tier?: string) {
  if (tier === 'sale' || tier === 'deal') {
    return {
      eyebrow: 'Seasonal Offers & Bundles',
      title: 'All Limited Sales & Layering Deals',
      subtitle:
        'Showing every active flash sale, markdown pure attar oil, and bundle deal in one complete collection.',
    };
  }
  if (category === 'oil') {
    return {
      eyebrow: '100% Alcohol-Free Concentrates',
      title: 'All Pure Botanical Perfume Oils',
      subtitle:
        'Explore our complete range of artisanal attars and nourishing skin oils in 6ml roll-ons, 12ml droppers, and reserve decanters.',
    };
  }
  if (category === 'fragrance') {
    return {
      eyebrow: 'Fine Botanical Sprays',
      title: 'All Extraits & Eau de Parfums',
      subtitle:
        'Browse every high-concentration 20%–32% Extrait and Eau de Parfum crafted for lasting sillage.',
    };
  }
  if (category === 'deal') {
    return {
      eyebrow: 'Curated Ritual Sets',
      title: 'All Gift Coffrets & Layering Duos',
      subtitle:
        'Save up to 25% with paired oil-and-spray sets and discovery wardrobes.',
    };
  }
  return {
    eyebrow: 'The Olfactory Archive',
    title: 'All Fragrances, Pure Oils & Deals',
    subtitle:
      'Filter between alcohol-free pure attar oils, high-concentration Eau de Parfums, seasonal markdowns, and layering duos.',
  };
}

async function ShopContent({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const header = getSectionHeader(params.category, params.tier);
  const catalogKey = `${params.category ?? 'all'}-${params.tier ?? 'all'}-${params.family ?? 'All'}-${params.q ?? ''}`;

  const products = (await getServerBackendProducts()).filter((product) =>
    product.variants.some((variant) => variant.inStock),
  );

  return (
    <div className={styles.shopPage}>
      <Link href="/" className={styles.backLink}>
        <ArrowLeft size={15} />
        <span>Back to Navaria Home</span>
      </Link>

      <header className={styles.headerBanner}>
        <div>
          <span className={styles.eyebrow}>{header.eyebrow}</span>
          <h1 className={styles.title}>{header.title}</h1>
          <p className={styles.subtitle}>{header.subtitle}</p>
        </div>

        <div className={styles.promoPill}>
          <strong>Code: NAVARIA15 • Save 15%</strong>
          <span>Free sample vial over Rs 110 • Free delivery over Rs 150</span>
        </div>
      </header>

      <ShopCatalog
        key={catalogKey}
        products={products}
        initialCategory={params.category}
        initialTier={params.tier}
        initialFamily={params.family}
        initialQuery={params.q}
      />
    </div>
  );
}

export default function ShopPage(props: ShopPageProps) {
  return (
    <Suspense fallback={<div className={styles.shopPage} aria-busy="true" />}>
      <ShopContent {...props} />
    </Suspense>
  );
}