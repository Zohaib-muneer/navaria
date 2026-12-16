import styles from './ScentPyramid.module.css';
import { ScentNotes } from '@/lib/schemas';

interface ScentPyramidProps {
  notes: ScentNotes;
}

export default function ScentPyramid({ notes }: ScentPyramidProps) {
  const tiers = [
    { name: 'Top Notes', timing: 'First 15–30 mins', items: notes.top },
    { name: 'Heart Notes', timing: '2–6 hours', items: notes.heart },
    { name: 'Base Notes', timing: '6–20+ hours', items: notes.base },
  ];

  return (
    <div className={styles.pyramid}>
      <h3 className={styles.title}>Olfactory Scent Pyramid</h3>
      {tiers.map((tier) => (
        <div key={tier.name} className={styles.tier}>
          <div className={styles.tierHeader}>
            <span className={styles.tierName}>{tier.name}</span>
            <span className={styles.tierTiming}>{tier.timing}</span>
          </div>
          <div className={styles.notesList}>
            {tier.items.map((note) => (
              <span key={note} className={styles.noteChip}>
                {note}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}