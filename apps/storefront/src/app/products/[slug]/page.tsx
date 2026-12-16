import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import styles from './page.module.css';
import {
  getAvailableProducts,
} from '@/data/products';
import { getServerBackendProducts } from '@/lib/backend-api';
import ProductDetails from '@/components/product/ProductDetails';
import PerfumeCard from '@/components/product/PerfumeCard';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAvailableProducts().map((product) => ({ slug: product.slug }));
}

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const products = (await getServerBackendProducts()).filter((item) =>
    item.variants.some((variant) => variant.inStock),
  );
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

  const pairedCandidate = product.pairedSlug
    ? products.find((item) => item.slug === product.pairedSlug)
    : undefined;
  const pairedProduct = pairedCandidate;

  const related = products
    .filter((p) => p.slug !== product.slug)
    .slice(0, 3);

  const categoryLabel =
    product.category === 'oil'
      ? 'Pure Perfume Oils'
      : product.category === 'deal'
        ? 'Bundle Deals'
        : 'Fragrances';

  return (
    <div className={styles.productPage}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <ChevronRight size={14} />
        <Link href={`/shop?category=${product.category}`}>{categoryLabel}</Link>
        <ChevronRight size={14} />
        <span className={styles.currentCrumb}>{product.name}</span>
      </nav>

      <ProductDetails product={product} pairedProduct={pairedProduct} />

      <section className={styles.relatedSection}>
        <div className={styles.relatedHeader}>
          <span className={styles.relatedEyebrow}>Complete Your Wardrobe</span>
          <h2 className={styles.relatedTitle}>You May Also Adore</h2>
        </div>
        <div className={styles.relatedGrid}>
          {related.map((item) => (
            <PerfumeCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}