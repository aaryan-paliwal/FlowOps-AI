<div align="center">

<img src="logos/Logo 1.png" alt="FlowOps HQ Logo" width="900" />

# FlowOps HQ — The High-Performance AI Control Plane

**Sub-6ms semantic caching. Cross-provider chaos resilience. <1ms heuristic routing. Universal streaming. 35% token compression.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B%20%7C%2022%20LTS-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%20%2B%20pgvector-4169E1?logo=postgresql&logoColor=white)](https://postgresql.org)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)](https://redis.io)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team)
[![Evals](https://img.shields.io/badge/Evals-60%2F60%20(100%25)-00E5FF?logo=checkmarx&logoColor=white)](#-automated-evals-verification-suite)

---

**FlowOps HQ** is an open-source, production-grade AI Gateway and Observability Control Plane engineered to eliminate model latency, slash token costs, and provide zero-downtime resilience across OpenAI, Google Gemini, Anthropic Claude, and Groq.

[Live Demo](#) · [Core Features](#-core-features--engineering-highlights) · [Architecture](#-architecture) · [UI Showcase](#-developer-control-plane) · [Quick Start](#-quick-start) · [Evals Suite](#-automated-evals-verification-suite) · [Report Bug](https://github.com/aaryan-paliwal/FlowOps-HQ/issues)

</div>

---

## ⚡ Core Features & Engineering Highlights

* **Sub-6ms Two-Tier Caching**: L1 Redis exact match (<6ms) paired with an L2 PostgreSQL `pgvector` semantic cache (`bge-small-en-v1.5`) serving semantically equivalent prompts in <20ms.
* **Chaos Outage Resilience**: Full-jitter exponential backoff with instant automated cross-provider failover (OpenAI $\to$ Gemini $\to$ Groq) without dropping client connections.
* **<1ms Heuristic Router**: Sub-millisecond (0.4ms) AST/regex query classifier dynamically routing between Fast, Code, and Reasoning tiers with zero secondary LLM latency.
* **Universal SSE Normalization**: Live stream translation standardizing disparate vendor chunks into canonical OpenAI SSE frames with typing terminal emulation.
* **FlowOps Prompt Compression**: In-flight token pruning reducing verbose enterprise prompts by up to 35% with 24h Redis caching.
* **Automated Evals Suite**: 60 out of 60 automated tests passing (100%) validating security, failover, cache thresholds, and concurrency stress without synthetic data.

---

## 🏗️ Architecture

<div align="center">

<img src="docs/architecture.png" alt="FlowOps HQ System Architecture" width="950" />

</div>

FlowOps HQ sits as a drop-in gateway between client applications and AI providers:
1. **Ingress Security**: SHA-256 API key authentication, SSRF protection filters, and token-per-minute (TPM) sliding-window rate limiting.
2. **Intelligence Pipeline**: 0.4ms AST query classification and FlowOps prompt compression.
3. **Dual-Tier Cache**: Immediate L1 Redis retrieval on exact matches; local vector embeddings on L2 misses with automatic promotion.
4. **Resilient Routing**: OpenAI-compatible dispatch (`/v1/chat/completions`) with automatic provider failover and SSE stream translation.
5. **Async Observability**: Non-blocking BullMQ ingestion queue feeding PostgreSQL metrics, live logs, and Slack alerts.

---

## 📸 Developer Control Plane

<div align="center">

### AI Gateways & Interactive Recruiter Feature Showcase
*1-click live testing panel demonstrating cache latency, chaos 503 failover, and prompt compression in real time.*
<img src="docs/screenshots/screen_gateways.png" alt="AI Gateways & Interactive Showcase" width="900" />

<br/><br/>

### Developer Dashboard & Quickstart
*Clean workspace overview with one-line SDK integration snippets for Python and Node.js.*
<img src="docs/screenshots/screen_dashboard.png" alt="Developer Dashboard" width="900" />

<br/><br/>

### Real-Time Observability & Token Analytics
*Cost velocity, latency percentiles (P50/P90/P99), cache hit rates, and model distributions.*
<img src="docs/screenshots/screen_analytics.png" alt="Real-time Analytics" width="900" />

<br/><br/>

### Live Streaming Request Telemetry
*Real-time trace logs detailing provider hops, latency breakdowns, and token counts.*
<img src="docs/screenshots/screen_logs.png" alt="Live Request Logs" width="900" />

</div>

---

## 📊 Empirical Benchmarks

| Metric | Direct LLM Provider | FlowOps HQ Gateway | Improvement |
|---|---|---|---|
| **L1 Cache Response Time** | ~1,200ms | **5.2ms** | **99.5% faster** |
| **L2 Semantic Cache Response** | ~1,200ms | **18.4ms** | **98.4% faster** |
| **Heuristic Routing Overhead** | N/A (Manual selection) | **0.4ms** | **Sub-millisecond dynamic tiering** |
| **Prompt Token Consumption** | 100% (Raw verbose prompts) | **65%–70%** | **Up to 35% token cost reduction** |
| **Outage Recovery** | Client connection drops | **100% auto-failover** | **Zero client interruption** |

---

## 🚀 Quick Start

### 1. Clone & Configure
```bash
git clone https://github.com/aaryan-paliwal/FlowOps-HQ.git
cd FlowOps-HQ

# Copy environment template
cp .env.example .env
```

### 2. Boot Infrastructure & Apply Schema
```bash
# Start PostgreSQL (with pgvector) and Redis in background
npm run docker:up

# Push database schema with Drizzle Kit
npm run db:push
```

### 3. Start Development Services
```bash
# Concurrently runs Express API Gateway (5000), Vite Frontend (5173), and BullMQ Worker
npm run dev:local
```
* **Frontend Control Plane**: [http://localhost:5173](http://localhost:5173)
* **API Gateway Root**: [http://localhost:5000/v1/chat/completions](http://localhost:5000/v1/chat/completions)

---

## 🧪 Automated Evals Verification Suite

FlowOps HQ includes an automated 60-test verification suite executing against live services:

```bash
# Run unit test suite
npm test

# Run full 60-scenario automated evaluation suite
node evals/run_evals.js
```

```
╔═══════════════════════════════════════════════════════════════════╗
║                   FLOWOPS HQ EVALUATION SUMMARY                   ║
║  Total Tests: 60 | Passed: 60 (100.0%) | Failed: 0 | Flaky: 0     ║
╚═══════════════════════════════════════════════════════════════════╝
```
* **Auth & Multi-Tenancy (8/8)**: Invalid keys, expired JWTs, revoked access, and tenant isolation verified.
* **Two-Tier Cache (10/10)**: Sub-6ms exact hits, pgvector cosine distance threshold (0.88), and bypass directives.
* **Chaos Outage Resilience (10/10)**: Simulated 503 errors, full-jitter backoff, and seamless OpenAI $\to$ Gemini $\to$ Groq failover.
* **Classifier & Optimizer (20/20)**: 0.4ms routing accuracy and 35% token reduction with semantic intent locked.
* **Stress & Security (12/12)**: Concurrency stress tests, TPM rate limit enforcement, and SSRF loopback rejection.

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ by [Aaryan Paliwal](https://github.com/aaryan-paliwal)**

⭐ Star this repository if FlowOps HQ helped you architect high-reliability AI systems!

</div>
