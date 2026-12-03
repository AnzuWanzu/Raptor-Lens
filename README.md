# Raptor Lens

A personal project where I'm exploring distributed systems, backend infrastructure, and observability.

The idea is to build a monitoring platform that can collect and process data from different services and present what's happening behind the scenes through a dashboard.

I'm using this project to get more hands-on experience with backend engineering, asynchronous processing, system reliability, and working with multiple services.

## What I'm planning to build

- A backend API for handling incoming events and telemetry.
- A pipeline for processing events asynchronously.
- Storage for logs, metrics, and other application data.
- A dashboard for viewing service health and performance.
- Ways to simulate service failures and observe how the system responds.

## Tech Stack

| Component | Technology |
|---|---|
| Monorepo | Nx |
| Package Manager | pnpm |
| Frontend | React, Vite, TypeScript |
| Backend | Node.js, TypeScript |
| Testing | Vitest, Playwright |

More technologies will be added as the project develops.

## Project Structure

```text
raptor-lens/
├── apps/
│   ├── api/
│   ├── api-e2e/
│   ├── dashboard/
│   └── dashboard-e2e/
├── nx.json
├── package.json
└── pnpm-workspace.yaml
```

## Getting Started

Install dependencies:

```bash
pnpm install
```

Build the applications:

```bash
pnpm nx build api
pnpm nx build dashboard
```

Run tests:

```bash
pnpm nx test api
pnpm nx test dashboard
```

## Current Status

Still in the early stages. The monorepo and initial frontend and backend applications are set up. I'm currently working on defining the architecture before moving into the actual implementation.

More to come.