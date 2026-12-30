import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import {
  createNeonButton,
  createPanel,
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

    this.stars = createStarfield(this, 60);

    // Floating preview ship
    const ship = this.add.image(width / 2, 470, 'player-ship').setScale(1.6);
    this.tweens.add({
      targets: ship,
      y: 444,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Title
    createText(this, width / 2, 216, 'NOVA DASH', {
      fontSize: '88px',
      fontStyle: 'bold',
      color: '#f8fafc',
      stroke: '#0ea5e9',
      strokeThickness: 8,
    }).setOrigin(0.5);

    createText(this, width / 2, 296, 'ARCADE SECTOR RUNNER', {
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#7dd3fc',
      letterSpacing: 6,
    }).setOrigin(0.5);

    // Stats card
    createPanel(this, width / 2, 690, 720, 200, 0x38bdf8, 0x0f172a, 0.88);

    createText(this, width / 2 - 230, 652, 'BEST SCORE', {
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#94a3b8',
    }).setOrigin(0.5);
    createText(this, width / 2 - 230, 708, `${save.highScore}`, {
      fontSize: '44px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(0.5);

    createText(this, width / 2, 652, 'SECTOR', {
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#94a3b8',
    }).setOrigin(0.5);
    createText(this, width / 2, 708, `${save.highestSector}`, {
      fontSize: '44px',
      fontStyle: 'bold',
      color: '#38bdf8',
    }).setOrigin(0.5);

    createText(this, width / 2 + 230, 652, 'STAR COINS', {
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#94a3b8',
    }).setOrigin(0.5);
    createText(this, width / 2 + 230, 708, `${save.coins}`, {
      fontSize: '44px',
      fontStyle: 'bold',
      color: '#facc15',
    }).setOrigin(0.5);

    // Primary Launch Button
    createNeonButton(
      this,
      width / 2,
      910,
      600,
      116,
      `LAUNCH SECTOR ${save.highestSector}`,
      { fill: 0x0284c7, stroke: 0x7dd3fc, fontSize: '40px' },
      () => {
        this.scene.start('GameScene', {
          sector: save.highestSector,
          score: 0,
          revivedThisRun: false,
        });
      }
    );

    // Hangar & Upgrades
    createNeonButton(
      this,
      width / 2,
      1056,
      600,
      100,
      'SHIP HANGAR & PERKS',
      { fill: 0x1e293b, stroke: 0xa855f7, fontSize: '32px' },
      () => {
        this.scene.start('HangarScene');
      }
    );

    // Mute Toggle
    const muteBtn = createNeonButton(
      this,
      width / 2,
      1192,
      400,
      84,
      save.mutedByUser ? 'SOUND: OFF' : 'SOUND: ON',
      { fill: 0x0f172a, stroke: 0x475569, fontSize: '28px' },
      () => {
        const nextMuted = !saveManager.get().mutedByUser;
        saveManager.get().mutedByUser = nextMuted;
        soundEngine.setUserMuted(nextMuted);
        muteBtn.setLabel(nextMuted ? 'SOUND: OFF' : 'SOUND: ON');
        void saveManager.persist();
      }
    );

    // Controls hint
    createText(
      this,
      width / 2,
      1336,
      'Touch & drag anywhere (or WASD / Arrows) • Auto-fire enabled',
      {
        fontSize: '24px',
        color: '#94a3b8',
        align: 'center',
      }
    ).setOrigin(0.5);

    // Playables SDK Status footer
    const envLabel = ytPlayables.isInPlayablesEnv()
      ? 'YouTube Playables SDK Active (Pre-roll • Interstitial • Rewarded)'
      : 'Local Test Mode (Simulated Interstitial & Rewarded Ads)';

    createText(this, width / 2, height - 56, envLabel, {
      fontSize: '22px',
      color: '#64748b',
      align: 'center',
    }).setOrigin(0.5);

    // Signal gameReady ONLY once interactive menu is rendered
    ytPlayables.signalGameReady();
  }

  public update(_time: number, delta: number): void {
    updateStarfield(this, this.stars, delta / 1000, 0.9);
  }
}
