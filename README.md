# 🎂 Interactive Birthday Landing Page

A playful, interactive birthday surprise web app built with **Vanilla JavaScript**, **Vite**, **CSS3**, **canvas-confetti**, and optional **Firebase Firestore** wish persistence.

> [!NOTE]
> This repository is a **privacy-sanitized, customizable template**. All personal photos, audio tracks, private letters, and Firebase credentials have been replaced with clean SVG placeholders and environment-driven configuration.

---

## ✨ Features

- **Gatekeeper Countdown & Passcode Unlock:** Lock the page until a target birthday timestamp, with an optional hidden admin passcode (`VITE_ADMIN_PASSWORD`).
- **Envelope Reveal:** Interactive tap-to-open envelope loading screen.
- **Bento Dossier Grid:** Memory cards, live friendship day counter, and a mini music player with `.lrc` lyrics sync + audio visualizer.
- **3D Flipping Polaroids & Lightbox:** Tap any polaroid to flip for a hidden note, or double-tap to zoom in a lightbox.
- **Interactive Birthday Cake:** Tap each candle flame to blow it out and trigger a confetti celebration.
- **Lucky Draw Gacha Minigame:** Spin-the-card minigame with randomized photo/illustration drops.
- **Corkboard Sticky Notes & Uncrumpling Letter:** Scroll-triggered paper uncrumple and sequential paragraph reveal.
- **Make a Wish Box:** Works out-of-the-box in `localStorage` demo mode, or syncs in real time with **Firebase Firestore** when `.env` is configured.
- **URL Personalization:** Pass `?name=Alex` in the URL to dynamically personalize the recipient's name across the hero, letter, cake, and footer.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server
npm run dev

# 3. Build for production
npm run build
```

---

## 🎨 Customization Guide

1. **Recipient, Sender & Dates:** Edit `SITE_CONFIG` at the top of `main.js` (or pass `?name=YourFriend` in the URL).
2. **Photos & Gacha Cards:** Replace the SVG placeholders inside `public/placeholders/` (`bento-1..3`, `polaroid-1..6`, `gacha-1..7`) with your own images and update extensions if needed.
3. **Music & Lyrics (Optional):** Place your own `bg-music.mp3` and `loading.mp3` inside `public/audio/` and customize `public/lyrics.sample.lrc`.
4. **Firebase Wishbox (Optional):** Copy `.env.example` to `.env` and fill in your `VITE_FIREBASE_*` keys. Without `.env`, the wishbox automatically runs in `localStorage` demo mode.

---

## 📄 License

MIT License — feel free to fork, customize, and share!
