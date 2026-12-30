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
    this.stars = createStarfield(this, 50);

    createPanel(this, width / 2, height / 2, 740, 980, 0x22c55e, 0x0f172a, 0.94);

    createText(this, width / 2, 400, `SECTOR ${this.sector} CLEARED!`, {
      fontSize: '54px',
      fontStyle: 'bold',
      color: '#4ade80',
    }).setOrigin(0.5);

    createText(this, width / 2, 492, `SCORE: ${this.score}`, {
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(0.5);

    const coinsLabel = createText(
      this,
      width / 2,
      572,
      `COINS EARNED: +${this.coinsEarned}`,
      {
        fontSize: '36px',
        fontStyle: 'bold',
        color: '#facc15',
      }
    ).setOrigin(0.5);

    const statusText = createText(
      this,
      width / 2,
      652,
      'Natural Break: Claim bonus or continue',
      {
        fontSize: '24px',
        color: '#94a3b8',
        align: 'center',
      }
    ).setOrigin(0.5);

    // Strictly Opt-In Rewarded Ad: 2X Sector Coins
    const doubleBtn = createNeonButton(
      this,
      width / 2,
      784,
      620,
      108,
      `WATCH AD: 2X COINS (+${this.coinsEarned})`,
      { fill: 0x7c3aed, stroke: 0xd8b4fe, fontSize: '30px' },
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
          coinsLabel.setText(`COINS EARNED: +${this.coinsEarned * 2} (2X!)`);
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
      936,
      620,
      112,
      `NEXT SECTOR (${this.sector + 1})`,
      { fill: 0x0284c7, stroke: 0x7dd3fc, fontSize: '36px' },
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
      width / 2 - 160,
      1084,
      292,
      88,
      'HANGAR',
      { fill: 0x1e293b, stroke: 0xa855f7, fontSize: '28px' },
      () => {
        if (this.busy) return;
        this.scene.start('HangarScene');
      }
    );

    createNeonButton(
      this,
      width / 2 + 160,
      1084,
      292,
      88,
      'MAIN MENU',
      { fill: 0x1e293b, stroke: 0x64748b, fontSize: '28px' },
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
