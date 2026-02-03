import { useEffect, useRef } from 'react';
import { useSimulation } from '../context/SimulationContext';

const TICK_MS = 100;
const BASE_CPU_PER_REQUEST = 0.08;
const BASE_LATENCY_PER_REQUEST = 2;
const MAX_CPU = 100;
const MAX_LATENCY_MS = 3000;
const OVERLOAD_THRESHOLD_CPU = 95;
const MIN_ATTACK_BLOCK_RATE = 0.2;

export function useSimulationEngine() {
  const {
    isRunning,
    trafficConfig,
    traffic,
    serverStats,
    mitigationConfigs,
    setRunning,
    spawnTraffic,
    updateServerStats,
    resolveRequests,
    addLog,
    recordBlocks,
    recordSessionTick,
    updateHistory,
    cleanupTraffic,
    setTrafficConfig,
  } = useSimulation();

  const lastTickRef = useRef(0);
  const trafficRef = useRef(traffic);
  const serverStatsRef = useRef(serverStats);
  const trafficConfigRef = useRef(trafficConfig);
  const mitigationConfigsRef = useRef(mitigationConfigs);

  trafficRef.current = traffic;
  serverStatsRef.current = serverStats;
  trafficConfigRef.current = trafficConfig;
  mitigationConfigsRef.current = mitigationConfigs;

  useEffect(() => {
    if (!isRunning) return;

    let rafId;
    const tick = (now) => {
      const elapsed = now - lastTickRef.current;
      if (elapsed < TICK_MS) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      lastTickRef.current = now;

      const cfg = trafficConfigRef.current;
      const legitPerTick = (cfg.legitPerSec * TICK_MS) / 1000;
      const attackPerTick = (cfg.attackPerSec * TICK_MS) / 1000;
      const legitSpawn = Math.floor(legitPerTick) + (Math.random() < legitPerTick % 1 ? 1 : 0);
      const attackSpawn = Math.floor(attackPerTick) + (Math.random() < attackPerTick % 1 ? 1 : 0);

      if (legitSpawn > 0 || attackSpawn > 0) {
        spawnTraffic(legitSpawn, attackSpawn);
      }

      const currentTraffic = [...trafficRef.current];
      const mitig = mitigationConfigsRef.current;
      const rateLimit = mitig.rateLimit;
      const threshold = mitig.rateLimitThreshold;
      const blacklistedIps = mitig.blacklistedIps;

      const ipCounts = new Map();
      currentTraffic.forEach((req) => {
        ipCounts.set(req.ip, (ipCounts.get(req.ip) || 0) + 1);
      });

      const resolved = [];
      const blocksThisTick = [];
      let successCount = 0;
      let dropCount = 0;
      let error503Count = 0;
      const blockedIpsThisTick = new Set();

      currentTraffic.forEach((req) => {
        if (blacklistedIps && blacklistedIps.has(req.ip)) {
          resolved.push({ ...req, status: 'dropped', reason: 'blocked' });
          dropCount++;
          blocksThisTick.push({ ip: req.ip, reason: 'blocked', status: 'blocked' });
          if (!blockedIpsThisTick.has(req.ip)) {
            blockedIpsThisTick.add(req.ip);
          }
          return;
        }

        if (rateLimit) {
          const count = ipCounts.get(req.ip) || 0;
          if (count > threshold && req.type === 'ATTACK') {
            resolved.push({ ...req, status: '429', reason: 'rate_limit' });
            dropCount++;
            blocksThisTick.push({ ip: req.ip, reason: 'rate_limit', status: '429' });
            return;
          }
        }

        const cpu = serverStatsRef.current.cpuLoad;
        const overloaded = cpu >= OVERLOAD_THRESHOLD_CPU;
        if (overloaded && Math.random() < 0.6) {
          resolved.push({ ...req, status: '503', reason: 'overload' });
          error503Count++;
          return;
        }

        resolved.push({ ...req, status: '200', reason: 'ok' });
        successCount++;
      });

      const totalAttack = currentTraffic.filter((r) => r.type === 'ATTACK').length;
      const attackBlockedSoFar = resolved.filter(
        (r) => r.type === 'ATTACK' && (r.status === '429' || r.status === 'dropped')
      ).length;
      const mitigationOn = rateLimit || (blacklistedIps && blacklistedIps.size > 0);
      if (mitigationOn && totalAttack > 0 && attackBlockedSoFar < totalAttack * MIN_ATTACK_BLOCK_RATE) {
        const minBlocked = Math.ceil(totalAttack * MIN_ATTACK_BLOCK_RATE);
        let toBlock = minBlocked - attackBlockedSoFar;
        for (let i = 0; i < resolved.length && toBlock > 0; i++) {
          const r = resolved[i];
          if (r.type === 'ATTACK' && r.status === '200') {
            resolved[i] = { ...r, status: '429', reason: 'rate_limit' };
            blocksThisTick.push({ ip: r.ip, reason: 'rate_limit', status: '429' });
            dropCount++;
            successCount--;
            toBlock--;
          }
        }
      }

      if (blocksThisTick.length > 0) {
        recordBlocks(blocksThisTick);
      }
      blockedIpsThisTick.forEach((ip) => {
        addLog({ level: 'warn', message: `Blocked IP ${ip}`, type: 'block' });
      });

      if (dropCount > 0) {
        addLog({
          level: 'info',
          message: `Mitigation dropped ${dropCount} requests (min 20% attack block)`,
          type: 'mitigation',
        });
      }
      if (error503Count > 0) {
        addLog({
          level: 'error',
          message: `${error503Count} requests failed (503 Service Unavailable)`,
          type: 'overload',
        });
      }

      resolveRequests(resolved);

      const totalRequests = currentTraffic.length;
      const attackCount = currentTraffic.filter((r) => r.type === 'ATTACK').length;
      const legitCount = totalRequests - attackCount;

      const cpuImpact = totalRequests * BASE_CPU_PER_REQUEST;
      const latencyImpact = totalRequests * BASE_LATENCY_PER_REQUEST;
      const newCpu = Math.min(MAX_CPU, 10 + cpuImpact - (rateLimit ? attackCount * 0.05 : 0));
      const newLatency = Math.min(
        MAX_LATENCY_MS,
        20 + latencyImpact - (rateLimit ? attackCount * 1.5 : 0)
      );
      const newConnections = Math.min(500, totalRequests);
      const newErrorRate = totalRequests > 0 ? (error503Count / totalRequests) * 100 : 0;
      const newMemory = Math.min(90, 25 + (newCpu * 0.4));

      updateServerStats({
        cpuLoad: Math.round(newCpu * 10) / 10,
        memory: Math.round(newMemory * 10) / 10,
        activeConnections: newConnections,
        latencyMs: Math.round(newLatency),
        errorRate: Math.round(newErrorRate * 10) / 10,
      });

      recordSessionTick({
        success: successCount,
        blocked: dropCount,
        error503: error503Count,
        legitSpawned: legitSpawn,
        attackSpawned: attackSpawn,
        cpu: newCpu,
        latency: newLatency,
      });

      updateHistory({
        legitCount,
        attackCount,
        timestamp: now,
      });

      cleanupTraffic();

      rafId = requestAnimationFrame(tick);
    };

    lastTickRef.current = performance.now();
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning]);

  return { isRunning, setRunning, trafficConfig, setTrafficConfig };
}
