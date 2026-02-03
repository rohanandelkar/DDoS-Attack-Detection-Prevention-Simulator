import { Cpu, HardDrive, Activity, Zap, AlertTriangle } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import styles from './Dashboard.module.css';

function Meter({ label, value, unit, icon: Icon, colorVar }) {
  const pct = Math.min(100, Math.max(0, value));
  const isCritical = pct >= 90;
  const isWarn = pct >= 70 && pct < 90;

  return (
    <div className={styles.meter}>
      <div className={styles.meterHeader}>
        <Icon size={16} className={styles.meterIcon} style={{ color: `var(${colorVar})` }} />
        <span className={styles.meterLabel}>{label}</span>
        <span className={styles.meterValue}>
          {value}
          {unit}
        </span>
      </div>
      <div className={styles.meterBarBg}>
        <div
          className={styles.meterBarFill}
          style={{
            width: `${pct}%`,
            backgroundColor: isCritical
              ? 'var(--accent-red)'
              : isWarn
                ? 'var(--accent-amber)'
                : `var(${colorVar})`,
          }}
        />
      </div>
    </div>
  );
}

export function ServerHealth() {
  const { serverStats } = useSimulation();
  const { cpuLoad, memory, activeConnections, latencyMs, errorRate } = serverStats;

  return (
    <section className={styles.card} aria-label="Server health">
      <h2 className={styles.cardTitle}>
        <Activity size={18} />
        Server Health
      </h2>
      <div className={styles.healthGrid}>
        <Meter
          label="CPU"
          value={cpuLoad}
          unit="%"
          icon={Cpu}
          colorVar="--accent-cyan"
        />
        <Meter
          label="Memory"
          value={memory}
          unit="%"
          icon={HardDrive}
          colorVar="--accent-magenta"
        />
        <div className={styles.statRow}>
          <Zap size={14} />
          <span>Connections</span>
          <strong>{activeConnections}</strong>
        </div>
        <div className={styles.statRow}>
          <Activity size={14} />
          <span>Latency</span>
          <strong>{latencyMs} ms</strong>
        </div>
        {errorRate > 0 && (
          <div className={styles.statRow} style={{ color: 'var(--accent-red)' }}>
            <AlertTriangle size={14} />
            <span>Error rate</span>
            <strong>{errorRate}%</strong>
          </div>
        )}
      </div>
    </section>
  );
}
