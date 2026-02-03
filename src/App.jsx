import { useEffect, useRef } from 'react';
import { useSimulationEngine } from './hooks/useSimulationEngine';
import { useSimulation } from './context/SimulationContext';
import { Shield, Play, Square, RotateCcw, Timer } from 'lucide-react';
import { TrafficGraph } from './components/Dashboard/TrafficGraph';
import { ServerHealth } from './components/Dashboard/ServerHealth';
import { MitigationPanel } from './components/Dashboard/MitigationPanel';
import { AttackPanel } from './components/Dashboard/AttackPanel';
import { EventLog } from './components/Dashboard/EventLog';
import { LiveBlocking } from './components/Dashboard/LiveBlocking';
import { SessionReport } from './components/Dashboard/SessionReport';
import clsx from 'clsx';
import styles from './App.module.css';

const DURATION_OPTIONS = [
  { label: '10s', sec: 10 },
  { label: '30s', sec: 30 },
  { label: '1m', sec: 60 },
  { label: '2m', sec: 120 },
  { label: '5m', sec: 300 },
];

function App() {
  const { isRunning, setRunning, trafficConfig, setTrafficConfig } = useSimulationEngine();
  const { reset, addLog, sessionDurationSec, setSessionDuration, sessionReport } = useSimulation();
  const autoStopTimerRef = useRef(null);

  useEffect(() => {
    if (!isRunning) {
      if (autoStopTimerRef.current) {
        clearTimeout(autoStopTimerRef.current);
        autoStopTimerRef.current = null;
      }
      return;
    }
    const ms = sessionDurationSec * 1000;
    autoStopTimerRef.current = setTimeout(() => {
      setRunning(false);
      addLog?.({ level: 'info', message: `Simulation auto-stopped after ${sessionDurationSec}s. Report ready.`, type: 'system' });
      autoStopTimerRef.current = null;
    }, ms);
    return () => {
      if (autoStopTimerRef.current) clearTimeout(autoStopTimerRef.current);
    };
  }, [isRunning, sessionDurationSec, setRunning, addLog]);

  const handleStartStop = () => {
    setRunning(!isRunning);
    if (!isRunning) {
      addLog?.({ level: 'info', message: `Simulation started (auto-stop in ${sessionDurationSec}s)`, type: 'system' });
    } else {
      addLog?.({ level: 'info', message: 'Simulation paused', type: 'system' });
    }
  };

  const handleReset = () => {
    setRunning(false);
    reset?.();
  };

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerTitle}>
          <Shield className={styles.headerIcon} />
          <h1>DDoS Attack Detection & Prevention Simulator</h1>
        </div>
        <p className={styles.disclaimer}>
          SIMULATION ONLY — No real network packets are sent. All traffic is generated in-browser.
        </p>
        <div className={styles.durationControl}>
          <Timer size={18} className={styles.durationIcon} />
          <span className={styles.durationLabel}>Run for:</span>
          {DURATION_OPTIONS.map(({ label, sec }) => (
            <button
              key={sec}
              type="button"
              className={clsx(
                styles.durationBtn,
                sessionDurationSec === sec && styles.durationBtnActive
              )}
              onClick={() => setSessionDuration(sec)}
              disabled={isRunning}
            >
              {label}
            </button>
          ))}
        </div>
        <div className={styles.globalControls}>
          <button
            className={clsx(styles.ctrlBtn, isRunning ? styles.ctrlStop : styles.ctrlStart)}
            onClick={handleStartStop}
          >
            {isRunning ? <Square size={18} /> : <Play size={18} />}
            {isRunning ? 'Stop' : 'Start'} Sim
          </button>
          <button className={clsx(styles.ctrlBtn, styles.ctrlReset)} onClick={handleReset}>
            <RotateCcw size={18} />
            Reset
          </button>
        </div>
      </header>

      <div className={styles.grid}>
        <aside className={styles.leftPanel}>
          <AttackPanel
            trafficConfig={trafficConfig}
            setTrafficConfig={setTrafficConfig}
            isRunning={isRunning}
          />
        </aside>

        <main className={clsx(styles.center, sessionReport && styles.centerReport)}>
          {sessionReport ? <SessionReport /> : <TrafficGraph />}
        </main>

        <aside className={styles.rightPanel}>
          <MitigationPanel />
          <ServerHealth />
          {!sessionReport && <div className={styles.reportPlaceholder}>Run a session and stop to see the report here.</div>}
        </aside>
      </div>

      <footer className={styles.footer}>
        <LiveBlocking />
        <EventLog />
      </footer>
    </div>
  );
}

export default App;
