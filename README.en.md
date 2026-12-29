# PaperRAG Frontend

[简体中文](README.md) · English

The PaperRAG web application, built with Vue 3, TypeScript, Vite, and Element Plus. Use it to sign in, manage PDF documents, and ask questions with cited answers streamed in real time.

## Related repositories

| Repository | Responsibility |
| --- | --- |
| [paper-rag-agent](https://github.com/Lchy2333/paper-rag-agent) | Agent gateway, chat orchestration, and authentication |
| [paper-rag-backend](https://github.com/Lchy2333/paper-rag-backend) | PDF ingestion and hybrid evidence retrieval |
| [paper-rag-deploy](https://github.com/Lchy2333/paper-rag-deploy) | Docker Compose orchestration and release scripts |
| [paper-rag-mcp](https://github.com/Lchy2333/paper-rag-mcp) | Model Context Protocol tools for the paper library |

## Features

| Page | Capabilities |
| --- | --- |
| `/login` | Sign-in and registration when enabled by the Agent |
| `/chat` | Multi-turn chat, thread history, pinning, renaming, deletion, and human approval |
| `/documents` | Upload multiple PDFs, track ingestion, inspect details, rechunk, and delete |

The chat view shows SSE progress, supports cancellation, and displays token usage and context utilization when available.

## Local development

Use Node.js 22.12 or later from a supported LTS release and run the Agent with its database, model provider, and retrieval backend configured.

```bash
npm ci
cp .env.example .env
npm run dev
```

On Windows PowerShell, copy the template with `Copy-Item .env.example .env`. Open `http://localhost:5173`. Set `VITE_AGENT_BASE_URL` in `.env` when the Agent runs somewhere other than `http://localhost:8001`.

The browser sends same-origin requests to `/api/*` and `/health`. The Vite proxy forwards requests to the Agent in development. The Agent authenticates requests and proxies document operations to the retrieval backend using server-side credentials.

## Build and verify

```bash
npm run build
npm run preview
```

The build runs Vue TypeScript checks and writes assets to `dist/`. Use preview to inspect the built assets, and use the Compose stack to verify production API routing and streaming.

| Path | Responsibility |
| --- | --- |
| `src/views/`, `src/layouts/` | Pages and navigation shell |
| `src/api/` | Authentication, SSE, and document API clients |
| `src/router/`, `src/composables/` | Routes, access guards, and shared UI state |
| `Dockerfile`, `nginx.conf` | Container build, SPA fallback, and Agent proxy |

## Production deployment

The Docker image serves the build through Nginx. Nginx forwards API and health requests to `agent:8001` and disables buffering on `/api/` so SSE updates arrive as they are produced. Use the Deploy repository to build and run the complete stack.
