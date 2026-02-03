import { useEffect, useRef } from 'react';
import { ScrollText, AlertCircle, Info, AlertTriangle, Activity } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import clsx from 'clsx';
import styles from './Dashboard.module.css';

function LogIcon({ level }) {
  switch (level) {
    case 'error':
      return <AlertCircle size={14} className={styles.logIconError} />;
    case 'warn':
      return <AlertTriangle size={14} className={styles.logIconWarn} />;
    default:
      return <Info size={14} className={styles.logIconInfo} />;
  }
}

export function EventLog() {
  const { logs } = useSimulation();
  const logScrollRef = useRef(null);
  const newestIds = new Set(logs.slice(0, 5).map((e) => e.id));

  useEffect(() => {
    if (logScrollRef.current && logs.length > 0) {
      logScrollRef.current.scrollTop = 0;
    }
  }, [logs.length, logs[0]?.id]);

  return (
    <section className={styles.eventLog} aria-label="Event log">
      <h2 className={styles.eventLogTitle}>
        <ScrollText size={18} />
        Event Log
        {logs.length > 0 && (
          <span className={styles.eventLogLiveBadge}>
            <Activity size={12} />
            Live
          </span>
        )}
      </h2>
      <div className={styles.logScroll} ref={logScrollRef}>
        {logs.length === 0 ? (
          <p className={styles.logEmpty}>No events yet. Start the simulation.</p>
        ) : (
          logs.map((entry) => (
            <div
              key={entry.id}
              className={clsx(
                styles.logEntry,
                newestIds.has(entry.id) && styles.logEntryNew
              )}
              data-level={entry.level}
            >
              <LogIcon level={entry.level} />
              <span className={styles.logTime}>
                {typeof entry.id === 'string' && entry.id.includes('-')
                  ? new Date(Number(entry.id.split('-')[0])).toLocaleTimeString()
                  : new Date(entry.id).toLocaleTimeString()}
              </span>
              <span className={styles.logMessage}>{entry.message}</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
