import { ytPlayables } from '../sdk/ytPlayables';
import { countAffordableUpgrades, saveManager } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import { i18n } from '../i18n/translations';
import {
  CanvasGameEngine,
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
  drawUiIcon,
  IconKind,
  Star,
  toggleUserSound,
  updateAndDrawSpace,
} from '../ui/canvasUi';
import { drawPlayerShip } from '../entities/sprites';

interface ThrusterSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export class MenuScene implements GameScene {
  private stars: Star[] = [];
  private buttons = new ButtonGroup();
  private soundBtn!: CanvasButton;
  private langBtn!: CanvasButton;
  private launchBtn!: CanvasButton;
  private hangarBtn!: CanvasButton;
  private sparks: ThrusterSpark[] = [];
  private spawnTimer = 0;
  private radarAngle = 0;
  private bobPhase = 0;
  private dt = 0;
  private unsubAudio?: () => void;

  constructor(private engine: CanvasGameEngine) {}

  public onEnter(): void {
    const save = saveManager.get();
    this.stars = createStarfield(65);
    this.sparks = [];
    this.buttons.clear();

    // Top-left compact locale selector pill (defaults to ytgame.system.getLanguage())
    this.langBtn = this.buttons.add({
      x: 68,
      y: 72,
      w: 80,
      h: 80,
      label: i18n.getBadge(),
      fill: 0x000000,
      stroke: 0x525252,
      shape: 'circle',
      fontSize: 22,
      textColor: '#e5e5e5',
      onClick: () => {
        i18n.cycleLocale();
        this.refreshLabels();
      },
    });

    this.soundBtn = this.buttons.add({
      x: GAME_WIDTH - 68,
      y: 72,
      w: 80,
      h: 80,
      label: '',
      fill: 0x000000,
      stroke: 0x525252,
      shape: 'circle',
      icon: soundEngine.isMuted() ? 'sound-off' : 'sound-on',
      iconScale: 0.76,
      onClick: () => {
        toggleUserSound();
        this.soundBtn.icon = soundEngine.isMuted() ? 'sound-off' : 'sound-on';
      },
    });

    this.unsubAudio = ytPlayables.onAudioChange(() => {
      this.soundBtn.icon = soundEngine.isMuted() ? 'sound-off' : 'sound-on';
    });

    this.launchBtn = this.buttons.add({
      x: GAME_WIDTH / 2,
      y: 944,
      w: 680,
      h: 118,
      label: i18n.t('launchSector', { n: save.highestSector }),
      fill: 0x171717,
      fillBottom: 0x000000,
      stroke: 0xffffff,
      fontSize: 38,
      radius: 34,
      icon: 'play',
      onClick: () => {
        this.engine.start('GameScene', {
          sector: save.highestSector,
          score: 0,
          revivedThisRun: false,
        });
      },
    });

    this.hangarBtn = this.buttons.add({
      x: GAME_WIDTH / 2,
      y: 1098,
      w: 680,
      h: 108,
      label: i18n.t('hangarBtn'),
      fill: 0x0d0d0d,
      fillBottom: 0x000000,
      stroke: 0x737373,
      fontSize: 32,
      radius: 30,
      icon: 'bolt',
      onClick: () => {
        this.engine.start('HangarScene');
      },
    });

    ytPlayables.signalGameReady();
  }

  private refreshLabels(): void {
    const save = saveManager.get();
    this.langBtn.label = i18n.getBadge();
    this.launchBtn.label = i18n.t('launchSector', { n: save.highestSector });
    this.hangarBtn.label = i18n.t('hangarBtn');
  }

