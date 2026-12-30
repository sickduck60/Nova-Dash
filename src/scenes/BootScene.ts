import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import { i18n } from '../i18n/translations';
import { CanvasGameEngine, GAME_HEIGHT, GAME_WIDTH, GameScene } from '../engine/gameEngine';
import { drawText } from '../ui/canvasUi';

export class BootScene implements GameScene {
  private progress = 0.28;
  private statusText = '';
  private glowPhase = 0;

  constructor(private engine: CanvasGameEngine) {}

  public onEnter(): void {
    this.progress = 0.28;
    this.statusText = i18n.t('bootInit');
    this.glowPhase = 0;

    window.setTimeout(async () => {
      ytPlayables.signalFirstFrameReady();
      ytPlayables.init();
      await i18n.init();

      this.progress = 0.62;
      this.statusText = i18n.t('bootLoadSave');

      const save = await saveManager.load();
      soundEngine.init(save.mutedByUser);
      await saveManager.persist();
      this.progress = 1;

      this.engine.start('MenuScene');
    }, 0);
  }

  public update(dt: number): void {
    this.glowPhase += dt * 3.5;
  }

  public render(ctx: CanvasRenderingContext2D): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    const pulse = 1 + Math.sin(this.glowPhase) * 0.14;
    ctx.fillStyle = `rgba(255,255,255,${0.06 + Math.sin(this.glowPhase) * 0.03})`;
    ctx.beginPath();
    ctx.arc(cx, cy - 80, 120 * pulse, 0, Math.PI * 2);
    ctx.fill();

    drawText(ctx, 'NOVA DASH', cx, cy - 90, {
      size: 78,
      color: '#ffffff',
      strokeColor: '#404040',
      strokeWidth: 6,
    });

    drawText(ctx, this.statusText, cx, cy - 8, {
      size: 26,
      weight: 'normal',
      color: '#a3a3a3',
      maxWidth: 760,
    });

    const barW = 420;
    ctx.fillStyle = '#171717';
    ctx.fillRect(cx - barW / 2, cy + 48, barW, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - barW / 2, cy + 48, barW * this.progress, 12);
  }
}
