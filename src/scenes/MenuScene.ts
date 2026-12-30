import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import {
  createNeonButton,
  createPanel,
  createStarfield,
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
    const ship = this.add.image(width / 2, 235, 'player-ship').setScale(1.6);
    this.tweens.add({
      targets: ship,
      y: 222,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Title
    this.add
      .text(width / 2, 108, 'NOVA DASH', {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: '44px',
        fontStyle: 'bold',
        color: '#f8fafc',
        stroke: '#0ea5e9',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 148, 'ARCADE SECTOR RUNNER', {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#7dd3fc',
        letterSpacing: 3,
      })
      .setOrigin(0.5);

    // Stats card
    createPanel(this, width / 2, 345, 360, 100, 0x38bdf8, 0x0f172a, 0.88);

    this.add
      .text(width / 2 - 115, 326, 'BEST SCORE', {
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0.5);
    this.add
      .text(width / 2 - 115, 354, `${save.highScore}`, {
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 326, 'SECTOR', {
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0.5);
    this.add
      .text(width / 2, 354, `${save.highestSector}`, {
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#38bdf8',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2 + 115, 326, 'STAR COINS', {
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0.5);
    this.add
      .text(width / 2 + 115, 354, `${save.coins}`, {
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#facc15',
      })
      .setOrigin(0.5);

    // Primary Launch Button
    createNeonButton(
      this,
      width / 2,
      455,
      300,
      58,
      `LAUNCH SECTOR ${save.highestSector}`,
      { fill: 0x0284c7, stroke: 0x7dd3fc, fontSize: '20px' },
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
      528,
      300,
      50,
      'SHIP HANGAR & PERKS',
      { fill: 0x1e293b, stroke: 0xa855f7, fontSize: '16px' },
      () => {
        this.scene.start('HangarScene');
      }
    );

    // Mute Toggle
    const muteBtn = createNeonButton(
      this,
      width / 2,
      596,
      200,
      42,
      save.mutedByUser ? 'SOUND: OFF' : 'SOUND: ON',
      { fill: 0x0f172a, stroke: 0x475569, fontSize: '14px' },
      () => {
        const nextMuted = !saveManager.get().mutedByUser;
        saveManager.get().mutedByUser = nextMuted;
        soundEngine.setUserMuted(nextMuted);
        muteBtn.setLabel(nextMuted ? 'SOUND: OFF' : 'SOUND: ON');
        void saveManager.persist();
      }
    );

    // Controls hint
    this.add
      .text(width / 2, 668, 'Drag / Mouse or WASD / Arrows to steer • Auto-fire enabled', {
        fontSize: '12px',
        color: '#94a3b8',
        align: 'center',
      })
      .setOrigin(0.5);

    // Playables SDK Status footer
    const envLabel = ytPlayables.isInPlayablesEnv()
      ? 'YouTube Playables SDK Active (Pre-roll • Interstitial • Rewarded)'
      : 'Local Test Mode (Simulated Interstitial & Rewarded Ads)';

    this.add
      .text(width / 2, height - 28, envLabel, {
        fontSize: '11px',
        color: '#64748b',
        align: 'center',
      })
      .setOrigin(0.5);

    // Signal gameReady ONLY once interactive menu is rendered
    ytPlayables.signalGameReady();
  }

  public update(_time: number, delta: number): void {
    updateStarfield(this, this.stars, delta / 1000, 0.9);
  }
}
