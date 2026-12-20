# Live Translation

Live speech translation that runs in Chrome or Edge. No Google Cloud API key is required.

## What it uses

- **Speech input:** the browser’s speech recognition for the microphone. On iPhone and iPad, Vietnamese and other non-English speech use a model downloaded to the device, because browser recognition often returns nothing.
- **Tab / YouTube audio:** on-device Whisper speech recognition, downloaded once in the browser.
- **Translation:** English to Vietnamese uses the EnViT5 translator downloaded into the browser. Other directions use a smaller free model. MyMemory is only a backup.
- **Spoken playback:** the voices already installed on the phone or PC.

A Google Cloud API key is optional. Add one in Settings only if you want Google speech recognition or Google voices.

## Run it

1. Install [Node.js LTS](https://nodejs.org/) if needed, or double-click `install.bat` on Windows.
2. Double-click `start-server.bat`, or run `npx --yes serve -l 5173` in this folder.
3. Open [http://localhost:5173](http://localhost:5173) in Chrome or Edge.
4. Allow the microphone, tap the mic button, and speak.

The Vietnamese translator downloads when the page opens. The first download is large, so use Wi-Fi if you can. The first non-English iPhone session, and the first tab/YouTube session, also download a speech model. Later runs reuse the cached models.

## Windows voices

Spoken playback uses voices installed on the PC. For Vietnamese, Chinese, or Indonesian, run the matching `install-*-tts.ps1` script as Administrator, then fully quit and reopen the browser.
