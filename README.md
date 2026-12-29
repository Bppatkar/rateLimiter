# Distributed API Rate Limiter

A backend **Distributed API Rate Limiter** being built from scratch in a structured **10-day sprint** using Node.js, TypeScript, Express, Redis (ioredis), Docker, Jest + Supertest, and a minimal Next.js live tester UI.

> **Status:** Day 2/10 complete — Core in-memory **Token Bucket** algorithm, automated Jest unit tests, and base Express health-check server are ready. Distributed Redis + atomic Lua script, middleware, load testing, UI, and deployment are coming up in Days 3–9.

---

## Why Token Bucket?

Rate limiting protects a server from traffic spikes and abusive clients by controlling how many requests a user can send in a given time.

| Algorithm | How It Works | Main Strength | Main Trade-off |
| :--- | :--- | :--- | :--- |
| **Fixed Window** | Resets counter on fixed clock intervals | Simple to implement | Boundary spike bug (double burst around minute reset) |
| **Sliding Window** | Tracks exact timestamps over a rolling period | Smooth and accurate | Typically uses more memory at high scale |
| **Leaky Bucket** | Processes requests at a strictly steady rate | Predictable output rate | Does not easily allow short valid bursts |
| **Token Bucket** *(Chosen)* | Refills tokens at a fixed rate up to a max cap using lazy refill | Low memory + allows short controlled bursts | Requires careful refill math and atomic updates in Redis |

---

## Tech Stack

**Implemented (Day 1–2):**
- **Node.js & TypeScript (v5)** — Typed backend setup
- **Express (v5)** — HTTP server and health route
- **Jest + `ts-jest`** — Automated unit tests with fake timers

**Planned (Day 3–9):**
- **Redis (`ioredis`) + Atomic Lua Script** — Shared state and race-condition-free updates
- **Supertest** — Integration tests (`200 OK` vs `429 Too Many Requests`)
- **Docker & Docker Compose** — Containerized setup
- **Next.js** — Minimal 1-page live tester UI

---

## Current Project Structure

```text
rateLimiter/
├── src/
│   ├── index.ts             # Express server entry point (GET /health)
│   ├── tokenBucket.ts       # Core in-memory TokenBucket class (lazy refill)
│   └── tokenBucket.test.ts  # Unit tests for burst, refill, and overflow cap
├── jest.config.js           # Jest + ts-jest configuration
├── package.json             # Scripts and dependencies
├── tsconfig.json            # TypeScript compiler configuration
└── .gitignore               # Excludes node_modules, dist, .env, logs
```

---

## Getting Started (Local)

Make sure you have **Node.js** and **npm** installed. Open a terminal inside the `rateLimiter` folder:

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```
   Verify in browser: `http://localhost:3000/health` → `{ "status": "ok" }`

3. **Run unit tests**
   ```bash
   npm test
   ```

4. **Build TypeScript to JavaScript (`dist/`)**
   ```bash
   npm run build
   ```

5. **Run the compiled production build**
   ```bash
   npm start
   ```

---

## Day 2 Test Results (Unit Tests)

Latest run via `npm test`:
- `PASS src/tokenBucket.test.ts` — **3 passed, 3 total** (`2.81 s`)
  - `allows 3 requests and blocks the 4th`
  - `refill 1 token after 1 second` *(using Jest fake timers)*
  - `caps tokens at maxTokensInBucket` *(verifies overflow protection)*

---

## 10-Day Sprint Roadmap

- [x] **Day 1:** Rate limiting fundamentals, algorithm trade-offs, and TypeScript + Express + Jest setup
- [x] **Day 2:** In-memory `TokenBucket` with lazy refill + Jest unit tests
- [ ] **Day 3:** Redis setup + naive `GET -> SET` race condition demo
- [ ] **Day 4:** Atomic Redis Lua script for Token Bucket via `ioredis`
- [ ] **Day 5:** Express middleware (per-IP / per-API-key tiers + standard `X-RateLimit-*` & `Retry-After` headers)
- [ ] **Day 6:** Fail-Open resilience when Redis goes down + Supertest checks (`200` vs `429`)
- [ ] **Day 7:** Real load testing and latency/throughput benchmarks
- [ ] **Day 8:** Minimal 1-page Next.js live tester UI
- [ ] **Day 9:** Docker setup, live deployment, and final README benchmarks
- [ ] **Day 10:** Edge-case polish, interview prep, STAR pitch, and resume bullets

---

## Load Test Benchmarks

*Pending — real load test numbers (req/sec, allowed vs blocked, p95 latency) will be measured and added on Day 7.*

---

## Author

**Bhanu Pratap Patkar** — [GitHub](https://github.com/Bppatkar)
