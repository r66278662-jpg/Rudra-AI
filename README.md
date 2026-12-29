# Rudra AI v1.0

A lightweight installable web-app prototype for Android phones.

## Features
- Rear-camera preview and photo capture.
- General image classification using TensorFlow.js MobileNet.
- Voice input where the browser supports the Web Speech API.
- Spoken responses using browser text-to-speech.
- Google search shortcuts.
- A few built-in electronics explanations.

## Important limitations
- MobileNet is a general image classifier. It may identify a broad object category but will not reliably identify every electronic component, exact part number, voltage, resistance or wiring.
- Voice recognition support varies by browser and may require internet.
- The first image-model download requires internet.
- This version does not control other devices, bypass phone security, or provide a full generative-AI conversation engine.
- Do not connect or operate mains-powered equipment based on an AI guess. Ask a qualified adult/electronics teacher to verify wiring and ratings.

## Run on your phone (easiest)
Camera access normally requires HTTPS (or localhost). Do not open `index.html` directly from a file manager.

### Option A: GitHub Pages (free)
1. On a computer, create a GitHub account if needed.
2. Create a new public repository named `rudra-ai`.
3. Upload all files and folders from this project, keeping their structure.
4. Open repository Settings → Pages.
5. Under Build and deployment, choose Deploy from a branch, select `main` and `/ (root)`, then Save.
6. Wait for the published HTTPS address.
7. On your Samsung phone, open that address in Chrome.
8. Allow camera and microphone permissions when asked.
9. Chrome menu (⋮) → Add to Home screen / Install app.

### Option B: local testing on a computer
Install Python 3, open a terminal in this folder and run:
`python -m http.server 8000`
Then open `http://localhost:8000` in the computer browser. Camera works on localhost. To test from a phone, use an HTTPS host such as GitHub Pages.

## Files
- `index.html`: app screen and model script imports
- `style.css`: interface styling
- `app.js`: camera, classification, speech, search and basic responses
- `manifest.json`: installable app metadata
- `sw.js`: caches the app shell
