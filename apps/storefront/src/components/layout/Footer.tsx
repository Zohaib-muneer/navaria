"use client";

import Link from "next/link";
import { Mail, Phone, Clock, MapPin } from "lucide-react";
import styles from "./Footer.module.css";
import CurrentYear from "./CurrentYear";
import { useStorefrontConfig } from "./StorefrontConfigProvider";

export default function Footer() {
  const config = useStorefrontConfig();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div>
          <h2 className={styles.brandTitle}>{config.brandName}</h2>
          <p className={styles.brandCopy}>
            Small-batch Eau de Parfums, 100% pure alcohol-free attar oils, and bespoke
            layering rituals steeped in botanical heritage.
          </p>
          <div className={styles.contactList}>
            <a href={`mailto:${config.supportEmail}`} className={styles.contactRow}>
              <Mail size={15} />
              <span>{config.supportEmail}</span>
            </a>
            <a href={`tel:${config.supportPhone.replaceAll(" ", "")}`} className={styles.contactRow}>
              <Phone size={15} />
              <span>WhatsApp &amp; Concierge: {config.supportPhone}</span>
            </a>
            <span className={styles.contactRow}>
              <Clock size={15} />
              <span>{config.supportHours}</span>
            </span>
          </div>
        </div>

        <div>
          <h3 className={styles.colTitle}>Collections</h3>
          <ul className={styles.linkList}>
            <li>
              <Link href="/shop">All Fragrances &amp; Oils</Link>
            </li>
            <li>
              <Link href="/shop?category=oil">Pure Perfume Oils (Attars)</Link>
            </li>
            <li>
              <Link href="/shop?category=fragrance">Extraits &amp; Eau de Parfums</Link>
            </li>
            <li>
              <Link href="/shop?tier=sale">Seasonal Markdowns</Link>
            </li>
            <li>
              <Link href="/shop?tier=deal">Layering Duo Deals</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className={styles.colTitle}>Client Privileges</h3>
          <ul className={styles.linkList}>
            <li>
              <Link href="/products/mongia-discovery-wardrobe">
                6-Piece Discovery Coffret (Rs 25 Credit)
              </Link>
            </li>
            <li>
              <Link href="/products/royal-layering-duo-deal">
                Royal Oil + Extrait Bundle (Save Rs 53)
              </Link>
            </li>
            <li>
              <Link href="/#craft">Oil + Spray Layering Guide</Link>
            </li>
            <li>
              <Link href="/#boutiques">Bespoke Flacon Engraving</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className={styles.colTitle}>Boutique Salons</h3>
          {config.locations.map((loc) => (
            <div key={loc.id} className={styles.locationCard}>
              <strong>
                <MapPin size={13} style={{ display: 'inline', marginRight: 4 }} />
                {loc.city} — {loc.name}
              </strong>
              <span className={styles.locationMeta}>{loc.address}</span>
              <span className={styles.locationMeta}>
                {loc.hours} • {loc.phone}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.bottomBar}>
        <span>
          © <CurrentYear /> {config.brandName}. All rights reserved.
        </span>
        <span className={styles.goldNote}>
          Use Code NAVARIA15 (15% Off) • Complimentary Sample Over Rs 110
        </span>
      </div>
    </footer>
  );
}