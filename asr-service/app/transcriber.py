"""
Whisper transcription module.

To enable real transcription, install openai-whisper and uncomment the model code.
The stub below allows the service to run without GPU/large downloads during development.
"""

import os
import tempfile

# Uncomment the following for real Whisper integration:
# import whisper
# MODEL_SIZE = os.getenv("WHISPER_MODEL", "base")
# model = whisper.load_model(MODEL_SIZE)


def transcribe_audio(audio_bytes: bytes) -> str:
    """
    Transcribe raw audio bytes.

    In production, write bytes to a temp file and run Whisper:
        with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as f:
            f.write(audio_bytes)
            tmp_path = f.name
        result = model.transcribe(tmp_path)
        os.unlink(tmp_path)
        return result["text"].strip()
    """
    # Stub — return placeholder during development
    return "[Voice transcription placeholder — Whisper model not loaded]"
