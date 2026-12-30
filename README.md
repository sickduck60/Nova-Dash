# NOVA DASH — YouTube Playables 2D Arcade Shooter

A fast-paced, endless 2D arcade sector shooter built with **zero-dependency Vanilla HTML5 Canvas 2D + TypeScript + Vite**, designed in a crisp **900×1600 HiDPI pure-black AMOLED** style for **YouTube Playables** and mobile/desktop browsers.

**Play Live:** https://sickduck60.github.io/Nova-Dash/

---

## Features

- **Endless Escalating Sectors & Bosses:** Fight through Drones, Chargers, aiming Gunner interceptors (that shoot back), and Heavy Spinners (Sector 2+) before facing each Sector Boss, with a live wave progress chevron and boss target HUD.
- **Touch & Desktop Controls:** 1:1 relative thumb-drag steering (`1.15×` touch sensitivity, multi-touch pointer tracking) plus mouse drag and `WASD` / Arrow keys with auto-fire.
- **Ship Hangar & Upgrades:** Spend Star Coins earned in battle on **Hull Shield**, **Pulse Cannon**, **Star Magnet**, and **Multi-Barrel** upgrades.
- **Global Localization (`ytgame.system.getLanguage()`):** Automatically detects BCP-47 locales for 10 languages (`en`, `es`, `pt`, `fr`, `de`, `hi`, `ja`, `ko`, `zh-Hans`, `zh-Hant`), with a top-left menu locale switcher and `?lang=` query testing.
- **Zero-Dependency Audio & Visuals:** Procedural Web Audio synthesizer (with DynamicsCompressor + Pause menu & Main Menu sound toggles) and `2×` procedural vector sprites—zero external runtime asset or font requests.
- **Tiny Bundle Size:** Packaged production bundle (`nova-dash-playable.zip`) has **zero runtime dependencies** and sits around **~20 KiB**, well under YouTube Playables' 15 MiB / 30 MiB limits.

---

## YouTube Playables SDK (`ytgame`) & Monetization

1. **Pre-roll Ads** (automatic):
   - `<script src="https://www.youtube.com/game_api/v1"></script>` loads first in `index.html`.
   - `BootScene` draws the splash screen, calls `ytgame.game.firstFrameReady()`, awaits `ytgame.game.loadData()`, persists the normalized save, and `MenuScene` calls `ytgame.game.gameReady()`.
2. **Interstitial Ads** (`ytgame.ads.requestInterstitialAd()`):
   - Triggered **only at natural breakpoints** (on **Next Sector** after clearing a boss, or **Play Again** on Game Over), respecting a 45-second cooldown while pausing gameplay and audio.
3. **Rewarded Ads** (`ytgame.ads.requestRewardedAd(rewardId)`):
   - Strictly opt-in with unique non-PII `rewardId`s and always a clear path to continue without watching an ad:
     - `revive-second-chance-v1` — Revive with full shield once per run on Game Over
     - `double-coins-bonus-v1` — 2× Star Coins on Sector Clear
     - `hangar-100-coins-v1` — +100 Star Coins supply drop in Ship Hangar
4. **Certification Compliance**:
   - Halts/resumes the entire `requestAnimationFrame` game loop, rendering, and Web Audio via `ytgame.system.onPause()` / `onResume()`.
   - Respects `ytgame.system.isAudioEnabled()` and `onAudioEnabledChange()`.
   - Uses `ytgame.game.loadData()` before `saveData()` (under 3 MiB UTF-16) with local `localStorage` fallback only when `!ytgame.IN_PLAYABLES_ENV`, and submits integer scores via `ytgame.engagement.sendScore()`.

---

## Development & Packaging

```bash
npm install      # Install dependencies
npm run dev      # Start local dev server with Local Ad Simulator
npm run build    # Typecheck (tsc --noEmit) and build into dist/
npm run package  # Build and create nova-dash-playable.zip for YouTube Playables
```

Pushing to `main` automatically builds and deploys `dist/` to GitHub Pages via [.github/workflows/deploy.yml](.github/workflows/deploy.yml).

---

## License

Copyright (c) 2026 sickduck60 — **All Rights Reserved**. See [LICENSE](LICENSE) for details.
