import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import {
  CanvasGameEngine,
  GAME_HEIGHT,
  GAME_WIDTH,
  GamePointer,
  GameScene,
} from '../engine/gameEngine';
import {
  ButtonGroup,
  CanvasButton,
  createStarfield,
  drawPanel,
  drawPillBadge,
  drawText,
  Star,
  updateAndDrawSpace,
} from '../ui/canvasUi';

export interface LevelCompleteData {
  sector: number;
  score: number;
  coinsEarned: number;
  revivedThisRun: boolean;
}

export class LevelCompleteScene implements GameScene {
  private stars: Star[] = [];
  private buttons = new ButtonGroup();
  private doubleBtn!: CanvasButton;
  private nextBtn!: CanvasButton;

  private sector = 1;
  private score = 0;
  private coinsEarned = 0;
  private revivedThisRun = false;
  private doubled = false;
  private busy = false;
  private statusText = 'Optional perk or proceed straight to the next sector';
  private dt = 0;

  constructor(private engine: CanvasGameEngine) {}

  public onEnter(raw?: unknown): void {
    const data = (raw ?? {}) as Partial<LevelCompleteData>;
    this.sector = data.sector ?? 1;
    this.score = data.score ?? 0;
    this.coinsEarned = data.coinsEarned ?? 0;
    this.revivedThisRun = Boolean(data.revivedThisRun);
    this.doubled = false;
    this.busy = false;
    this.statusText = 'Optional perk or proceed straight to the next sector';
    this.stars = createStarfield(50);

    this.buttons.clear();
    this.doubleBtn = this.buttons.add({
      x: GAME_WIDTH / 2,
      y: 800,
      w: 640,
      h: 118,
      label:
        this.coinsEarned > 0
          ? `DOUBLE COINS (+${this.coinsEarned})`
          : 'NO COINS TO DOUBLE',
      fill: 0x7c3aed,
      fillBottom: 0x5b21b6,
      stroke: 0xd8b4fe,
      fontSize: 30,
      radius: 30,
      adBadge: true,
      subtitle: 'Optional video reward',
      enabled: this.coinsEarned > 0,
      onClick: async () => {
        if (this.busy || this.doubled || this.coinsEarned <= 0) return;
        this.busy = true;
        this.doubleBtn.enabled = false;
        this.statusText = 'Requesting optional rewarded ad...';

        const res = await ytPlayables.requestRewardedAd(
          'double-coins-bonus-v1',
          `Double Sector ${this.sector} Coins (+${this.coinsEarned})`
        );

        this.busy = false;

        if (res.rewarded) {
          this.doubled = true;
          saveManager.get().coins += this.coinsEarned;
          await saveManager.persist();
          soundEngine.playRewardEarned();
          this.doubleBtn.label = '2X BONUS CLAIMED';
          this.statusText = 'Bonus coins added! Ready for next sector.';
        } else {
          this.doubleBtn.enabled = true;
          this.statusText = 'No ad bonus claimed — tap Next Sector anytime.';
        }
      },
    });

    this.nextBtn = this.buttons.add({
      x: GAME_WIDTH / 2,
      y: 952,
      w: 640,
      h: 118,
      label: `NEXT SECTOR (${this.sector + 1})`,
      fill: 0x171717,
      fillBottom: 0x000000,
      stroke: 0xffffff,
      fontSize: 34,
      radius: 30,
      icon: 'play',
      onClick: async () => {
        if (this.busy) return;
        this.busy = true;
        this.nextBtn.enabled = false;
        this.statusText = 'Loading next sector...';

        await ytPlayables.requestInterstitialAd(`sector-${this.sector}-complete`);

        this.engine.start('GameScene', {
          sector: this.sector + 1,
          score: this.score,
          revivedThisRun: this.revivedThisRun,
        });
      },
    });

    this.buttons.add({
      x: GAME_WIDTH / 2 - 165,
      y: 1104,
      w: 305,
      h: 92,
      label: 'HANGAR',
      fill: 0x0d0d0d,
      fillBottom: 0x000000,
      stroke: 0x737373,
      fontSize: 28,
      radius: 26,
      onClick: () => {
        if (!this.busy) this.engine.start('HangarScene');
      },
    });

    this.buttons.add({
      x: GAME_WIDTH / 2 + 165,
      y: 1104,
      w: 305,
      h: 92,
      label: 'MAIN MENU',
      fill: 0x0a0a0a,
      fillBottom: 0x000000,
      stroke: 0x404040,
      fontSize: 28,
      radius: 26,
      onClick: () => {
        if (!this.busy) this.engine.start('MenuScene');
      },
    });
  }

  public onPointerDown(p: GamePointer): void {
    this.buttons.handlePointerDown(p);
  }

  public onPointerMove(p: GamePointer): void {
    this.buttons.handlePointerMove(p);
  }

  public onPointerUp(p: GamePointer): void {
    this.buttons.handlePointerUp(p);
  }

  public update(dt: number): void {
    this.dt = dt;
  }

  public render(ctx: CanvasRenderingContext2D): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    updateAndDrawSpace(ctx, this.stars, this.dt, 0.8);

    drawPanel(ctx, cx, cy, 760, 1020, 0x22c55e, 0x050505, 0.96, 40);
    drawPillBadge(ctx, cx, 360, 'MISSION COMPLETE', 0x052e16, 0x4ade80, '#86efac', 20);
    drawText(ctx, `SECTOR ${this.sector} CLEARED`, cx, 438, {
      size: 52,
      color: '#ffffff',
    });

    drawPanel(ctx, cx - 165, 575, 300, 150, 0x525252, 0x000000, 0.96, 26);
    drawText(ctx, 'SCORE', cx - 165, 540, { size: 20, color: '#a3a3a3' });
    drawText(ctx, `${this.score}`, cx - 165, 594, { size: 42, color: '#ffffff' });

    drawPanel(ctx, cx + 165, 575, 300, 150, 0xfacc15, 0x000000, 0.96, 26);
    drawText(ctx, 'COINS', cx + 165, 540, { size: 20, color: '#a3a3a3' });
    const displayCoins = this.doubled ? this.coinsEarned * 2 : this.coinsEarned;
    drawText(ctx, `+${displayCoins}`, cx + 165, 594, { size: 42, color: '#facc15' });

    drawText(ctx, this.statusText, cx, 690, {
      size: 22,
      weight: 'normal',
      color: '#94a3b8',
    });

    this.buttons.draw(ctx);
  }
}
