import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import { countAffordableUpgrades, saveManager } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import {
  createNeonButton,
  createPanel,
  createPillBadge,
  createSpaceBackdrop,
  createStarfield,
  createText,
  toggleUserSound,
  updateStarfield,
} from '../ui/uiHelpers';

export class MenuScene extends Phaser.Scene {
  private stars: Phaser.GameObjects.Image[] = [];
  private radarRing?: Phaser.GameObjects.Graphics;

  constructor() {
    super({ key: 'MenuScene' });
  }

  public create(): void {
    const { width } = this.scale;
    const save = saveManager.get();

    createSpaceBackdrop(this);
    this.stars = createStarfield(this, 65);

    // Top-right compact sound toggle pill
    this.createSoundPill(width - 68, 72);

    // Hero title + pill subtitle
    createPillBadge(this, width / 2, 142, 'ARCADE SECTOR RUNNER', 0x000000, 0x525252, '#d4d4d8', '18px');

    createText(this, width / 2, 224, 'NOVA DASH', {
      fontSize: '94px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#404040',
      strokeThickness: 8,
    }).setOrigin(0.5);

    // Dynamic Hero Ship Showcase: rotating radar ring + thruster glow + particle stream
    const heroY = 470;
    this.add.circle(width / 2, heroY, 152, 0xffffff, 0.03).setStrokeStyle(2, 0x525252, 0.35);
    this.radarRing = this.buildRadarRing(width / 2, heroY);

    const engineGlowOuter = this.add.circle(width / 2, heroY + 62, 54, 0xffffff, 0.14);
    const engineGlowCore = this.add.circle(width / 2, heroY + 56, 26, 0xfacc15, 0.42);
    this.tweens.add({
      targets: [engineGlowOuter, engineGlowCore],
      scale: 1.25,
      alpha: 0.55,
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const ship = this.add.image(width / 2, heroY - 6, 'player-ship').setScale(1.95);
    const thruster = this.add.particles(0, 0, 'particle-spark', {
      speedY: { min: 170, max: 290 },
      speedX: { min: -42, max: 42 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.95, end: 0 },
      lifespan: 460,
      frequency: 35,
      tint: [0xffffff, 0xfacc15, 0xd4d4d8],
      follow: ship,
      followOffset: { x: 0, y: 78 },
    });
    thruster.setDepth(ship.depth - 1);

    this.tweens.add({
      targets: ship,
      y: heroY - 26,
      angle: { from: -2.2, to: 2.2 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // 3 Glassmorphic Stat Tiles
    const tileY = 740;
    const tileW = 244;
    const tileH = 166;
    this.createStatTile(width / 2 - 266, tileY, tileW, tileH, 'icon-trophy', 'BEST', `${save.highScore}`, '#ffffff', 0xfacc15);
    this.createStatTile(width / 2, tileY, tileW, tileH, 'icon-shield', 'SECTOR', `${save.highestSector}`, '#ffffff', 0x737373);
    this.createStatTile(width / 2 + 266, tileY, tileW, tileH, 'coin', 'COINS', `${save.coins}`, '#facc15', 0xfacc15);

    // Primary Launch CTA (pure black sleek surface with crisp white border)
    createNeonButton(
      this,
      width / 2,
      944,
      680,
      118,
      `LAUNCH SECTOR ${save.highestSector}`,
      {
        fill: 0x171717,
        fillBottom: 0x000000,
        stroke: 0xffffff,
        fontSize: '38px',
        radius: 34,
        icon: 'icon-play',
      },
      () => {
        this.scene.start('GameScene', {
          sector: save.highestSector,
          score: 0,
          revivedThisRun: false,
        });
      }
    );

    // Hangar CTA with dynamic notification pill when upgrades are affordable
    const hangarBtn = createNeonButton(
      this,
      width / 2,
      1098,
      680,
      108,
      'SHIP HANGAR & PERKS',
      {
        fill: 0x0d0d0d,
        fillBottom: 0x000000,
        stroke: 0x737373,
        fontSize: '32px',
        radius: 30,
        icon: 'icon-bolt',
      },
      () => {
        this.scene.start('HangarScene');
      }
    );

    const affordable = countAffordableUpgrades(save);
    if (affordable > 0) {
      const badge = createPillBadge(
        this,
        width / 2 + 265,
        1048,
        `${affordable} READY`,
        0x16a34a,
        0x86efac,
        '#ffffff',
        '17px'
      );
      badge.setDepth(hangarBtn.container.depth + 2);
      this.tweens.add({
        targets: badge,
        scale: 1.08,
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Input-aware control hint (mobile touch vs desktop)
    const isCoarseTouch =
      (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)')?.matches) ||
      (!this.sys.game.device.os.desktop && this.sys.game.device.input.touch);
    const controlHint = isCoarseTouch
      ? 'Touch & drag anywhere to steer'
      : 'Drag with mouse or use WASD / Arrows';

    createText(this, width / 2, 1236, controlHint, {
      fontSize: '23px',
      color: '#94a3b8',
      align: 'center',
    }).setOrigin(0.5);

    // Signal gameReady ONLY once interactive menu is rendered
    ytPlayables.signalGameReady();
  }

  private buildRadarRing(x: number, y: number): Phaser.GameObjects.Graphics {
    const g = this.add.graphics({ x, y });
    g.lineStyle(3, 0xffffff, 0.32);
    for (let i = 0; i < 4; i++) {
      const start = i * (Math.PI / 2) + 0.16;
      const end = start + Math.PI / 2 - 0.32;
      g.beginPath();
      g.arc(0, 0, 122, start, end, false);
      g.strokePath();
    }
    g.lineStyle(2, 0x737373, 0.45);
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2);
      g.lineBetween(Math.cos(a) * 112, Math.sin(a) * 112, Math.cos(a) * 134, Math.sin(a) * 134);
    }
    return g;
  }

  private createStatTile(
    x: number,
    y: number,
    w: number,
    h: number,
    iconKey: string,
    label: string,
    value: string,
    valueColor: string,
    accent: number
  ): void {
    createPanel(this, x, y, w, h, accent, 0x050505, 0.94, 28);
    this.add.image(x, y - 42, iconKey).setScale(iconKey === 'coin' ? 0.85 : 0.72);
    createText(this, x, y + 2, label, {
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#a3a3a3',
      letterSpacing: 2,
    }).setOrigin(0.5);
    createText(this, x, y + 44, value, {
      fontSize: '36px',
      fontStyle: 'bold',
      color: valueColor,
    }).setOrigin(0.5);
  }

  private createSoundPill(x: number, y: number): void {
    const bg = this.add
      .circle(x, y, 40, 0x000000, 0.94)
      .setStrokeStyle(2.5, 0x525252, 0.85);
    const icon = this.add
      .image(x, y, soundEngine.isMuted() ? 'icon-sound-off' : 'icon-sound-on')
      .setScale(0.76);
    const zone = this.add.zone(x, y, 96, 96).setInteractive({ useHandCursor: true });

    const unsubAudio = ytPlayables.onAudioChange(() => {
      icon.setTexture(soundEngine.isMuted() ? 'icon-sound-off' : 'icon-sound-on');
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => unsubAudio());

    let pressedId: number | null = null;
    zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pressedId = pointer.id;
      bg.setScale(0.92);
      icon.setScale(0.7);
    });
    zone.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const matched = pressedId === pointer.id;
      pressedId = null;
      bg.setScale(1);
      icon.setScale(0.76);
      if (!matched) return;
      toggleUserSound();
      icon.setTexture(soundEngine.isMuted() ? 'icon-sound-off' : 'icon-sound-on');
    });
    zone.on('pointerout', () => {
      pressedId = null;
      bg.setScale(1);
      icon.setScale(0.76);
    });
  }

  public update(_time: number, delta: number): void {
    const dt = delta / 1000;
    updateStarfield(this, this.stars, dt, 0.9);
    if (this.radarRing) {
      this.radarRing.rotation += 0.45 * dt;
    }
  }
}