  public onExit(): void {
    this.unsubAudio?.();
    this.unsubAudio = undefined;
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
    this.radarAngle += 0.45 * dt;
    this.bobPhase += dt * 2.1;

    const heroY = 470;
    const shipY = heroY - 16 + Math.sin(this.bobPhase) * 10;

    this.spawnTimer += dt;
    while (this.spawnTimer >= 0.035) {
      this.spawnTimer -= 0.035;
      const palette = ['#ffffff', '#facc15', '#d4d4d8'];
      this.sparks.push({
        x: GAME_WIDTH / 2 + (Math.random() - 0.5) * 14,
        y: shipY + 78,
        vx: (Math.random() - 0.5) * 84,
        vy: 170 + Math.random() * 120,
        life: 0.46,
        maxLife: 0.46,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dt;
      if (sp.life <= 0) {
        this.sparks.splice(i, 1);
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    const cx = GAME_WIDTH / 2;
    const save = saveManager.get();

    updateAndDrawSpace(ctx, this.stars, this.dt, 0.9);

    drawPillBadge(ctx, cx, 142, i18n.t('menuTagline'), 0x000000, 0x525252, '#d4d4d8', 18);
    drawText(ctx, 'NOVA DASH', cx, 224, {
      size: 94,
      color: '#ffffff',
      strokeColor: '#404040',
      strokeWidth: 8,
    });

    // Hero Ship Showcase
    const heroY = 470;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.beginPath();
    ctx.arc(cx, heroY, 152, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(82,82,82,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rotating radar ring
    ctx.translate(cx, heroY);
    ctx.rotate(this.radarAngle);
    ctx.strokeStyle = 'rgba(255,255,255,0.32)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const start = i * (Math.PI / 2) + 0.16;
      const end = start + Math.PI / 2 - 0.32;
      ctx.beginPath();
      ctx.arc(0, 0, 122, start, end, false);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(115,115,115,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2);
      ctx.moveTo(Math.cos(a) * 112, Math.sin(a) * 112);
      ctx.lineTo(Math.cos(a) * 134, Math.sin(a) * 134);
    }
    ctx.stroke();
    ctx.restore();

    // Pulsing engine glow
    const glowPulse = 1 + Math.sin(this.bobPhase * 3) * 0.16;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(cx, heroY + 62, 54 * glowPulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(250,204,21,0.4)';
    ctx.beginPath();
    ctx.arc(cx, heroY + 56, 26 * glowPulse, 0, Math.PI * 2);
    ctx.fill();

    // Thruster sparks
    for (const sp of this.sparks) {
      const ratio = sp.life / sp.maxLife;
      ctx.save();
      ctx.globalAlpha = ratio * 0.95;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 10 * ratio, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const shipY = heroY - 16 + Math.sin(this.bobPhase) * 10;
    const shipRot = Math.sin(this.bobPhase * 0.85) * 0.038;
    drawPlayerShip(ctx, cx, shipY, 1.95, shipRot, 1);

    // 3 Glassmorphic Stat Tiles
    const tileY = 740;
    this.drawStatTile(ctx, cx - 266, tileY, 'trophy', i18n.t('best'), `${save.highScore}`, '#ffffff', 0xfacc15);
    this.drawStatTile(ctx, cx, tileY, 'shield', i18n.t('sector'), `${save.highestSector}`, '#ffffff', 0x737373);
    this.drawStatTile(ctx, cx + 266, tileY, 'coin', i18n.t('coins'), `${save.coins}`, '#facc15', 0xfacc15);

    this.buttons.draw(ctx);

    const affordable = countAffordableUpgrades(save);
    if (affordable > 0) {
      const badgeScale = 1 + Math.sin(this.bobPhase * 2) * 0.05;
      drawPillBadge(
        ctx,
        cx + 265,
        1048,
        i18n.t('readyBadge', { n: affordable }),
        0x16a34a,
        0x86efac,
        '#ffffff',
        17,
        badgeScale
      );
    }

    const controlHint = this.engine.isTouchDevice
      ? i18n.t('hintTouch')
      : i18n.t('hintDesktop');
    drawText(ctx, controlHint, cx, 1236, {
      size: 23,
      weight: 'normal',
      color: '#a3a3a3',
      maxWidth: 780,
    });
  }

  private drawStatTile(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    icon: IconKind,
    label: string,
    value: string,
    valueColor: string,
    accent: number
  ): void {
    drawPanel(ctx, x, y, 244, 166, accent, 0x050505, 0.94, 28);
    drawUiIcon(ctx, icon, x, y - 42, icon === 'coin' ? 0.78 : 0.72);
    drawText(ctx, label, x, y + 2, {
      size: 19,
      color: '#a3a3a3',
      maxWidth: 210,
    });
    drawText(ctx, value, x, y + 44, {
      size: 36,
      color: valueColor,
      maxWidth: 210,
    });
  }
}
