---
type: study
title: "BackUp: Posture to Die For"
date: "2026-12-04"
author: "Ariel Anders"
category: "On-Device AI & Wellness"
tags: ["MediaPipe", "On-Device AI", "WebAssembly", "Kiroween", "JavaScript"]
summary: "Webcam-only browser posture coach built by Ariel Anders for Kiroween 2026 (Frankenstein category, submitted Dec 4, 2026). All pose tracking and reminders run locally in the browser tab."
readTime: 4
status: "published"
image: "/assets/research/backup-app.png"
videoUrl: "https://youtu.be/wo64y94Xm9k"
videoUploadDate: "2026-12-04"
---

**BackUp: Posture to Die For** is a webcam-only browser posture coach built by **Ariel Anders** for the **Kiroween 2026** hackathon (submitted **December 4, 2026**, **Frankenstein** category). Leave a browser tab open with the webcam running; BackUp watches posture in real time, plays a chime when you slouch, and speaks what to fix if slouching continues. Every frame and pose landmark stays on the local device — no video leaves the browser tab.

## Demo Video

[Watch the BackUp Kiroween 2026 demo video on YouTube](https://youtu.be/wo64y94Xm9k)

## What It Notices

BackUp runs **MediaPipe Pose Landmarker** in WebAssembly inside the tab and evaluates four posture habits using a sideless cue format so mirrored webcam feeds never flip directions:

| Habit | Cue |
|---|---|
| Head forward | "Tuck your chin and bring your ears back over your shoulders." |
| Head tilted | "Straighten your neck so your ears are level." |
| Shoulder dropped | "Level your shoulders." |
| Leaning sideways | "Sit up straight with your weight even on both hips." |

Sitting back up triggers a reward chime. A posture needle indicates proximity to slouching without displaying a numeric score.

## Architecture and Kiroween Attribution

BackUp was entered in Kiroween's **Frankenstein** category, combining components originally built across separate runtimes:

- **Pose tracking:** Self-hosted MediaPipe Pose Landmarker (WebAssembly) in `docs/app/vendor/`, with a TensorFlow.js MoveNet WASM/CPU fallback when WebGL hardware acceleration is unavailable.
- **Posture engine:** JavaScript scoring, calibration, smoothing, and reminder state machine in `docs/app/posture-core.js`, verified against a frame-by-frame golden timeline originally recorded from a Python reference implementation (retired in November 2026).
- **Background tracking:** A Web Worker timer keeps tracking at roughly 5 fps in background tabs, playing Web Audio chimes and pre-recorded Kokoro voice prompts (with browser speech synthesis as fallback).
- **Local persistence:** Calibration, camera selection, settings, and daily good/slouch totals stay in browser `localStorage`, with JSON export.
- **No camera required to test:** Pressing *Try the demo* in the live app exercises the interface without webcam access.

*Safety notice: BackUp is a wellness reminder tool, not medical advice or a medical device. Webcam posture estimates are approximate.*

## Links

- **Live app:** [arii.github.io/backup/app](https://arii.github.io/backup/app/)
- **Source repository:** [github.com/arii/backup](https://github.com/arii/backup) (MIT License)
- **Kiroween Devpost submission:** [devpost.com/software/backup-posture-to-die-for](https://devpost.com/software/backup-posture-to-die-for)
