import Image from 'next/image';
import type { Product } from '@/lib/schemas';
import styles from './ProductImage.module.css';

interface ProductImageProps {
  image: Product['image'];
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'card';
  loading?: 'eager' | 'lazy';
}

const imageSizes = {
  sm: '60px',
  md: '(max-width: 640px) 128px, 160px',
  lg: '(max-width: 640px) 280px, (max-width: 768px) 90vw, 400px',
  xl: '(max-width: 640px) 340px, (max-width: 768px) 90vw, 520px',
  card: '(max-width: 640px) 90vw, 320px',
} as const;

export default function ProductImage({ image, size = 'md', loading = 'lazy' }: ProductImageProps) {
  return (
    <div className={`${styles.frame} ${styles[size]}`}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={imageSizes[size]}
        className={styles.image}
        loading={loading}
        unoptimized
      />
    </div>
  );
}
