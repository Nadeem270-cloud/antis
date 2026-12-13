![Handy AI – Iron Man Gesture HUD](./assets/banner.svg)

![Stark HUD](https://img.shields.io/badge/Stark_HUD-Mark_VII-ff2a3c?style=for-the-badge)
![MediaPipe Hands](https://img.shields.io/badge/MediaPipe-Hands_AI-00e5ff?style=for-the-badge)
![Web Audio](https://img.shields.io/badge/Web_Audio-Sound_FX-ffd166?style=for-the-badge)
![Vanilla JS](https://img.shields.io/badge/Zero_Setup-HTML_CSS_JS-7ef6ff?style=for-the-badge)

> 🦾 **Control glowing energy balls, draw in mid-air, and snap photos using only your hands — all inside an Iron Man inspired HUD.**

---

## ✨ What Can You Do?

- 🦾 **Iron Man Hero & Theme** — Opens with a glowing Iron Man helmet, spinning Arc Reactor rings, and a clean red, gold, and cyan HUD.
- 🎯 **Grab & Throw Energy Balls** — Pinch a glowing ball in mid-air to pick it up, then move your hand and let go to throw it across the screen.
- 📸 **Thumbs-Up Photo Snap** — Give a thumbs up in any mode to flash the screen, take a photo with all your effects on it, and save it as a PNG.
- ⚡ **Play Mode** — Fire shockwaves by pinching, summon lightning between both hands, and bounce energy balls off the walls.
- ♥ **Shapes Mode** — Bring both hands together for a glowing Heart, show a Peace sign, or close both fists for a Star Burst.
- ✏️ **Write Mode** — Point your index finger to draw in the air, pinch to lift the pen, and shake your open hand fast to clear the screen.

---

## 🖐️ Hand Gestures Guide

| Sticker | Mode | What To Do | What Happens |
| :---: | :--- | :--- | :--- |
| 🤏 | **Play** | Pinch on a glowing ball | Grabs the ball so you can move it around |
| 🚀 | **Play** | Let go while moving your hand | Throws the ball with speed and a glowing trail |
| ⚡ | **Play** | Pinch anywhere else | Fires a shockwave ring and sparks |
| 🌩️ | **Play** | Bring both hands close | Creates lightning arcs and a sci-fi hum |
| ♥ | **Shapes** | Hold both hands close, fingers open | Shows a glowing pulsing Heart |
| ✌ | **Shapes** | Show a Peace sign | Displays a neon Peace symbol |
| 💥 | **Shapes** | Make fists with both hands | Launches a spinning Star Burst |
| ✏️ | **Write** | Point with your index finger | Draws smooth glowing lines in mid-air |
| ✊ | **Write** | Pinch thumb and index finger | Lifts the pen so you can move without drawing |
| 🌊 | **Write** | Shake your open hand fast | Clears everything you drew |
| 👍 | **Any Mode** | Hold a Thumbs Up briefly | Takes a photo and downloads it for you |

---

## 🚀 How To Run It

No installs or build tools needed. Just start a local server so your browser allows camera access.

### Option 1: Using Python
```powershell
cd "c:\Users\NIC KRMN\Desktop\anti"
python -m http.server 8080
```
Open **http://localhost:8080** in Chrome or Edge.

### Option 2: Using Node.js
```powershell
cd "c:\Users\NIC KRMN\Desktop\anti"
npx serve -l 8080
```
Open **http://localhost:8080** in Chrome or Edge.

---

## 🗂️ Folder Layout

```text
anti/
├── index.html          # Main page & Iron Man hero screen
├── assets/
│   └── banner.svg      # README hero banner
├── styles/             # Separate CSS files for layout, splash & HUD
│   ├── base.css
│   ├── splash.css
│   ├── canvas.css
│   ├── controls.css
│   └── overlays.css
└── scripts/            # Cleanly split JavaScript folders
    ├── core/           # App config, shared state, helpers & main loop
    ├── audio/          # Sound effects (zap, pop, hum & camera shutter)
    ├── effects/        # Rain background, particles, balls & shapes
    ├── modes/          # Play, Shapes & Write mode logic
    ├── tracking/       # Camera setup, gestures & thumbs-up photo snap
    └── ui/             # HUD messages, toast alerts & buttons
```

---

## 🛠️ Built With

- **HTML5 Canvas** — Smooth real-time drawing, particles, and physics
- **CSS3** — Iron Man Mark VII colors, glow effects, and glass HUD panels
- **MediaPipe Hands** — Fast, live hand and finger tracking from your webcam
- **Web Audio API** — Built-in synth sound effects with zero external audio files

---

*Built for **Handy AI** — just allow camera access, click **Initialize HUD**, and wave your hands!* 🦾✨
