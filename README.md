# 🚨 RapidResponse — Disaster Coordination Platform

Real-time emergency dispatch with AI-powered speech recognition, priority queuing, and horizontally scalable architecture.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Frontend | React + Tailwind CSS v4 |
| Backend | Node.js + Express (multi-replica) |
| Real-time | Socket.IO + Redis pub/sub |
| ASR | Whisper via Python FastAPI |
| Database | MongoDB (geo-indexed) |
| Load Balancer | Nginx |
| Containers | Docker Compose |
| CI/CD | GitHub Actions |

## Quick Start

```bash
# Client
cd client && npm install && npm run dev

# Server
cd server && npm install && npm run dev

# ASR
cd asr-service && pip install -r requirements.txt
uvicorn app.main:app --reload

# Full stack (Docker)
docker compose -f infra/docker-compose.yml up --build
```
