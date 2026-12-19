"use client";

import { MapPin, Phone, Clock, Droplets } from 'lucide-react';
import styles from './CraftStory.module.css';
import { useStorefrontConfig } from '@/components/layout/StorefrontConfigProvider';

export default function CraftStory() {
  const config = useStorefrontConfig();

  return (
    <section id="craft" className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.craftGrid}>
          <div>
            <span className={styles.eyebrow}>The Art of Oil &amp; Extrait Layering</span>
            <h2 className={styles.title}>Why Pure Attar Oils Multiply Parfum Longevity</h2>
            <p className={styles.lead}>
              Alcohol sprays create radiant projection, while 100% pure botanical oils bond
              directly with your skin&apos;s natural lipids. Layering both yields an evolving,
              20-hour signature trail unique to your skin chemistry.
            </p>
          </div>

          <div className={styles.stepsGrid}>
            <div className={styles.stepCard}>
              <div className={styles.stepNum}>01</div>
              <h3>Anchor with Oil</h3>
              <p>
                Apply 2 drops of pure sandalwood or moringa-based attar to warm pulse points
                (wrists, neck).
              </p>
            </div>
            <div className={styles.stepCard}>
              <div className={styles.stepNum}>02</div>
              <h3>Let Skin Warm</h3>
              <p>
                Allow 60 seconds for the lipid carrier to absorb without rubbing, preserving
                delicate top notes.
              </p>
            </div>
            <div className={styles.stepCard}>
              <div className={styles.stepNum}>03</div>
              <h3>Mist Extrait</h3>
              <p>
                Layer 2–3 sprays of Eau de Parfum over collarbones for luminous halo
                projection.
              </p>
            </div>
          </div>
        </div>

        <div id="boutiques" className={styles.boutiquesHeader}>
          <div>
            <span className={styles.eyebrow}>Visit Our Physical Salons</span>
            <h2 className={styles.title}>Boutique Locations &amp; Direct Contact</h2>
          </div>

          <div className={styles.contactPill}>
            <strong>Direct Concierge &amp; Custom Orders</strong>
            <span>
              <Droplets size={13} style={{ display: 'inline', marginRight: 5 }} />
              {config.supportEmail} • WhatsApp: {config.supportPhone}
            </span>
          </div>
        </div>

        <div className={styles.storeGrid}>
          {config.locations.map((store) => (
            <article key={store.id} className={styles.storeCard}>
              <div className={styles.cityBadge}>
                <span>{store.city}</span>
                {store.isFlagship && <span className={styles.flagshipTag}>Flagship Atelier</span>}
              </div>

              <h3>{store.name}</h3>

              <div className={styles.storeDetail}>
                <MapPin size={16} color="#1B4332" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{store.address}</span>
              </div>

              <div className={styles.storeDetail}>
                <Clock size={16} color="#1B4332" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{store.hours}</span>
              </div>

              <div className={styles.storeDetail}>
                <Phone size={16} color="#1B4332" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{store.phone}</span>
              </div>

              <div className={styles.servicesList}>
                {store.services.map((srv) => (
                  <span key={srv} className={styles.serviceTag}>
                    {srv}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}