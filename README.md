# RapidResponse — Disaster Coordination Platform

Real-time emergency dispatch and coordination platform built with a horizontally scalable Node.js/Socket.IO architecture, Redis pub/sub, geo-indexed MongoDB, and a FastAPI speech-recognition (ASR) microservice.

## Architecture
- **Edge & UI (`client/` + `infra/nginx/`):** React 19, Vite, Tailwind CSS v4, Leaflet/React-Leaflet served through Nginx (`ip_hash` load balancer)
- **API & Real-Time (`server/`):** 3 Express 5 + Socket.IO replicas coordinated via Redis (`@socket.io/redis-adapter`, `ioredis`) and MongoDB (Mongoose)
- **ASR Microservice (`asr-service/`):** Python FastAPI service mounted behind Nginx at `/api/asr/`
- **Observability & Testing (`infra/k6/`):** k6 load-testing script (`infra/k6/load-test.js`)
- **CI/CD (`.github/workflows/ci.yml`):** GitHub Actions validating client, server, ASR import, and Docker Compose config

## Quick Start (Docker Compose)
```bash
docker compose -f infra/docker-compose.yml up --build
```
The app is served on `http://localhost` (Nginx proxies `/api/`, `/socket.io/`, `/health`, and `/api/asr/`).

## Local Development (Manual)

### 1. Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
npm run seed   # seeds sample responder account
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```

### 3. ASR Service (`asr-service/`)
```bash
cd asr-service
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```
*Note: `openai-whisper` is currently commented out in `asr-service/requirements.txt` to keep builds lightweight (~1 GB download + `ffmpeg`). Uncomment it and install `ffmpeg` to enable full Whisper transcription.*

## Environment Variables
- **`server/.env.example`:** `PORT`, `NODE_ENV`, `REDIS_URL`, `MONGO_URI`, `CORS_ORIGIN`, `JWT_SECRET`
- **`asr-service/.env.example`:** `WHISPER_MODEL`

## Load Testing
```bash
k6 run infra/k6/load-test.js
```

## License
MIT
