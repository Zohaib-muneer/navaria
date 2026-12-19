import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import styles from './layout.module.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/layout/CartDrawer';
import ScentSommelierDrawer from '@/components/ai/ScentSommelierDrawer';
import { StorefrontConfigProvider } from '@/components/layout/StorefrontConfigProvider';

const cormorant = localFont({
  src: '../../public/fonts/cormorant-garamond-latin.woff2',
  weight: '400 700',
  variable: '--font-serif',
  display: 'swap',
});

const plusJakarta = localFont({
  src: '../../public/fonts/plus-jakarta-sans-latin.woff2',
  weight: '400 700',
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Navaria Fragrances | Botanical Parfums & Pure Attar Oils',
  description:
    'Discover Navaria Fragrances: small-batch Eau de Parfums, 100% alcohol-free pure attar oils, seasonal deals, and bespoke layering rituals across Lahore, Karachi & Islamabad.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${plusJakarta.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <StorefrontConfigProvider>
          <div className={styles.appShell}>
            <Navbar />
            <main className={styles.mainContent}>{children}</main>
            <Footer />
            <CartDrawer />
            <ScentSommelierDrawer />
          </div>
        </StorefrontConfigProvider>
      </body>
    </html>
  );
}