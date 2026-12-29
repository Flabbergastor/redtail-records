# Redtail Records — Financial Detective Game

> *"Outsmarting cyber scams, one clue at a time."* — Finnick the Fennec Fox

An interactive educational web application teaching middle school, high school, and college students financial literacy and cyber-scam defense through 18 progressive forensic detective cases.

## Key Features
- **Minor-Safe & Zero-PII Gate**: Upfront educational & 100% fictional-data disclaimers plus an explicit 13+ / parent-permission confirmation checkbox. Zero email, phone number, or physical address inputs.
- **18 Complete Playable Cases (`/cases`)**: Progressive Tiers 1–3 covering Business & Accounting Fraud (ACFE), Personal Financial Fraud, and Investment Fraud, bridged with Phishing, Smishing, Vishing, Fake Jobs, Account Takeovers, AI Deepfakes, and Business Email Compromise (BEC), with auto-saved mid-case progress bars.
- **4 Interactive Forensic Mechanics**:
  1. Clickable red-flag evidence spotting across 12 document types
  2. Side-by-side document cross-referencing
  3. Drag-and-drop & keyboard-accessible chronological timeline reconstruction
  4. Fictional IP / login trail anomaly analysis
- **Learning Hub (`/learn`)**: Vocabulary & glossary explorer, interactive Accounting & Profit Equations Lab (`Assets = Liabilities + Equity` and `Profit = Total Revenue - Total Costs / Expenses`), 10 Internal Controls, and Cyber Defense Field Guide.
- **Metrics (`/metrics`), Survey & Certification (`/certification`)**: Local engagement tracking, optional one-time post-case survey, and a 15-question certification exam (80% pass threshold, free for the first 250 founder investigators).

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts
- `npm run dev` — Start local Next.js dev server
- `npm run build` — Build production bundle
- `npm run typecheck` — Run Next.js typegen + TypeScript check
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest unit & component suite
- `npm run test:e2e` — Run Playwright end-to-end suite

## Optional Environment Variables (`.env.example`)
The entire app works 100% locally out of the box when all keys are unset or placeholders. Copy `.env.example` to `.env.local` and supply real keys whenever you are ready to connect external services:

| Variable | Purpose | Fallback When Unset/Placeholder |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL`, `DATABASE_URL`, `BACKEND_API_KEY` | Cross-device persistence & API | Browser `localStorage` + local Next.js Route Handlers |
| `NEXT_PUBLIC_ANALYTICS_ENABLED`, `NEXT_PUBLIC_ANALYTICS_ENDPOINT`, `ANALYTICS_WRITE_KEY` | Shared metrics & survey telemetry | Local `localStorage` telemetry |
| `NEXT_PUBLIC_CERT_FREE_LIMIT`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Live checkout after first 250 free certificates | Simulated placeholder checkout |
| `AI_TUTOR_PROVIDER`, `AI_TUTOR_API_KEY` | Optional AI detective hints | Authored Finnick hint responses |
