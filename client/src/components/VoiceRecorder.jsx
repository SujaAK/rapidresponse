import { ASR_URL } from '../config';
import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Loader, Sparkles } from 'lucide-react';

export default function VoiceRecorder({ onTranscription }) {
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [interimText, setInterimText] = useState('');
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const recognitionRef = useRef(null);
  const transcriptAccRef = useRef('');

  useEffect(() => {
    // Check for native browser SpeechRecognition API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let currentInterim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            transcriptAccRef.current += ' ' + event.results[i][0].transcript;
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }
        setInterimText(currentInterim);
      };

      recognition.onerror = (err) => {
        console.warn('SpeechRecognition notice:', err.error);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const startRecording = async () => {
    try {
      transcriptAccRef.current = '';
      setInterimText('');

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        await processAudio(blob);
      };

      mediaRecorder.start();

      // Start native speech recognition if supported
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          // Already active or error
        }
      }

      setRecording(true);
    } catch (err) {
      console.error('Microphone access denied:', err);
      alert('Please allow microphone access to use voice reporting.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      setRecording(false);
    }
  };

  const processAudio = async (blob) => {
    setProcessing(true);
    const nativeTranscript = (transcriptAccRef.current + ' ' + interimText).trim();

    // If native speech recognition captured words, deliver immediately!
    if (nativeTranscript) {
      onTranscription?.(nativeTranscript);
      setProcessing(false);
      setInterimText('');
      return;
    }

    // Otherwise, fall back to backend ASR service
    try {
      const formData = new FormData();
      formData.append('file', blob, 'recording.webm');
      const res = await fetch(ASR_URL + '/api/asr/transcribe', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      onTranscription?.(data.transcription || '');
    } catch (err) {
      console.error('ASR fallback failed:', err);
      onTranscription?.('[Voice audio captured — transcription service offline]');
    } finally {
      setProcessing(false);
      setInterimText('');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          type="button"
          onClick={recording ? stopRecording : startRecording}
          disabled={processing}
          className={recording ? 'btn btn-primary animate-pulse-glow' : 'btn btn-secondary'}
          style={{ padding: '10px 20px' }}
        >
          {processing ? (
            <><Loader size={18} className="animate-spin" /> Transcribing…</>
          ) : recording ? (
            <><MicOff size={18} /> Finish Speaking</>
          ) : (
            <><Mic size={18} /> Record Voice Dispatch</>
          )}
        </button>

        {recording && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Visualizer sound waves */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 18 }}>
              {[0.4, 0.9, 0.6, 1, 0.5, 0.8, 0.3].map((height, i) => (
                <div
                  key={i}
                  style={{
                    width: 3,
                    height: `${height * 100}%`,
                    background: '#ef4444',
                    borderRadius: 2,
                    animation: `pulse ${(i % 3) * 0.3 + 0.4}s infinite alternate`,
                  }}
                />
              ))}
            </div>
            <span style={{ fontSize: '0.8rem', color: '#ef4444', fontWeight: 600 }}>
              Listening…
            </span>
          </div>
        )}
      </div>

      {/* Live speech preview */}
      {recording && interimText && (
        <div style={{
          fontSize: '0.8rem',
          color: '#cbd5e1',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 8,
          padding: '6px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}>
          <Sparkles size={13} color="#6366f1" />
          <span>&ldquo;{interimText}&rdquo;</span>
        </div>
      )}
    </div>
  );
}
