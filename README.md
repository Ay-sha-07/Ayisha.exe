# 👾 Ayisha.exe

An explorable, pixel-art interactive story. Walk around a sci-fi space station, interface with terminal consoles, and uncover the logs of my actual journey. 

<div align="center">
  <img width="432" height="368" alt="ezgif com-video-to-gif-converter" src="https://github.com/user-attachments/assets/8f8937d1-1000-441c-a0bb-b56790c67974" />
</div>

This project is a lightweight, zero-dependency web app designed to look and feel like an old-school retro terminal console.

---

## 🕹️ Controls

| Action | Desktop Controls | Mobile / Touch Controls |
| :--- | :--- | :--- |
| **Move** | `Arrow Keys` / `WASD` | On-screen D-pad |
| **Interact** | `Space` / `Enter` | On-screen 'A' Button |

---

## ✨ Features

* **Authentic 4-Directional Movement:** Features full 2-frame running animations for every direction (no cheap mirrored sprites here).
* **6 Interactive Hotspots:** Explore the station and approach consoles or furniture. Press the action key to interface and read the logs.
* **Retro Terminal Dialogue:** Text unfolds via a typewriter effect inside a vintage terminal box, complete with a log counter and flashing "Press Space to Continue" prompts.
* **CRT Console Aesthetics:** Fully immersive UI shell featuring retro scanlines, a subtle vignette overlay, pixel fonts (`Press Start 2P` for UI, `VT323` for text), and a decorative retro button bar.

---

## 🛠️ Tech Stack & Architecture

This project is built purely on the web's foundational layers—**no frameworks, no bundlers, no build steps, and no external dependencies.** It runs entirely client-side out of a single folder.

To keep the project portable and instantaneous to load, all visual assets (character sprites, room layouts) are embedded directly as base64 data structures.

### File Structure

```bash
├── index.html       # DOM structure, game container, and title screen markup
├── style.css        # Layout, CRT scanline effects, retro UI styling, and animations
├── script.js        # Core game loop, input handling, collision, and dialogue logic
└── scenes-data.js   # Encoded base64 art assets and the story node text array
