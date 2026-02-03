import { Zap, Users, Bot } from 'lucide-react';
import styles from './Dashboard.module.css';

export function AttackPanel({ trafficConfig, setTrafficConfig, isRunning }) {
  const { legitPerSec, attackPerSec } = trafficConfig;

  const presets = [
    { label: 'Baseline', legit: 5, attack: 0 },
    { label: 'Light attack', legit: 5, attack: 50 },
    { label: 'UDP Flood (sim)', legit: 5, attack: 500 },
    { label: 'Heavy flood', legit: 5, attack: 1000 },
  ];

  return (
    <section className={styles.card} aria-label="Traffic control">
      <h2 className={styles.cardTitle}>
        <Zap size={18} />
        Traffic Control
      </h2>
      <div className={styles.sliderRow}>
        <span className={styles.sliderLabel}>
          <Users size={14} />
          Legit users/sec
        </span>
        <input
          type="range"
          min={0}
          max={20}
          value={legitPerSec}
          onChange={(e) =>
            setTrafficConfig({ legitPerSec: Number(e.target.value) })
          }
          className={styles.slider}
        />
        <span className={styles.sliderValue}>{legitPerSec}</span>
      </div>
      <div className={styles.sliderRow}>
        <span className={styles.sliderLabel}>
          <Bot size={14} />
          Attack bots/sec
        </span>
        <input
          type="range"
          min={0}
          max={1000}
          step={10}
          value={attackPerSec}
          onChange={(e) =>
            setTrafficConfig({ attackPerSec: Number(e.target.value) })
          }
          className={styles.slider}
        />
        <span className={styles.sliderValue}>{attackPerSec}</span>
      </div>
      <div className={styles.presets}>
        <span className={styles.presetsLabel}>Presets</span>
        {presets.map(({ label, legit, attack }) => (
          <button
            key={label}
            type="button"
            className={styles.presetBtn}
            onClick={() =>
              setTrafficConfig({ legitPerSec: legit, attackPerSec: attack })
            }
            title={`${legit} legit/sec, ${attack} attack/sec`}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
