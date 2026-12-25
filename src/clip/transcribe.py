"""Whisper (faster-whisper, CPU, int8) with word timestamps.

usage: python transcribe.py <audio16k.wav> <out.json> <out.txt> <model> <language|auto>

Reads the 16 kHz mono WAV itself: faster-whisper's own decoder breaks with some PyAV versions.
"""
import json
import os
import sys
import time
import wave

import numpy as np
from faster_whisper import WhisperModel

audio, out_json, out_txt, model_name, lang = sys.argv[1:6]

with wave.open(audio, "rb") as wf:
    if (wf.getframerate(), wf.getnchannels(), wf.getsampwidth()) != (16000, 1, 2):
        sys.exit("expected 16 kHz mono 16-bit WAV")
    pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

t0 = time.time()
model = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=max(1, (os.cpu_count() or 4) - 2))
segments, info = model.transcribe(
    pcm,
    language=None if lang == "auto" else lang,
    word_timestamps=True,
    vad_filter=True,
    beam_size=5,
)
print(f"language: {info.language} ({info.language_probability:.2f}), {info.duration / 60:.1f} min of audio", flush=True)

segs = []
with open(out_txt, "w", encoding="utf-8") as f:
    for s in segments:
        words = [{"w": w.word, "s": round(w.start, 3), "e": round(w.end, 3)} for w in (s.words or [])]
        segs.append({"s": round(s.start, 3), "e": round(s.end, 3), "text": s.text.strip(), "words": words})
        line = f"[{s.start:8.2f} - {s.end:8.2f}] {s.text.strip()}"
        f.write(line + "\n")
        print(line, flush=True)

with open(out_json, "w", encoding="utf-8") as f:
    json.dump({"language": info.language, "duration": info.duration, "segments": segs}, f, ensure_ascii=False, indent=1)

print(f"done in {time.time() - t0:.0f}s, {len(segs)} segments", flush=True)
