import { useState } from 'react';
import { Shield, Gauge, Ban, Plus } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import styles from './Dashboard.module.css';

export function MitigationPanel() {
  const { mitigationConfigs, toggleMitigation } = useSimulation();
  const { rateLimit, rateLimitThreshold, ipBlock, blacklistedIps } = mitigationConfigs;
  const [ipInput, setIpInput] = useState('192.168.1.100');

  const addToBlocklist = () => {
    const ip = ipInput.trim();
    if (!ip) return;
    toggleMitigation('blacklistedIps', { add: ip });
    setIpInput('');
  };

  const blocklistArray = blacklistedIps ? Array.from(blacklistedIps) : [];

  return (
    <section className={styles.card} aria-label="Mitigation controls">
      <h2 className={styles.cardTitle}>
        <Shield size={18} />
        Mitigation Control
      </h2>
      <div className={styles.mitigationList}>
        <label className={styles.toggleRow}>
          <span className={styles.toggleLabel}>
            <Gauge size={16} />
            Rate limiting
          </span>
          <input
            type="checkbox"
            checked={rateLimit}
            onChange={(e) => toggleMitigation('rateLimit', e.target.checked)}
            className={styles.checkbox}
          />
        </label>
        {rateLimit && (
          <div className={styles.sliderRow}>
            <span>Threshold (req/IP)</span>
            <input
              type="range"
              min={20}
              max={200}
              step={10}
              value={rateLimitThreshold}
              onChange={(e) =>
                toggleMitigation('rateLimitThreshold', Number(e.target.value))
              }
              className={styles.slider}
            />
            <span className={styles.sliderValue}>{rateLimitThreshold}</span>
          </div>
        )}
        <label className={styles.toggleRow}>
          <span className={styles.toggleLabel}>
            <Ban size={16} />
            IP blocklist
          </span>
          <input
            type="checkbox"
            checked={ipBlock}
            onChange={(e) => toggleMitigation('ipBlock', e.target.checked)}
            className={styles.checkbox}
          />
        </label>
        {ipBlock && (
          <div className={styles.blocklistRow}>
            <input
              type="text"
              placeholder="e.g. 192.168.1.100"
              value={ipInput}
              onChange={(e) => setIpInput(e.target.value)}
              className={styles.ipInput}
            />
            <button
              type="button"
              className={styles.addIpBtn}
              onClick={addToBlocklist}
              title="Add IP to blocklist"
            >
              <Plus size={14} />
              Block IP
            </button>
          </div>
        )}
        {blocklistArray.length > 0 && (
          <div className={styles.blocklistPreview}>
            Blocked: {blocklistArray.slice(0, 3).join(', ')}
            {blocklistArray.length > 3 && ` +${blocklistArray.length - 3}`}
          </div>
        )}
        <p className={styles.mitigationHint}>
          <strong>Applies in real time</strong> while the sim is running. Enable rate limiting to drop excess requests (429). When overloaded, some requests return 503. Block IPs to see &quot;Blocked IP x.x.x.x&quot; in the log.
        </p>
      </div>
    </section>
  );
}
