# Live Translation

Live speech translation that runs in Chrome or Edge. No Google Cloud API key is required.

## What it uses

- **Speech input:** the browser’s speech recognition for the microphone. Vietnamese uses PhoWhisper, a speech model trained for Vietnamese. On iPhone and iPad that is PhoWhisper-tiny. Other computers use PhoWhisper-base. Other non-English languages use Whisper. While someone keeps talking, the app shows and translates one or two sentences and keeps capturing the next audio. A short pause still finishes the current sentence. Vietnamese sentences are punctuated on the device before they are translated.
- **Tab / YouTube audio:** on-device speech recognition, downloaded once in the browser.
- **Translation:** English to Vietnamese uses the EnViT5 translator downloaded into the browser. Other directions use a smaller free model. MyMemory is only a backup.
- **Spoken playback:** Vietnamese uses the same Microsoft Edge neural voices as the audiobook: Hoài My by default, or Nam Minh. On a phone, other languages also play with a neural voice so playback still works while the microphone is in use. A computer uses the voices already installed on the device.

Settings cover listening source, speech input, pause length, audio devices, playback, and voices.

The live site at [https://live-translation.netlify.app](https://live-translation.netlify.app) publishes from the `main` branch. A merge to `main` updates that site. Pull requests get a Netlify preview.

## Run it

1. Install [Node.js LTS](https://nodejs.org/) if needed, or double-click `install.bat` on Windows.
2. Double-click `start-server.bat`, or run `npx --yes serve -l 5173` in this folder.
3. Open [http://localhost:5173](http://localhost:5173) in Chrome or Edge.
4. Allow the microphone, tap the mic button, and speak.

The Vietnamese translator downloads when the page opens. The first download is large, so use Wi-Fi if you can. The first Vietnamese session downloads PhoWhisper and a small Vietnamese punctuation model. Other non-English iPhone sessions, and the first tab/YouTube session, download Whisper. Later runs reuse the cached models.

Vietnamese punctuation uses [CunCAPU](https://github.com/cun-research/CunCAPU) (weights CC-BY-SA-4.0). Vietnamese speech uses PhoWhisper from VinAI.

## Windows voices

Vietnamese playback uses Hoài My or Nam Minh and does not need a Vietnamese voice installed on the PC. For Chinese or Indonesian, run the matching `install-*-tts.ps1` script as Administrator, then fully quit and reopen the browser.
