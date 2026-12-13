<div align="center">

<img src="./assets/banner.svg" alt="Handy AI – Stark Mark VII Gesture HUD" width="100%" />

<br /><br />

<!-- STICKER BADGES -->
<p>
  <img src="https://img.shields.io/badge/STARK_HUD-MARK_VII-ff2a3c?style=for-the-badge&logo=probot&logoColor=ffd166&labelColor=0b0408" alt="Stark HUD Mark VII" />
  <img src="https://img.shields.io/badge/MediaPipe-Hands_AI-00e5ff?style=for-the-badge&logo=google&logoColor=050a0f&labelColor=0b0408" alt="MediaPipe Hands" />
  <img src="https://img.shields.io/badge/Web_Audio-Synth_FX-ffd166?style=for-the-badge&logo=audiomack&logoColor=050a0f&labelColor=0b0408" alt="Web Audio API" />
  <img src="https://img.shields.io/badge/Zero_Build-Vanilla_JS-7ef6ff?style=for-the-badge&logo=javascript&logoColor=050a0f&labelColor=0b0408" alt="Vanilla JS" />
</p>

<h3>
  🦾 <em>Real-time hand tracking, repulsor sphere physics, air drawing &amp; gesture snapshots — styled like a Stark Industries visor HUD.</em>
</h3>

<p>
  <a href="#-features">✨ Features</a> &nbsp;•&nbsp;
  <a href="#-gesture-controls">🖐️ Gestures</a> &nbsp;•&nbsp;
  <a href="#-project-architecture">🗂️ Architecture</a> &nbsp;•&nbsp;
  <a href="#-quick-start">🚀 Quick Start</a>
</p>

</div>

---

