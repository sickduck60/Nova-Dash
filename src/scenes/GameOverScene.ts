import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { i18n } from '../i18n/translations';
import {
  CanvasGameEngine,
  GAME_HEIGHT,
  GAME_WIDTH,
  GamePointer,
  GameScene,
} from '../engine/gameEngine';
import { ButtonGroup, CanvasButton, drawPanel, drawPillBadge, drawText } from '../ui/canvasUi';

export interface GameOverData {
  sector: number;
  score: number;
  coinsEarned: number;
  canRevive: boolean;
  onRevive: () => void;
}

export class GameOverScene implements GameScene {
  private buttons = new ButtonGroup();
  private reviveBtn?: CanvasButton;
  private retryBtn!: CanvasButton;

  private sector = 1;
  private score = 0;
  private coinsEarned = 0;
  private canRevive = false;
  private onReviveCallback?: () => void;
  private busy = false;
  private savedRunCoins = false;
  private statusText = '';

  constructor(private engine: CanvasGameEngine) {}

  public onEnter(raw?: unknown): void {
    const data = raw as GameOverData;
    this.sector = data.sector;
    this.score = data.score;
    this.coinsEarned = data.coinsEarned;
    this.canRevive = data.canRevive;
    this.onReviveCallback = data.onRevive;
    this.busy = false;
    this.savedRunCoins = false;
    this.statusText = i18n.t('gameOverHint');

    this.buttons.clear();
    let nextY = 794;

    if (this.canRevive) {
      this.reviveBtn = this.buttons.add({
        x: GAME_WIDTH / 2,
        y: nextY,
        w: 636,
        h: 118,
        label: i18n.t('reviveBtn'),
        fill: 0x16a34a,
        fillBottom: 0x15803d,
        stroke: 0x86efac,
        fontSize: 30,
        radius: 30,
        adBadge: true,
        subtitle: i18n.t('reviveSub'),
        onClick: async () => {
          if (this.busy || !this.reviveBtn) return;
          this.busy = true;
          this.reviveBtn.enabled = false;
          this.statusText = i18n.t('requestingAd');

          const res = await ytPlayables.requestRewardedAd(
            'revive-second-chance-v1',
            i18n.t('simReviveTitle')
          );

          this.busy = false;

          if (res.rewarded) {
            this.engine.closeOverlay();
            this.onReviveCallback?.();
          } else {
            this.reviveBtn.enabled = true;
            this.statusText = i18n.t('adNotCompleted');
          }
        },
      });
      nextY += 144;
    }

    this.retryBtn = this.buttons.add({
      x: GAME_WIDTH / 2,
      y: nextY,
      w: 636,
      h: 114,
      label: i18n.t('playAgain'),
      fill: 0x171717,
      fillBottom: 0x000000,
      stroke: 0xffffff,
      fontSize: 34,
      radius: 30,
      icon: 'play',
      onClick: async () => {
        if (this.busy) return;
        this.busy = true;
        this.retryBtn.enabled = false;
        await this.commitRunResults();
        this.statusText = i18n.t('startingNewRun');

        await ytPlayables.requestInterstitialAd('game-over-restart');

        this.engine.start('GameScene', {
          sector: this.sector,
          score: 0,
          revivedThisRun: false,
        });
      },
    });

    this.buttons.add({
      x: GAME_WIDTH / 2,
      y: nextY + 138,
      w: 460,
      h: 90,
      label: i18n.t('mainMenu'),
      fill: 0x0a0a0a,
      fillBottom: 0x000000,
      stroke: 0x404040,
      fontSize: 28,
      radius: 26,
      onClick: async () => {
        if (this.busy) return;
        this.busy = true;
        await this.commitRunResults();
        this.engine.start('MenuScene');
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

  public update(): void {}

  public render(ctx: CanvasRenderingContext2D): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    ctx.fillStyle = 'rgba(0,0,0,0.86)';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    drawPanel(ctx, cx, cy, 756, 980, 0xf43f5e, 0x050505, 0.98, 40);
    drawPillBadge(ctx, cx, 376, i18n.t('sectorLabel', { n: this.sector }), 0x2a040f, 0xfb7185, '#fda4af', 20);
    drawText(ctx, i18n.t('shieldDepleted'), cx, 452, {
      size: 52,
      color: '#ffffff',
      maxWidth: 680,
    });

    drawPanel(ctx, cx - 165, 578, 300, 144, 0x525252, 0x000000, 0.96, 26);
    drawText(ctx, i18n.t('score'), cx - 165, 544, { size: 19, color: '#a3a3a3', maxWidth: 260 });
    drawText(ctx, `${this.score}`, cx - 165, 598, { size: 40, color: '#ffffff' });

    drawPanel(ctx, cx + 165, 578, 300, 144, 0xfacc15, 0x000000, 0.96, 26);
    drawText(ctx, i18n.t('coins'), cx + 165, 544, { size: 19, color: '#a3a3a3', maxWidth: 260 });
    drawText(ctx, `+${this.coinsEarned}`, cx + 165, 598, { size: 40, color: '#facc15' });

    drawText(ctx, this.statusText, cx, 686, {
      size: 22,
      weight: 'normal',
      color: '#94a3b8',
      maxWidth: 680,
    });

    this.buttons.draw(ctx);
  }

  private async commitRunResults(): Promise<void> {
    if (this.savedRunCoins) return;
    this.savedRunCoins = true;

    const save = saveManager.get();
    save.coins += this.coinsEarned;
    if (this.score > save.highScore) save.highScore = this.score;
    if (this.sector > save.highestSector) save.highestSector = this.sector;

    await saveManager.persist();
    await ytPlayables.sendScore(this.score);
  }
}
