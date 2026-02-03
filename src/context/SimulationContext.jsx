import { createContext, useContext, useReducer, useCallback } from 'react';

const initialState = {
  traffic: [],
  serverStats: {
    cpuLoad: 10,
    memory: 25,
    activeConnections: 0,
    latencyMs: 20,
    errorRate: 0,
  },
  mitigationConfigs: {
    rateLimit: false,
    rateLimitThreshold: 100,
    ipBlock: false,
    blacklistedIps: new Set(),
    firewallEnabled: true,
  },
  logs: [],
  isRunning: false,
  trafficConfig: {
    legitPerSec: 5,
    attackPerSec: 0,
  },
  history: {
    legitOverTime: [],
    attackOverTime: [],
    timestamps: [],
  },
  recentBlocks: [],
  totalBlocked: 0,
  session: null,
  sessionReport: null,
  sessionDurationSec: 30,
};

const MAX_LOGS = 100;
const MAX_HISTORY = 60;
const MAX_TRAFFIC_AGE_MS = 5000;
const MAX_RECENT_BLOCKS = 20;

function generateFakeIp() {
  return `192.168.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
}

function simulationReducer(state, action) {
  switch (action.type) {
    case 'SET_SESSION_DURATION':
      return { ...state, sessionDurationSec: action.payload };

    case 'SET_RUNNING': {
      const isRunning = action.payload;
      if (isRunning) {
        return {
          ...state,
          isRunning: true,
          session: {
            startedAt: Date.now(),
            totals: { legit: 0, attack: 0, success: 0, blocked: 0, error503: 0 },
            peakCpu: 0,
            peakLatency: 0,
          },
        };
      }
      if (state.session) {
        const endedAt = Date.now();
        const durationMs = endedAt - state.session.startedAt;
        const sessionReport = {
          startedAt: state.session.startedAt,
          endedAt,
          durationMs,
          ...state.session.totals,
          peakCpu: state.session.peakCpu,
          peakLatency: state.session.peakLatency,
          recentAlerts: state.logs.slice(0, 25),
          history: {
            timestamps: [...state.history.timestamps],
            legitOverTime: [...state.history.legitOverTime],
            attackOverTime: [...state.history.attackOverTime],
          },
        };
        return {
          ...state,
          isRunning: false,
          session: null,
          sessionReport,
        };
      }
      return { ...state, isRunning: false };
    }

    case 'SPAWN_TRAFFIC': {
      const { legit, attack } = action.payload;
      const now = Date.now();
      const newTraffic = [];
      for (let i = 0; i < legit; i++) {
        newTraffic.push({
          id: `legit-${now}-${i}-${Math.random().toString(36).slice(2)}`,
          type: 'LEGIT',
          timestamp: now,
          ip: generateFakeIp(),
          status: 'pending',
        });
      }
      for (let i = 0; i < attack; i++) {
        newTraffic.push({
          id: `attack-${now}-${i}-${Math.random().toString(36).slice(2)}`,
          type: 'ATTACK',
          timestamp: now,
          ip: generateFakeIp(),
          status: 'pending',
        });
      }
      return {
        ...state,
        traffic: [...state.traffic, ...newTraffic].slice(-2000),
      };
    }

    case 'UPDATE_SERVER_STATS':
      return { ...state, serverStats: { ...state.serverStats, ...action.payload } };

    case 'RESOLVE_REQUESTS': {
      const { resolved } = action.payload;
      const trafficIds = new Set(resolved.map((r) => r.id));
      return {
        ...state,
        traffic: state.traffic.filter((t) => !trafficIds.has(t.id)),
      };
    }

    case 'ADD_LOG':
      return {
        ...state,
        logs: [
          { ...action.payload, id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}` },
          ...state.logs,
        ].slice(0, MAX_LOGS),
      };

    case 'RECORD_BLOCKS': {
      const blocks = action.payload;
      const now = Date.now();
      const newRecent = [
        ...blocks.map((b, i) => ({
          ...b,
          id: `${now}-${i}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: now,
        })),
        ...state.recentBlocks,
      ].slice(0, MAX_RECENT_BLOCKS);
      return {
        ...state,
        recentBlocks: newRecent,
        totalBlocked: state.totalBlocked + blocks.length,
      };
    }

    case 'RECORD_SESSION_TICK': {
      if (!state.session) return state;
      const { success, blocked, error503, legitSpawned, attackSpawned, cpu, latency } =
        action.payload;
      const t = state.session.totals;
      return {
        ...state,
        session: {
          ...state.session,
          totals: {
            legit: t.legit + legitSpawned,
            attack: t.attack + attackSpawned,
            success: t.success + success,
            blocked: t.blocked + blocked,
            error503: t.error503 + error503,
          },
          peakCpu: Math.max(state.session.peakCpu, cpu ?? 0),
          peakLatency: Math.max(state.session.peakLatency, latency ?? 0),
        },
      };
    }

    case 'UPDATE_HISTORY': {
      const { legitCount, attackCount } = action.payload;
      const ts = action.payload.timestamp || Date.now();
      const newTimestamps = [...state.history.timestamps, ts].slice(-MAX_HISTORY);
      const newLegit = [...state.history.legitOverTime, legitCount].slice(-MAX_HISTORY);
      const newAttack = [...state.history.attackOverTime, attackCount].slice(-MAX_HISTORY);
      return {
        ...state,
        history: {
          timestamps: newTimestamps,
          legitOverTime: newLegit,
          attackOverTime: newAttack,
        },
      };
    }

    case 'CLEANUP_TRAFFIC': {
      const cutoff = Date.now() - MAX_TRAFFIC_AGE_MS;
      return {
        ...state,
        traffic: state.traffic.filter((t) => t.timestamp > cutoff),
      };
    }

    case 'SET_TRAFFIC_CONFIG':
      return {
        ...state,
        trafficConfig: { ...state.trafficConfig, ...action.payload },
      };

    case 'TOGGLE_MITIGATION': {
      const { key, value } = action.payload;
      if (key === 'blacklistedIps') {
        const newSet = new Set(state.mitigationConfigs.blacklistedIps);
        if (value.add) newSet.add(value.add);
        if (value.delete) newSet.delete(value.delete);
        return {
          ...state,
          mitigationConfigs: { ...state.mitigationConfigs, blacklistedIps: newSet },
        };
      }
      return {
        ...state,
        mitigationConfigs: { ...state.mitigationConfigs, [key]: value },
      };
    }

    case 'RESET':
      return {
        ...initialState,
        mitigationConfigs: {
          ...initialState.mitigationConfigs,
          blacklistedIps: new Set(),
        },
        recentBlocks: [],
        totalBlocked: 0,
        session: null,
        sessionReport: null,
        sessionDurationSec: state.sessionDurationSec ?? 30,
      };

    default:
      return state;
  }
}

const SimulationContext = createContext(null);

export function SimulationProvider({ children }) {
  const [state, dispatch] = useReducer(simulationReducer, initialState);

  const setRunning = useCallback((running) => {
    dispatch({ type: 'SET_RUNNING', payload: running });
  }, []);

  const setSessionDuration = useCallback((sec) => {
    dispatch({ type: 'SET_SESSION_DURATION', payload: sec });
  }, []);

  const spawnTraffic = useCallback((legit, attack) => {
    dispatch({ type: 'SPAWN_TRAFFIC', payload: { legit, attack } });
  }, []);

  const updateServerStats = useCallback((stats) => {
    dispatch({ type: 'UPDATE_SERVER_STATS', payload: stats });
  }, []);

  const resolveRequests = useCallback((resolved) => {
    dispatch({ type: 'RESOLVE_REQUESTS', payload: { resolved } });
  }, []);

  const addLog = useCallback((entry) => {
    dispatch({ type: 'ADD_LOG', payload: entry });
  }, []);

  const recordBlocks = useCallback((blocks) => {
    if (blocks.length > 0) dispatch({ type: 'RECORD_BLOCKS', payload: blocks });
  }, []);

  const recordSessionTick = useCallback((payload) => {
    dispatch({ type: 'RECORD_SESSION_TICK', payload });
  }, []);

  const updateHistory = useCallback((data) => {
    dispatch({ type: 'UPDATE_HISTORY', payload: data });
  }, []);

  const cleanupTraffic = useCallback(() => {
    dispatch({ type: 'CLEANUP_TRAFFIC' });
  }, []);

  const setTrafficConfig = useCallback((config) => {
    dispatch({ type: 'SET_TRAFFIC_CONFIG', payload: config });
  }, []);

  const toggleMitigation = useCallback((key, value) => {
    dispatch({ type: 'TOGGLE_MITIGATION', payload: { key, value } });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const value = {
    ...state,
    setRunning,
    setSessionDuration,
    spawnTraffic,
    updateServerStats,
    resolveRequests,
    addLog,
    recordBlocks,
    recordSessionTick,
    updateHistory,
    cleanupTraffic,
    setTrafficConfig,
    toggleMitigation,
    reset,
    dispatch,
  };

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulation must be used within SimulationProvider');
  return ctx;
}
