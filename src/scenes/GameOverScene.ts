import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { createNeonButton, createPanel } from '../ui/uiHelpers';

export interface GameOverData {
  sector: number;
  score: number;
  coinsEarned: number;
  canRevive: boolean;
}

export class GameOverScene extends Phaser.Scene {
  private sector = 1;
  private score = 0;
  private coinsEarned = 0;
  private canRevive = false;
  private busy = false;
  private savedRunCoins = false;

  constructor() {
    super({ key: 'GameOverScene' });
  }

  public init(data: GameOverData): void {
    this.sector = data.sector;
    this.score = data.score;
    this.coinsEarned = data.coinsEarned;
    this.canRevive = data.canRevive;
    this.busy = false;
    this.savedRunCoins = false;
  }

  public create(): void {
    const { width, height } = this.scale;

    this.add.rectangle(width / 2, height / 2, width, height, 0x050814, 0.78);
    createPanel(this, width / 2, height / 2, 366, 470, 0xf43f5e, 0x0f172a, 0.96);

    this.add
      .text(width / 2, 205, 'SHIELD DEPLETED', {
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#fb7185',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 248, `SECTOR ${this.sector}  •  SCORE ${this.score}`, {
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 278, `COINS THIS RUN: +${this.coinsEarned}`, {
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#facc15',
      })
      .setOrigin(0.5);

    const statusText = this.add
      .text(width / 2, 316, 'Choose to revive or continue without ads', {
        fontSize: '12px',
        color: '#94a3b8',
        align: 'center',
      })
      .setOrigin(0.5);

    let nextY = 376;

    // Strictly Opt-In Rewarded Ad: Second Chance Revive (1 per run)
    if (this.canRevive) {
      const reviveBtn = createNeonButton(
        this,
        width / 2,
        nextY,
        308,
        54,
        'WATCH AD: REVIVE + FULL SHIELD',
        { fill: 0x16a34a, stroke: 0x86efac, fontSize: '15px' },
        async () => {
          if (this.busy) return;
          this.busy = true;
          reviveBtn.setEnabled(false);
          statusText.setText('Requesting optional rewarded ad...');

          const res = await ytPlayables.requestRewardedAd(
            'revive-second-chance-v1',
            'Second Chance: Full Shield Revive'
          );

          this.busy = false;

          if (res.rewarded) {
            const gameScene = this.scene.get('GameScene');
            this.scene.stop();
            gameScene.events.emit('revive-player');
          } else {
            reviveBtn.setEnabled(true);
            statusText.setText('Ad not completed — play again or return to menu.');
          }
        }
      );
      nextY += 70;
    }

    // Always provide a clear way to keep playing without watching a rewarded ad
    const retryBtn = createNeonButton(
      this,
      width / 2,
      nextY,
      308,
      54,
      'PLAY AGAIN',
      { fill: 0x0284c7, stroke: 0x7dd3fc, fontSize: '18px' },
      async () => {
        if (this.busy) return;
        this.busy = true;
        retryBtn.setEnabled(false);
        await this.commitRunResults();
        statusText.setText('Starting new run...');

        await ytPlayables.requestInterstitialAd('game-over-restart');

        this.scene.stop('GameScene');
        this.scene.start('GameScene', {
          sector: this.sector,
          score: 0,
          revivedThisRun: false,
        });
      }
    );

    createNeonButton(
      this,
      width / 2,
      nextY + 66,
      240,
      44,
      'MAIN MENU',
      { fill: 0x1e293b, stroke: 0x64748b, fontSize: '15px' },
      async () => {
        if (this.busy) return;
        this.busy = true;
        await this.commitRunResults();
        this.scene.stop('GameScene');
        this.scene.start('MenuScene');
      }
    );
  }

  private async commitRunResults(): Promise<void> {
    if (this.savedRunCoins) return;
    this.savedRunCoins = true;

    const save = saveManager.get();
    save.coins += this.coinsEarned;
    if (this.score > save.highScore) {
      save.highScore = this.score;
    }
    if (this.sector > save.highestSector) {
      save.highestSector = this.sector;
    }

    await saveManager.persist();
    await ytPlayables.sendScore(this.score);
  }
}
