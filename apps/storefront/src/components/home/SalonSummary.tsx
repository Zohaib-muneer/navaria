"use client";

import { MapPin } from "lucide-react";
import { useStorefrontConfig } from "@/components/layout/StorefrontConfigProvider";
import styles from "@/app/page.module.css";

export default function SalonSummary() {
  const { locations } = useStorefrontConfig();

  return (
    <div className={styles.offerItem}>
      <span className={styles.offerIcon}>
        <MapPin size={17} />
      </span>
      <div>
        <span className={styles.offerTitle}>{locations.length} Flagship Salons</span>
        <span className={styles.offerSub}>
          {locations.map((location) => location.city).join(" • ")}
        </span>
      </div>
    </div>
  );
}
