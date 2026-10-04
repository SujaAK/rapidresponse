from fastapi import APIRouter, UploadFile, File
from .transcriber import transcribe_audio

router = APIRouter()


@router.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    """Accept an audio file and return its transcription."""
    audio_bytes = await file.read()
    result = transcribe_audio(audio_bytes)
    return {"transcription": result}
