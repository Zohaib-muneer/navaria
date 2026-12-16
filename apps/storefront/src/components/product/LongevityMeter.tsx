import styles from './LongevityMeter.module.css';

interface LongevityMeterProps {
  longevityHours: number;
  longevityScore: number;
  sillageScore: number;
  seasonality: string[];
  alcoholFree: boolean;
}

export default function LongevityMeter({
  longevityHours,
  longevityScore,
  sillageScore,
  seasonality,
  alcoholFree,
}: LongevityMeterProps) {
  return (
    <div className={styles.box}>
      <h3 className={styles.heading}>Wear Performance &amp; Skin Aura</h3>

      <div className={styles.row}>
        <div className={styles.labelRow}>
          <span>Skin Longevity</span>
          <span className={styles.valueTag}>{longevityHours}+ Hours ({longevityScore}/10)</span>
        </div>
        <div className={styles.track}>
          <div className={styles.fill} style={{ width: `${longevityScore * 10}%` }} />
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.labelRow}>
          <span>Sillage &amp; Projection</span>
          <span className={styles.valueTag}>
            {sillageScore >= 8 ? 'Commanding Trail' : 'Intimate Aura'} ({sillageScore}/10)
          </span>
        </div>
        <div className={styles.track}>
          <div className={styles.fill} style={{ width: `${sillageScore * 10}%` }} />
        </div>
      </div>

      <div className={styles.tagsRow}>
        <span className={styles.tag}>
          {alcoholFree ? '100% Alcohol-Free Oil' : 'Botanical Spirit Carrier'}
        </span>
        {seasonality.map((season) => (
          <span key={season} className={styles.tag}>
            {season}
          </span>
        ))}
      </div>
    </div>
  );
}