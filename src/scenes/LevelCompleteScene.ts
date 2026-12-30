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

export interface LevelCompleteData {
  sector: number;
  score: number;
  coinsEarned: number;
  revivedThisRun: boolean;
}

export class LevelCompleteScene extends Phaser.Scene {
  private stars: Phaser.GameObjects.Image[] = [];
  private sector = 1;
  private score = 0;
  private coinsEarned = 0;
  private revivedThisRun = false;
  private doubled = false;
  private busy = false;

  constructor() {
    super({ key: 'LevelCompleteScene' });
  }

  public init(data: LevelCompleteData): void {
    this.sector = data.sector;
    this.score = data.score;
    this.coinsEarned = data.coinsEarned;
    this.revivedThisRun = data.revivedThisRun;
    this.doubled = false;
    this.busy = false;
  }

  public create(): void {
    const { width, height } = this.scale;
    createSpaceBackdrop(this);
    this.stars = createStarfield(this, 50);

    createPanel(this, width / 2, height / 2, 760, 1020, 0x22c55e, 0x050505, 0.96, 40);

    createPillBadge(this, width / 2, 360, 'MISSION COMPLETE', 0x052e16, 0x4ade80, '#86efac', '20px');

    createText(this, width / 2, 438, `SECTOR ${this.sector} CLEARED`, {
      fontSize: '52px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    // 2-Column Stat Cards
    createPanel(this, width / 2 - 165, 575, 300, 150, 0x525252, 0x000000, 0.96, 26);
    createText(this, width / 2 - 165, 540, 'SCORE', {
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#a3a3a3',
      letterSpacing: 2,
    }).setOrigin(0.5);
    createText(this, width / 2 - 165, 594, `${this.score}`, {
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    createPanel(this, width / 2 + 165, 575, 300, 150, 0xfacc15, 0x000000, 0.96, 26);
    createText(this, width / 2 + 165, 540, 'COINS', {
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#94a3b8',
      letterSpacing: 2,
    }).setOrigin(0.5);
    const coinsLabel = createText(this, width / 2 + 165, 594, `+${this.coinsEarned}`, {
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#facc15',
    }).setOrigin(0.5);

    const statusText = createText(
      this,
      width / 2,
      690,
      'Optional perk or proceed straight to the next sector',
      {
        fontSize: '22px',
        color: '#94a3b8',
        align: 'center',
      }
    ).setOrigin(0.5);

    // Strictly Opt-In Rewarded Ad: 2X Sector Coins
    const doubleBtn = createNeonButton(
      this,
      width / 2,
      800,
      640,
      118,
      `DOUBLE COINS (+${this.coinsEarned})`,
      {
        fill: 0x7c3aed,
        fillBottom: 0x5b21b6,
        stroke: 0xd8b4fe,
        fontSize: '30px',
        radius: 30,
        adBadge: true,
        subtitle: 'Optional video reward',
      },
      async () => {
        if (this.busy || this.doubled || this.coinsEarned <= 0) return;
        this.busy = true;
        doubleBtn.setEnabled(false);
        statusText.setText('Requesting optional rewarded ad...');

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
          coinsLabel.setText(`+${this.coinsEarned * 2}`);
          doubleBtn.setLabel('2X BONUS CLAIMED');
          statusText.setText('Bonus coins added! Ready for next sector.');
        } else {
          doubleBtn.setEnabled(true);
          statusText.setText('No ad bonus claimed — tap Next Sector anytime.');
        }
      }
    );

    if (this.coinsEarned <= 0) {
      doubleBtn.setEnabled(false);
      doubleBtn.setLabel('NO COINS TO DOUBLE');
    }

    // Clear non-ad path: triggers Interstitial Ad at this natural level breakpoint
    const nextBtn = createNeonButton(
      this,
      width / 2,
      952,
      640,
      118,
      `NEXT SECTOR (${this.sector + 1})`,
      {
        fill: 0x171717,
        fillBottom: 0x000000,
        stroke: 0xffffff,
        fontSize: '34px',
        radius: 30,
        icon: 'icon-play',
      },
      async () => {
        if (this.busy) return;
        this.busy = true;
        nextBtn.setEnabled(false);
        statusText.setText('Loading next sector...');

        await ytPlayables.requestInterstitialAd(`sector-${this.sector}-complete`);

        this.scene.start('GameScene', {
          sector: this.sector + 1,
          score: this.score,
          revivedThisRun: this.revivedThisRun,
        });
      }
    );

    createNeonButton(
      this,
      width / 2 - 165,
      1104,
      305,
      92,
      'HANGAR',
      { fill: 0x0d0d0d, fillBottom: 0x000000, stroke: 0x737373, fontSize: '28px', radius: 26 },
      () => {
        if (this.busy) return;
        this.scene.start('HangarScene');
      }
    );

    createNeonButton(
      this,
      width / 2 + 165,
      1104,
      305,
      92,
      'MAIN MENU',
      { fill: 0x0a0a0a, fillBottom: 0x000000, stroke: 0x404040, fontSize: '28px', radius: 26 },
      () => {
        if (this.busy) return;
        this.scene.start('MenuScene');
      }
    );
  }

  public update(_time: number, delta: number): void {
    updateStarfield(this, this.stars, delta / 1000, 0.8);
  }
}
