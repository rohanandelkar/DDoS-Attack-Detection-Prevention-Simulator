import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { useSimulation } from '../../context/SimulationContext';
import styles from './Dashboard.module.css';

export function TrafficGraph() {
  const { history } = useSimulation();
  const { timestamps, legitOverTime, attackOverTime } = history;

  const data = timestamps.map((ts, i) => ({
    time: i,
    legit: legitOverTime[i] ?? 0,
    attack: attackOverTime[i] ?? 0,
    total: (legitOverTime[i] ?? 0) + (attackOverTime[i] ?? 0),
  }));

  return (
    <section className={styles.card} aria-label="Traffic over time">
      <h2 className={styles.cardTitle}>Traffic Over Time</h2>
      <div className={styles.graphWrapper}>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
            <defs>
              <linearGradient id="legitGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-green)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="var(--accent-green)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="attackGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-red)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="var(--accent-red)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis
              dataKey="time"
              stroke="var(--text-muted)"
              tick={{ fontSize: 11 }}
              tickFormatter={() => ''}
            />
            <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-neon)',
                borderRadius: 8,
              }}
              labelStyle={{ color: 'var(--text-primary)' }}
              formatter={(value, name) => [value, name === 'legit' ? 'Legit' : 'Attack']}
            />
            <Legend
              formatter={(value) => (
                <span style={{ color: 'var(--text-secondary)' }}>
                  {value === 'legit' ? 'Legit' : 'Attack'}
                </span>
              )}
            />
            <Area
              type="monotone"
              dataKey="legit"
              stroke="var(--accent-green)"
              strokeWidth={2}
              fill="url(#legitGrad)"
              name="legit"
            />
            <Area
              type="monotone"
              dataKey="attack"
              stroke="var(--accent-red)"
              strokeWidth={2}
              fill="url(#attackGrad)"
              name="attack"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
