import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { FileText, Calendar, Activity, Shield, AlertCircle, CheckCircle } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import styles from './Dashboard.module.css';

function formatTime(ts) {
  return new Date(ts).toLocaleString(undefined, {
    dateStyle: 'short',
    timeStyle: 'medium',
  });
}

function formatDuration(ms) {
  if (ms < 1000) return `${ms} ms`;
  const sec = Math.floor(ms / 1000);
  const min = Math.floor(sec / 60);
  if (min > 0) return `${min}m ${sec % 60}s`;
  return `${sec}s`;
}

export function SessionReport() {
  const { sessionReport } = useSimulation();
  if (!sessionReport) return null;

  const {
    startedAt,
    endedAt,
    durationMs,
    legit,
    attack,
    success,
    blocked,
    error503,
    peakCpu,
    peakLatency,
    recentAlerts = [],
    history,
  } = sessionReport;

  const totalEvents = legit + attack;

  const trafficChartData =
    history?.timestamps?.map((ts, i) => ({
      time: i,
      legit: history.legitOverTime?.[i] ?? 0,
      attack: history.attackOverTime?.[i] ?? 0,
      total: (history.legitOverTime?.[i] ?? 0) + (history.attackOverTime?.[i] ?? 0),
    })) ?? [];

  const outcomeData = [
    { name: 'Success (200)', value: success, color: 'var(--accent-green)' },
    { name: 'Blocked', value: blocked, color: 'var(--accent-amber)' },
    { name: 'Errors (503)', value: error503, color: 'var(--accent-red)' },
  ].filter((d) => d.value > 0);

  return (
    <section className={styles.reportCard} aria-label="Session report">
      <h2 className={styles.reportTitle}>
        <FileText size={18} />
        Session Report
      </h2>

      <div className={styles.reportDateRange}>
        <Calendar size={14} />
        <span>
          {formatTime(startedAt)} — {formatTime(endedAt)}
        </span>
      </div>
      <div className={styles.reportDuration}>
        Duration: <strong>{formatDuration(durationMs)}</strong>
      </div>

      <div className={styles.reportStats}>
        <div className={`${styles.reportStatItem} ${styles.reportStatItemFull}`}>
          <span className={styles.reportStatLabel}>All events</span>
          <span className={styles.reportStatValue}>{totalEvents.toLocaleString()}</span>
          <span className={styles.reportStatSub}>
            Legit {legit.toLocaleString()} · Attack {attack.toLocaleString()}
          </span>
        </div>
        <div className={styles.reportStatItem} data-type="success">
          <CheckCircle size={16} />
          <span className={styles.reportStatLabel}>Success (200)</span>
          <span className={styles.reportStatValue}>{success.toLocaleString()}</span>
        </div>
        <div className={styles.reportStatItem} data-type="blocked">
          <Shield size={16} />
          <span className={styles.reportStatLabel}>Blocked</span>
          <span className={styles.reportStatValue}>{blocked.toLocaleString()}</span>
        </div>
        <div className={styles.reportStatItem} data-type="error">
          <AlertCircle size={16} />
          <span className={styles.reportStatLabel}>Errors (503)</span>
          <span className={styles.reportStatValue}>{error503.toLocaleString()}</span>
        </div>
      </div>

      <div className={styles.reportPeak}>
        <Activity size={14} />
        <span>Peak CPU: <strong>{peakCpu.toFixed(1)}%</strong></span>
        <span>Peak latency: <strong>{peakLatency} ms</strong></span>
      </div>

      {trafficChartData.length > 0 && (
        <div className={styles.reportChartSection}>
          <h3 className={styles.reportChartTitle}>Traffic over time</h3>
          <div className={styles.reportChartWrapper}>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={trafficChartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                <defs>
                  <linearGradient id="reportLegitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent-green)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--accent-green)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="reportAttackGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent-red)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--accent-red)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" tick={{ fontSize: 10 }} hide />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 10 }} width={28} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-neon)',
                    borderRadius: 6,
                    fontSize: 11,
                  }}
                  formatter={(value, name) => [value, name === 'legit' ? 'Legit' : name === 'attack' ? 'Attack' : 'Total']}
                />
                <Area type="monotone" dataKey="legit" stroke="var(--accent-green)" fill="url(#reportLegitGrad)" strokeWidth={1.5} name="legit" />
                <Area type="monotone" dataKey="attack" stroke="var(--accent-red)" fill="url(#reportAttackGrad)" strokeWidth={1.5} name="attack" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {outcomeData.length > 0 && (
        <div className={styles.reportChartSection}>
          <h3 className={styles.reportChartTitle}>Outcome distribution</h3>
          <div className={styles.reportPieWrapper}>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={outcomeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                  label={({ name, value }) => `${name}: ${value}`}
                  labelLine={false}
                >
                  {outcomeData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-neon)',
                    borderRadius: 6,
                    fontSize: 11,
                  }}
                  formatter={(value) => [value, '']}
                />
                <Legend formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {recentAlerts.length > 0 && (
        <div className={styles.reportAlerts}>
          <h3 className={styles.reportAlertsTitle}>Recent alerts</h3>
          <div className={styles.reportAlertsScroll}>
            {recentAlerts.map((entry) => (
              <div
                key={entry.id}
                className={styles.reportAlertEntry}
                data-level={entry.level}
              >
                <span className={styles.reportAlertTime}>
                  {typeof entry.id === 'string' && entry.id.includes('-')
                    ? new Date(Number(entry.id.split('-')[0])).toLocaleTimeString()
                    : new Date(entry.id).toLocaleTimeString()}
                </span>
                <span className={styles.reportAlertMessage}>{entry.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
