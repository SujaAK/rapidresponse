from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routes import router

app = FastAPI(
    title="RapidResponse ASR Service",
    description="Speech-to-text microservice powered by OpenAI Whisper",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    # The browser no longer calls this service directly — requests are
    # proxied through Nginx (prod) or Vite's dev server (local), both of
    # which forward from the same origin as the main app. This stays
    # permissive for direct/local testing but drops credentials, since
    # allow_origins=["*"] + allow_credentials=True is invalid anyway (browsers
    # reject that combination for credentialed requests).
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api/asr")


@app.get("/health")
async def health():
    return {"status": "ok", "service": "asr"}
