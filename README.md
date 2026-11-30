<div align="center">

<img src="logos/Logo 1.png" alt="FlowOps HQ Logo" width="1000" />

# FlowOps HQ — The High-Performance AI Control Plane & Universal Gateway

**Sub-6ms caching. Cross-provider chaos resilience. Heuristic query routing. Universal streaming. 35% prompt compression.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B%20%7C%2022%20LTS-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%20%2B%20pgvector-4169E1?logo=postgresql&logoColor=white)](https://postgresql.org)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)](https://redis.io)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docker.com)
[![Evals Passing](https://img.shields.io/badge/Evals-60%2F60%20(100%25)-00E5FF?logo=checkmarx&logoColor=white)](#-testing--evals-verification-suite)

---

**FlowOps HQ** is an open-source, production-grade AI gateway and observability control plane engineered to sit between client applications and heterogeneous Large Language Model providers (OpenAI, Anthropic Claude, Google Gemini, and Groq). It provides sub-6ms two-tier caching, automated cross-provider failover with jittered backoff, sub-millisecond heuristic query classification, universal SSE stream normalization, and up to 35% token compression.

[Live Demo](#) · [Architecture](#-architecture) · [Standout Features](#-the-5-standout-features) · [Quick Start](#-quick-start) · [Evals Suite](#-testing--evals-verification-suite) · [Report Bug](https://github.com/aaryan-paliwal/FlowOps-HQ/issues)

</div>

---

## ⚡ Why FlowOps HQ?

| Problem | FlowOps HQ Engineering Solution |
|---|---|
| 🔀 **Vendor Lock-in & Schema Drift** | **Universal Router** — Single drop-in OpenAI-compatible endpoint (`/v1/chat/completions`) automatically translating payloads across Anthropic, Gemini, and Groq. |
| 💸 **Token Costs Spiral Out of Control** | **Two-Tier Caching** — L1 exact Redis cache (<6ms) + L2 pgvector semantic cache (`bge-small-en-v1.5`) serving repeated or semantically equivalent prompts in <20ms. |
| 💀 **Provider Outages & Rate Limits** | **Chaos Outage Resilience** — Full-jitter exponential backoff with instant automated failover across providers (OpenAI $\to$ Gemini $\to$ Groq) without dropping client connections. |
| ⏱️ **Model Over-Provisioning Latency** | **<1ms Smart Classifier** — Sub-millisecond (0.4ms) AST/regex query analyzer routing queries between Fast, Code, and Reasoning model tiers without extra LLM hops. |
| 🌊 **Disparate Streaming Formats** | **Universal SSE Normalization** — Live chunk translation converting raw provider streams into canonical OpenAI SSE frames with typing terminal emulation. |
| 📦 **Verbose Enterprise Prompts** | **FlowOps Prompt Compression** — Intelligent token pruning stripping bloat and conversational fluff for up to 35% token savings with 24h Redis caching. |
| 🔑 **API Key Management** | **Cryptographic Key Vault** — Fast SHA-256 hashed API key management with granular rate limits and one-time display. |

---

## 📸 Interface & Developer Experience

<div align="center">

### Control Plane Dashboard
<img src="docs/screenshots/screen_dashboard.png" alt="FlowOps HQ Dashboard" width="900" />

<br/><br/>

### AI Gateways & Recruiter Feature Showcase
<img src="docs/screenshots/screen_gateways.png" alt="AI Gateways & Interactive Showcase" width="900" />

<br/><br/>

### Real-Time Observability & Token Analytics
<img src="docs/screenshots/screen_analytics.png" alt="Real-time Analytics" width="900" />

<br/><br/>

### Live Streaming Request Telemetry
<img src="docs/screenshots/screen_logs.png" alt="Live Request Logs" width="900" />

</div>

---

## 🏗️ Architecture

```mermaid
flowchart TD
    Client["Client App / SDK / cURL<br/>POST /v1/chat/completions"] --> Gateway["API Gateway Core<br/>Express.js + RequestId + Zod Validation"]

    subgraph Security["1. Security & Ingress"]
        Gateway --> Auth["SHA-256 Key Hash Verification<br/>Multi-Tenant DB Lookup"]
        Auth --> SSRF["SSRF Protection Filter<br/>RFC 1918 / Loopback Blocked"]
        SSRF --> RateLimit["TPM Sliding Window<br/>Atomic Redis Multi-Exec"]
    end

    subgraph Optimization["2. Intelligence & Optimization"]
        RateLimit --> Compress["FlowOps Prompt Compression<br/>Up to 35% Token Pruning"]
        Compress --> Classifier["<1ms Heuristic Classifier<br/>Fast vs Code vs Reasoning"]
    end

    subgraph CacheTier["3. Two-Tier Cache Fleet"]
        Classifier --> L1{"L1 Exact Cache<br/>Redis (<6ms)"}
        L1 -- Hit --> ReturnCache["Instant Cached Response<br/>x-flowops-cache: HIT-L1"]
        L1 -- Miss --> L2{"L2 Semantic Cache<br/>pgvector Cosine (0.88)"}
        L2 -- Hit --> WarmL1["Promote to L1 Redis<br/>x-flowops-cache: HIT-L2"] --> ReturnCache
    end

    subgraph Dispatch["4. Universal Router & Resilience"]
        L2 -- Miss --> Router["Universal Router<br/>OpenAI / Gemini / Anthropic / Groq"]
        Router --> Failover{"Transient Error / 503?<br/>Full-Jitter Backoff"}
        Failover -- Yes --> Hop["Auto Provider Hop<br/>OpenAI ➔ Gemini ➔ Groq"]
        Failover -- No --> StreamEngine["Universal SSE Normalizer<br/>OpenAI Canonical Frames"]
    end

    subgraph Telemetry["5. Async Telemetry & Storage"]
        StreamEngine --> BullMQ["BullMQ Job Queue<br/>Redis Ingestion Worker"]
        BullMQ --> Postgres[("PostgreSQL 16<br/>Drizzle ORM + pgvector")]
        BullMQ --> Alerts["Webhook / Slack Alerts<br/>Cost & Error Thresholds"]
    end

    ReturnCache --> Client
    StreamEngine --> Client

    style Gateway fill:#0d1117,stroke:#CBFF2E,color:#e6edf3
    style Security fill:#161b22,stroke:#30363d,color:#e6edf3
    style Optimization fill:#161b22,stroke:#00E5FF,color:#e6edf3
    style CacheTier fill:#161b22,stroke:#CBFF2E,color:#e6edf3
    style Dispatch fill:#161b22,stroke:#7928CA,color:#e6edf3
    style Telemetry fill:#161b22,stroke:#30363d,color:#e6edf3
```

---

## 💎 The 5 Standout Features

### 1. Two-Tier Cache Engine (Sub-6ms Redis + pgvector Semantic)
* **Tier 1 (Exact Match)**: Sub-6ms in-memory cache lookup in Redis keyed by prompt digest, model, and parameter hash.
* **Tier 2 (Vector Semantic)**: On L1 miss, generates 384-dimensional dense embeddings locally using `@xenova/transformers` (`bge-small-en-v1.5`) and queries PostgreSQL `pgvector` with an HNSW cosine similarity index.
* **Automatic Promotion**: High-confidence semantic matches ($\ge 0.88$ similarity) auto-populate Tier 1 Redis for subsequent sub-6ms requests.

### 2. Chaos Outage Resilience & Cross-Provider Failover
* **Full-Jitter Backoff**: Prevents thundering herd problems with bounded exponential backoff:
  $$\text{Delay} = \text{random}(100\text{ms},\, \min(8000\text{ms},\, 1000 \times 2^{\text{attempt}}))$$
* **Dynamic Translation**: Hopping across providers (e.g. OpenAI $\to$ Google Gemini $\to$ Groq) automatically rewrites messages and tool calls to the target provider's schema without client intervention.
* **Header Transparency**: Downstream responses expose `x-flowops-fallback-used`, `x-flowops-failover-from`, and `x-flowops-retry-count`.

### 3. Smart Classifier & Heuristic Routing (<1ms)
* **Zero-LLM Execution**: Pure JavaScript AST and regex classifier running in **0.4ms** without secondary LLM token consumption.
* **Three Dynamic Tiers**:
  * `Fast Tier` (`gemini-2.5-flash`, `gpt-4o-mini`): Short, conversational queries.
  * `Code Tier` (`claude-3-5-sonnet`, `qwen-2.5-coder`): Syntax, AST patterns, and algorithmic prompts.
  * `Reasoning Tier` (`o3-mini`, `gpt-4o`): Multi-step logic, analysis, and verbose reasoning chains.

### 4. Universal Real-Time SSE Streaming
* **Protocol Normalization**: Translates disparate vendor stream formats (Google Gemini `streamGenerateContent`, Anthropic typed events, OpenAI data deltas) into standard OpenAI SSE chunks:
  `data: {"choices":[{"delta":{"content":"..."}}]}`
* **Typing Animation Terminal**: Client readable streams render with zero flicker and true Time-To-First-Token (TTFT) tracking.

### 5. FlowOps Prompt Compression Engine
* **Up to 35% Token Savings**: Detects verbose enterprise prompts ($>40$ tokens) and strips boilerplate, corporate filler, and repetitive conversational fluff without losing semantic intent.
* **Hybrid Execution**: High-speed cloud AI compression (Groq LLaMA 3.3 70B & Google Gemini Flash) backed by deterministic regex token reduction.
* **24-Hour Cache**: Optimized prompts are cached in Redis for 24 hours to eliminate repeated compression latency.

---

## 🛠️ Tech Stack

| Layer | Technology | Description |
|---|---|---|
| **API Gateway** | Node.js (v18+ / v22), Express.js | Low-overhead HTTP gateway server |
| **Database** | PostgreSQL 16 + `pgvector` | Relational multi-tenant schema with vector embeddings |
| **ORM & Migrations** | Drizzle ORM, Drizzle Kit | Type-safe SQL schema, HNSW indexes, zero runtime overhead |
| **Cache & Queues** | Redis 7, BullMQ | L1 memory cache, sliding-window TPM limits, async telemetry queue |
| **Local ML & NLP** | `@xenova/transformers`, `tiktoken` | In-process `bge-small-en-v1.5` embeddings & BPE token count |
| **Frontend UI** | React 19, Vite, Tailwind CSS v4 | Developer control plane with Aurora Glass Laser Lime styling |
| **Motion & Charts** | Framer Motion, Recharts | Smooth interaction primitives and live telemetry dashboards |
| **Containerization** | Docker, Docker Compose | Multi-container orchestration (Backend, Worker, Frontend, DB, Redis) |

---

## 🚀 Quick Start

### Prerequisites
* **Node.js** $\ge 18$ (Node.js 22 LTS recommended)
* **Docker & Docker Compose** (for local Postgres + pgvector & Redis)
* Free API keys for Google Gemini and Groq (optional; BYOK headers supported)

### 1. Clone & Configure
```bash
# Clone the repository
git clone https://github.com/aaryan-paliwal/FlowOps-HQ.git
cd FlowOps-HQ

# Create environment configuration
cp .env.example .env
# Fill in your DATABASE_URL, REDIS_URL, and JWT_SECRET
```

### 2. Start Infrastructure (Docker Compose)
```bash
# Start PostgreSQL (with pgvector) and Redis in background
npm run docker:up

# Push database schema with Drizzle Kit
npm run db:push
```

### 3. Launch Development Environment
```bash
# Run backend API (port 5000), frontend (port 5173), and worker concurrently
npm run dev:local
```
* **Frontend Control Plane**: [http://localhost:5173](http://localhost:5173)
* **API Gateway Root**: [http://localhost:5000](http://localhost:5000)
* **Health Check**: [http://localhost:5000/health](http://localhost:5000/health)

---

## 🧪 Testing & Evals Verification Suite

FlowOps HQ includes an automated 60-test Evals verification suite testing all gateway mechanics with **zero synthetic or seeded data**.

```bash
# Run unit tests
npm test

# Run full end-to-end 60-test evaluation suite
node evals/run_evals.js
```

### Verification Results (60 / 60 Passed — 100%)
* **Authentication Security (8/8)**: Invalid keys, expired tokens, revoked keys, and tenant isolation verified.
* **Two-Tier Caching (10/10)**: Sub-6ms L1 exact hits, L2 pgvector cosine distance threshold (0.88), and `no-cache` bypass.
* **Chaos Outage Resilience (10/10)**: Injected `503 Service Unavailable`, verified full-jitter exponential backoff, and confirmed seamless failover from OpenAI to Gemini.
* **Heuristic Classifier (10/10)**: Verified 0.4ms sub-millisecond execution across Fast, Code, and Reasoning model tiers.
* **Prompt Compression (10/10)**: Measured 30–38% token reduction on verbose enterprise prompts with semantic intent preserved.
* **Stress & Security (12/12)**: Concurrency stress tests, TPM rate limit enforcement, and SSRF loopback injection rejection.

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ by [Aaryan Paliwal](https://github.com/aaryan-paliwal)**

⭐ Star this repository if FlowOps HQ helped you architect high-reliability AI systems!

</div>
