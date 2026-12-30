import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import {
  createNeonButton,
  createPanel,
  createPillBadge,
  createSpaceBackdrop,
  createStarfield,
  createText,
  updateStarfield,
} from '../ui/uiHelpers';

export class MenuScene extends Phaser.Scene {
  private stars: Phaser.GameObjects.Image[] = [];

  constructor() {
    super({ key: 'MenuScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    const save = saveManager.get();

    createSpaceBackdrop(this);
    this.stars = createStarfield(this, 65);

    // Top-right compact sound toggle pill
    this.createSoundPill(width - 68, 72);

    // Hero title + pill subtitle
    createPillBadge(this, width / 2, 148, 'ARCADE SECTOR RUNNER', 0x0f172a, 0x38bdf8, '#7dd3fc', '18px');

    createText(this, width / 2, 232, 'NOVA DASH', {
      fontSize: '94px',
      fontStyle: 'bold',
      color: '#f8fafc',
      stroke: '#0284c7',
      strokeThickness: 8,
    }).setOrigin(0.5);

    // Orbital ring + live thruster particles + floating ship preview
    const ringOuter = this.add.circle(width / 2, 475, 134, 0x0ea5e9, 0.06).setStrokeStyle(2, 0x38bdf8, 0.25);
    const ringInner = this.add.circle(width / 2, 475, 92, 0x7c3aed, 0.07).setStrokeStyle(2, 0xa855f7, 0.22);
    this.tweens.add({
      targets: [ringOuter, ringInner],
      scale: 1.06,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const ship = this.add.image(width / 2, 468, 'player-ship').setScale(1.65);
    const thruster = this.add.particles(0, 0, 'particle-spark', {
      speedY: { min: 130, max: 240 },
      speedX: { min: -35, max: 35 },
      scale: { start: 0.75, end: 0 },
      alpha: { start: 0.85, end: 0 },
      lifespan: 420,
      frequency: 45,
      tint: [0x38bdf8, 0xfacc15],
      follow: ship,
      followOffset: { x: 0, y: 66 },
    });
    thruster.setDepth(ship.depth - 1);

    this.tweens.add({
      targets: ship,
      y: 446,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // 3 Glassmorphic Stat Tiles
    const tileY = 735;
    const tileW = 244;
    const tileH = 166;
    this.createStatTile(width / 2 - 266, tileY, tileW, tileH, 'icon-trophy', 'BEST', `${save.highScore}`, '#f8fafc', 0xfacc15);
    this.createStatTile(width / 2, tileY, tileW, tileH, 'icon-shield', 'SECTOR', `${save.highestSector}`, '#38bdf8', 0x38bdf8);
    this.createStatTile(width / 2 + 266, tileY, tileW, tileH, 'coin', 'COINS', `${save.coins}`, '#facc15', 0xfacc15);

    // Primary Launch CTA
    createNeonButton(
      this,
      width / 2,
      942,
      680,
      128,
      `LAUNCH SECTOR ${save.highestSector}`,
      {
        fill: 0x0ea5e9,
        fillBottom: 0x0369a1,
        stroke: 0x7dd3fc,
        fontSize: '38px',
        radius: 34,
        icon: 'icon-play',
        subtitle: 'Tap to deploy • Auto-fire active',
      },
      () => {
        this.scene.start('GameScene', {
          sector: save.highestSector,
          score: 0,
          revivedThisRun: false,
        });
      }
    );

    // Hangar & Upgrades Card Button
    const upgradeTotal =
      save.upgrades.hull +
      save.upgrades.fireRate +
      save.upgrades.magnet +
      save.upgrades.spread;

    createNeonButton(
      this,
      width / 2,
      1108,
      680,
      114,
      'SHIP HANGAR & PERKS',
      {
        fill: 0x1e1b4b,
        fillBottom: 0x0f172a,
        stroke: 0xa855f7,
        fontSize: '32px',
        radius: 30,
        icon: 'icon-bolt',
        subtitle: `${upgradeTotal}/15 Upgrades Installed • +100 Coin Drop`,
      },
      () => {
        this.scene.start('HangarScene');
      }
    );

    // Controls hint
    createText(
      this,
      width / 2,
      1262,
      'Touch & drag anywhere (or WASD / Arrows) to steer',
      {
        fontSize: '23px',
        color: '#94a3b8',
        align: 'center',
      }
    ).setOrigin(0.5);

    // Compact SDK status pill
    const envLabel = ytPlayables.isInPlayablesEnv()
      ? 'YOUTUBE PLAYABLES SDK READY'
      : 'LOCAL PLAYABLES AD SIMULATOR';
    createPillBadge(
      this,
      width / 2,
      height - 64,
      envLabel,
      0x0f172a,
      0x334155,
      '#64748b',
      '17px'
    );

    // Signal gameReady ONLY once interactive menu is rendered
    ytPlayables.signalGameReady();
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
    createPanel(this, x, y, w, h, accent, 0x111a33, 0.9, 28);
    this.add.image(x, y - 42, iconKey).setScale(iconKey === 'coin' ? 0.85 : 0.72);
    createText(this, x, y + 2, label, {
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#94a3b8',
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
      .circle(x, y, 40, 0x111a33, 0.92)
      .setStrokeStyle(2.5, 0x38bdf8, 0.65);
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
      const nextMuted = !saveManager.get().mutedByUser;
      saveManager.get().mutedByUser = nextMuted;
      soundEngine.setUserMuted(nextMuted);
      if (!nextMuted) {
        soundEngine.unlock();
        soundEngine.playClick();
      }
      icon.setTexture(soundEngine.isMuted() ? 'icon-sound-off' : 'icon-sound-on');
      void saveManager.persist();
    });
    zone.on('pointerout', () => {
      pressedId = null;
      bg.setScale(1);
      icon.setScale(0.76);
    });
  }

  public update(_time: number, delta: number): void {
    updateStarfield(this, this.stars, delta / 1000, 0.9);
  }
}
