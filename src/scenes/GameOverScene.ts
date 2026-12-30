import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { createNeonButton, createPanel, createPillBadge, createText } from '../ui/uiHelpers';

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

    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.86);
    createPanel(this, width / 2, height / 2, 756, 980, 0xf43f5e, 0x050505, 0.98, 40);

    createPillBadge(this, width / 2, 376, `SECTOR ${this.sector}`, 0x2a040f, 0xfb7185, '#fda4af', '20px');

    createText(this, width / 2, 452, 'SHIELD DEPLETED', {
      fontSize: '54px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    // 2-Column Run Summary
    createPanel(this, width / 2 - 165, 578, 300, 144, 0x525252, 0x000000, 0.96, 26);
    createText(this, width / 2 - 165, 544, 'SCORE', {
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#a3a3a3',
      letterSpacing: 2,
    }).setOrigin(0.5);
    createText(this, width / 2 - 165, 598, `${this.score}`, {
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    createPanel(this, width / 2 + 165, 578, 300, 144, 0xfacc15, 0x000000, 0.96, 26);
    createText(this, width / 2 + 165, 544, 'COINS', {
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#94a3b8',
      letterSpacing: 2,
    }).setOrigin(0.5);
    createText(this, width / 2 + 165, 598, `+${this.coinsEarned}`, {
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#facc15',
    }).setOrigin(0.5);

    const statusText = createText(
      this,
      width / 2,
      686,
      'Revive with a video or jump right back in',
      {
        fontSize: '22px',
        color: '#94a3b8',
        align: 'center',
      }
    ).setOrigin(0.5);

    let nextY = 794;

    // Strictly Opt-In Rewarded Ad: Second Chance Revive (1 per run)
    if (this.canRevive) {
      const reviveBtn = createNeonButton(
        this,
        width / 2,
        nextY,
        636,
        118,
        'REVIVE + FULL SHIELD',
        {
          fill: 0x16a34a,
          fillBottom: 0x15803d,
          stroke: 0x86efac,
          fontSize: '30px',
          radius: 30,
          adBadge: true,
          subtitle: 'Second chance • Continue right here',
        },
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
      nextY += 144;
    }

    // Always provide a clear way to keep playing without watching a rewarded ad
    const retryBtn = createNeonButton(
      this,
      width / 2,
      nextY,
      636,
      114,
      'PLAY AGAIN',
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
      nextY + 138,
      460,
      90,
      'MAIN MENU',
      { fill: 0x0a0a0a, fillBottom: 0x000000, stroke: 0x404040, fontSize: '28px', radius: 26 },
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
