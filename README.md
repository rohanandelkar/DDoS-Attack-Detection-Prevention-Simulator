# DDoS Attack Detection & Prevention Simulator

Educational client-side simulation demonstrating DDoS attack mechanics and mitigation strategies. Built with React and Vite.

## ⚠️ Simulation Only

**No real network packets are sent to external servers.** All traffic is generated and processed in the browser. This is for learning only.

## Quick Start

```bash
npm install
npm run dev
```

Open the URL shown (e.g. `http://localhost:5173`).

## Verification Plan

### Baseline
1. Start the simulation (**Start Sim**).
2. Observe ~5–10 requests/sec (Legit slider ~5, Attack at 0).
3. CPU ~10%, Latency ~20 ms, all responses 200 OK.

### Attack
1. Click **UDP Flood (sim)** preset or set **Attack bots/sec** to 500+.
2. Observe traffic spike (500+ req/sec on the graph).
3. CPU approaches 100%, Latency spikes (e.g. 2000 ms+).
4. Some legit requests fail with **503 Service Unavailable** (see Event Log).

### Mitigation
1. Enable **Rate limiting** and set threshold (e.g. 100 req/IP).
2. Attack traffic is dropped (**429 Too Many Requests**).
3. CPU drops (e.g. ~40%), Latency improves.
4. Legit traffic returns to **200 OK**.

### UI / Logs
- Graphs update in real time (Legit vs Attack over time).
- Event log shows entries such as **Blocked IP 192.168.x.x** when IP blocklist is used:
  - Enable **IP blocklist**, add an IP (e.g. `192.168.1.100`), click **Block IP**.
  - If that IP appears in traffic, log will show **Blocked IP 192.168.1.100**.

## Project Structure

- `src/App.jsx` — Main layout (header, grid, footer).
- `src/context/SimulationContext.jsx` — State: traffic, serverStats, mitigationConfigs, logs.
- `src/hooks/useSimulationEngine.js` — Tick loop: spawn → process → mitigate → resolve → cleanup.
- `src/components/Dashboard/` — TrafficGraph, ServerHealth, MitigationPanel, AttackPanel, EventLog.
- `src/styles/index.css` — Dark theme, neon accents.

## Scripts

- `npm run dev` — Start dev server.
- `npm run build` — Production build.
- `npm run preview` — Preview production build.
