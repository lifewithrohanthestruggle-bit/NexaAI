# RONIX AI OS v1.0

An Expo / React Native dashboard with a small FastAPI backend. The mobile client preserves the Home, Creative, Business, and Agents tabs; the backend provides real health checks, PostgreSQL-backed dashboard metrics, and an optional local Ollama chat endpoint.

## Requirements

- Node.js LTS and npm
- Python 3.11+ and [uv](https://docs.astral.sh/uv/)
- PostgreSQL 16+ (or Docker Compose for local development)
- [Ollama](https://ollama.com/) is optional

## Run the mobile app

```sh
npm install
cp .env.example .env
npm run web                 # browser preview
npm start                   # Expo Go / native development
```

The default backend URL is `http://127.0.0.1:8000`, which works for a browser on the same computer and most iOS simulators. For an Android emulator set `EXPO_PUBLIC_API_URL=http://10.0.2.2:8000`. For a physical phone, set it to the development computer's LAN IP (for example, `http://192.168.1.20:8000`) and keep the phone and computer on a trusted network. Restart Expo after changing `.env`. Local HTTP is for development; use HTTPS and an authenticated deployment before production.

## Run the API and database

```sh
cp .env.example .env      # set a private local POSTGRES_PASSWORD
docker compose up -d postgres
npm run api
```

The API listens on `http://localhost:8000`; interactive API documentation is at `/docs`. PostgreSQL tables are created for the starter data models on API startup when the configured database is reachable. Without `DATABASE_URL`, PostgreSQL reports `not_configured` and dashboard metrics remain unavailable (`null`), not fabricated. The starter models are in `backend/app/models.py`; metrics are read from those tables. The API does not seed demo business records.

The API listens on the development machine's network interface so a phone can reach it. Keep it on a trusted local network; this starter does not include user authentication or production deployment security.

### Optional local language model

Install and start Ollama on the same computer as the API, then:

```sh
ollama pull llama3.2
```

The API checks Ollama's `/api/tags` endpoint and lists the installed models. `POST /api/v1/chat` uses the configured `OLLAMA_MODEL` and returns 503 when Ollama or that model is unavailable. On a phone, Ollama remains accessible through the backend; the app should not connect directly to the computer's local model port.

## Status and live data

- `GET /health` checks whether the API responds.
- `GET /api/v1/status` checks the API, PostgreSQL (`SELECT 1`), and Ollama (`/api/tags`). A service is shown connected only after its request succeeds.
- The dashboard refreshes status every 15 seconds. It displays business metrics only when PostgreSQL connects and the metric query succeeds. An empty connected database returns real zero counts; satisfaction stays unavailable until records contain ratings.
- RAG/memory and MCP are shown as not configured: this starter does not connect them yet.

## Checks

```sh
npm run export:web
npm run test:api
```

`docker-compose.yml` and the app's local-network HTTP settings are development scaffolding. Use HTTPS, an authentication layer, protected secrets, database migrations, and an appropriately secured network before production deployment.
