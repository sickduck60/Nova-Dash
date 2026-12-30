# NOVA DASH — YouTube Playables 2D Game

A 2D arcade sector shooter built with **Phaser 3 + TypeScript + Vite**, integrated with the **YouTube Playables SDK (`ytgame`)** and all three monetization ad formats.

## Monetization & SDK Integration

1. **Pre-roll Ads** (automatic):
   - `<script src="https://www.youtube.com/game_api/v1"></script>` loads first in `index.html`.
   - `BootScene` draws the splash screen and calls `ytgame.game.firstFrameReady()`, loads cloud save data via `await ytgame.game.loadData()`, then `MenuScene` calls `ytgame.game.gameReady()`.
2. **Interstitial Ads** (`ytgame.ads.requestInterstitialAd()`):
   - Triggered **only at natural breakpoints** (after clearing a sector on **Next Sector**, or on **Play Again** after Game Over), respecting a 45s cooldown and pausing audio/gameplay while active.
3. **Rewarded Ads** (`ytgame.ads.requestRewardedAd(rewardId)`):
   - Strictly opt-in buttons with unique non-PII `rewardId`s and a clear path to keep playing without watching an ad:
     - `revive-second-chance-v1`: Revive + full shield once per run on Game Over
     - `double-coins-bonus-v1`: 2x coins on Sector Clear
     - `hangar-100-coins-v1`: +100 Star Coins supply drop in Ship Hangar
4. **System Compliance**:
   - Handles `ytgame.system.isAudioEnabled()`, `onAudioEnabledChange`, `onPause`, `onResume`, cloud saves (`loadData` before `saveData`), and score submission (`ytgame.engagement.sendScore`).
   - Zero external runtime asset/font network calls.

## Commands

- `npm run dev` — Run locally with the built-in **Local Ad Simulator** (activates only when `ytgame.IN_PLAYABLES_ENV` is false).
- `npm run build` — Type-check and build production bundle into `dist/`.
- `npm run package` — Build and package `nova-dash-playable.zip` with `index.html` at the zip root for YouTube Playables upload.