## ✨ Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🦾 Iron Man Mark VII Theme</h3>
      <ul>
        <li>Custom <strong>Iron Man Helmet</strong> &amp; spinning <strong>Arc Reactor</strong> SVG hero screen</li>
        <li>Signature Stark palette: <strong>Arc Cyan</strong> (<code>#00e5ff</code>), <strong>Armor Crimson</strong> (<code>#ff2a3c</code>), and <strong>Titanium Gold</strong> (<code>#ffd166</code>)</li>
        <li>Modern display &amp; telemetry typography powered by <strong>Syne</strong> &amp; <strong>DM Mono</strong></li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🎯 Grab &amp; Throw Energy Spheres</h3>
      <ul>
        <li>Three interactive spheres (<strong>Arc Sphere</strong>, <strong>Repulsor Core</strong>, <strong>Stark Orb</strong>) in Play Mode</li>
        <li><strong>Pinch</strong> near a sphere to magnetically lock &amp; carry it</li>
        <li><strong>Let go while moving</strong> to launch it with momentum, trails, wall bounces &amp; elastic sphere collisions</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📸 Thumbs-Up Photo Capture</h3>
      <ul>
        <li>Hold a <strong>👍 Thumbs Up</strong> gesture in <em>any</em> mode to snap a photo</li>
        <li>Composites your mirrored webcam feed + Matrix rain + FX + drawings</li>
        <li>Triggers a camera flash, mechanical Web Audio shutter sound, auto-downloads PNG &amp; shows a preview card</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🎨 Three Interactive HUD Modes</h3>
      <ul>
        <li><strong>⚡ Play:</strong> Physics spheres, pinch shockwaves &amp; dual-hand lightning arcs + harmonic hum</li>
        <li><strong>♥ Shapes:</strong> Two-hand Heart, Peace sign &amp; dual-fist Star Burst</li>
        <li><strong>✏️ Write:</strong> Smooth air drawing with index cursor &amp; rapid open-palm shake to clear</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🖐️ Gesture Controls

| Sticker | Mode | Gesture | Action |
| :---: | :--- | :--- | :--- |
| 🤏 | **Play** | **Pinch on an energy ball** | Magnetically grab &amp; carry the sphere |
| 🚀 | **Play** | **Release pinch while moving** | Throw the sphere with smoothed hand velocity |
| ⚡ | **Play** | **Pinch empty space** | Fire an Arc Reactor shockwave &amp; particle burst |
| 🌩️ | **Play** | **Bring both hands close** | Connect fingertips with lightning arcs &amp; harmonic hum |
| ♥ | **Shapes** | **Both palms close, fingers open** | Spawn a pulsing glowing Heart |
| ✌ | **Shapes** | **Peace sign** (index + middle up) | Display a neon Peace emblem |
| 💥 | **Shapes** | **Both fists closed** | Trigger a rotating Star Burst |
| ✏️ | **Write** | **Point index finger** | Draw glowing smooth paths in mid-air |
| ✊ | **Write** | **Pinch thumb + index** | Lift the pen cleanly |
| 🌊 | **Write** | **Shake open palm rapidly** | Fill the clear ring &amp; wipe the canvas |
| 👍 | **All Modes** | **Hold Thumbs Up** | Snap &amp; download a composited PNG photo |

---

## 🗂️ Project Architecture

Cleanly separated into modular folders with zero build tools required (works both on a local server and `file://`):

```text
anti/
├── index.html                   # App shell, Iron Man Hero SVG & HUD markup
├── assets/
│   └── banner.svg               # Stark Mark VII README hero banner
├── styles/
│   ├── base.css                 # Iron Man theme variables & global reset
│   ├── splash.css               # Hero page, helmet SVG & Arc Reactor rings
│   ├── canvas.css               # Mirrored video & stacked canvas layers
│   ├── controls.css             # Top bar, mode switcher & clear button
│   └── overlays.css             # Bottom HUD, toast, help, flash & photo card
└── scripts/
    ├── core/
    │   ├── config.js            # Mode palettes, thresholds & help tips
    │   ├── state.js             # DOM references & shared application state
    │   ├── utils.js             # Coordinate mapping, distances & velocity
    │   └── main.js              # 60fps render loop & entry initializer
    ├── audio/
    │   └── audio.js             # Web Audio synth (zap, pop, hum, shutter)
    ├── effects/
    │   ├── background.js        # Reactive Stark data-rain canvas
    │   ├── fx.js                # Particle & shockwave ripple engine
    │   ├── balls.js             # Energy sphere physics, grab & throw engine
    │   └── shapes.js            # Heart, Peace & Star Burst renderers
    ├── modes/
    │   ├── play.js              # Play mode skeletons, arcs & pinch triggers
    │   ├── shapes.js            # Two-hand shape recognition
    │   └── write.js             # Air drawing & open-palm shake-to-clear
    ├── tracking/
    │   ├── photo.js             # Thumbs-up detection & PNG snapshot exporter
    │   ├── gestures.js          # Mode gesture dispatcher
    │   └── mediapipe.js         # MediaPipe Hands & HD webcam setup
    └── ui/
        └── hud.js               # Toast, shake progress ring & HUD events
```

---

## 🚀 Quick Start

> **Note:** Running over `http://localhost` in **Chrome** or **Edge** is recommended for reliable webcam permissions.

<details open>
<summary><strong>Option 1 — Run with Python</strong></summary>

```powershell
cd "c:\Users\NIC KRMN\Desktop\anti"
python -m http.server 8080
```
Then open **`http://localhost:8080`** in Chrome or Edge.

</details>

<details>
<summary><strong>Option 2 — Run with Node.js</strong></summary>

```powershell
cd "c:\Users\NIC KRMN\Desktop\anti"
npx serve -l 8080
```
Then open **`http://localhost:8080`** in Chrome or Edge.

</details>

<details>
<summary><strong>Option 3 — Verify JS Syntax</strong></summary>

```powershell
Get-ChildItem -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

</details>

---

## 🛠️ Tech Stack

<p>
  <img src="https://img.shields.io/badge/HTML5-Canvas_3x-ff2a3c?style=flat-square&logo=html5&logoColor=white" alt="HTML5 Canvas" />
  <img src="https://img.shields.io/badge/CSS3-Glassmorphism_HUD-00e5ff?style=flat-square&logo=css3&logoColor=050a0f" alt="CSS3" />
  <img src="https://img.shields.io/badge/MediaPipe-Hands_v0.4+-ffd166?style=flat-square&logo=google&logoColor=050a0f" alt="MediaPipe Hands" />
  <img src="https://img.shields.io/badge/Web_Audio_API-Real--time_Synth-7ef6ff?style=flat-square" alt="Web Audio API" />
</p>

<div align="center">
  <br />
  <sub>Built for <strong>Handy AI</strong> · Stark Mark VII Gesture Experience</sub>
</div>
#   a n t i  
 #   a n t i  
 