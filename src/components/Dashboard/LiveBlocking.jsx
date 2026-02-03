import { useRef, useEffect } from 'react';
import { ShieldOff, Activity } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import styles from './Dashboard.module.css';

export function LiveBlocking() {
  const { recentBlocks, totalBlocked } = useSimulation();
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current && recentBlocks.length > 0) {
      scrollRef.current.scrollTop = 0;
    }
  }, [recentBlocks.length]);

  return (
    <section className={styles.liveBlocking} aria-label="Live blocking">
      <h2 className={styles.liveBlockingTitle}>
        <ShieldOff size={18} />
        Live blocking
        <span className={styles.liveBadge}>
          <Activity size={12} />
          Live
        </span>
      </h2>
      <div className={styles.liveBlockingTotal}>
        <span className={styles.liveBlockingLabel}>Total blocked (session)</span>
        <span className={styles.liveBlockingCount}>{totalBlocked}</span>
      </div>
      <div className={styles.liveBlockingScroll} ref={scrollRef}>
        {recentBlocks.length === 0 ? (
          <p className={styles.liveBlockingEmpty}>No blocks yet. Enable mitigation and run attack.</p>
        ) : (
          recentBlocks.map((b) => (
            <div key={b.id} className={styles.liveBlockEntry} data-status={b.status}>
              <span className={styles.liveBlockTime}>
                {new Date(b.timestamp).toLocaleTimeString('en-GB', { hour12: false })}
              </span>
              <span className={styles.liveBlockIp}>{b.ip}</span>
              <span className={styles.liveBlockReason}>
                {b.status === '429' ? '429 Rate limit' : 'Blocked'}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
