<<<<<<< HEAD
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
=======
DDoS Attack Detection & Prevention Simulation

This project is an educational simulation that demonstrates how a server or web application can detect abnormal traffic patterns resembling a Distributed Denial of Service (DDoS) attack and apply basic mitigation strategies, without executing any real attack.

The simulator models normal vs abnormal traffic, visualizes traffic spikes, latency increase, and shows how preventive mechanisms such as rate limiting and blocking can help restore service availability.

🎯 Objectives

Simulate normal and DDoS-like traffic behavior

Detect abnormal request rates using thresholds

Demonstrate basic mitigation techniques

Visualize impact on system performance

Create cybersecurity awareness

🛠️ Tech Stack

HTML

CSS

JavaScript

Git & GitHub

Netlify (Hosting)

⚙️ How the System Works

Traffic is simulated using JavaScript logic

Request rate is monitored in real time

Abnormal spikes trigger DDoS alerts

Mitigation logic is applied

Status is visualized on the UI

🚀 Deployment (Netlify)

This project is deployed using Netlify with GitHub integration.

Steps:

Push project to GitHub

Connect repository to Netlify

Select branch: main

Build command: Not required

Publish directory: /

📜 Disclaimer

This project is created strictly for educational purposes.
It does not perform real attacks and must not be used on real systems.

📌 Future Scope

AI/ML-based DDoS detection

Real-time analytics dashboard

Cloud-based mitigation strategies



## 📄 License
This project is licensed under the **MIT License**.
>>>>>>> ddb42236e8ce6fb8cdf97b54a13c87820ac6a26c
