import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager, UpgradeLevels } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import {
  createNeonButton,
  createPanel,
  createStarfield,
  updateStarfield,
} from '../ui/uiHelpers';

interface UpgradeSpec {
  key: keyof UpgradeLevels;
  title: string;
  desc: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
}

const UPGRADE_SPECS: UpgradeSpec[] = [
  {
    key: 'hull',
    title: 'Hull Shield',
    desc: '+1 Max Shield Hit per run',
    maxLevel: 4,
    baseCost: 60,
    costStep: 70,
  },
  {
    key: 'fireRate',
    title: 'Pulse Cannon',
    desc: 'Faster plasma fire rate',
    maxLevel: 5,
    baseCost: 50,
    costStep: 60,
  },
  {
    key: 'magnet',
    title: 'Star Magnet',
    desc: 'Wider coin pickup radius',
    maxLevel: 4,
    baseCost: 45,
    costStep: 55,
  },
  {
    key: 'spread',
    title: 'Multi-Barrel',
    desc: 'Add twin / triple blasters',
    maxLevel: 2,
    baseCost: 150,
    costStep: 200,
  },
];

export class HangarScene extends Phaser.Scene {
  private stars: Phaser.GameObjects.Image[] = [];
  private coinsText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private adBusy = false;

  constructor() {
    super({ key: 'HangarScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    const save = saveManager.get();

    this.stars = createStarfield(this, 45);

    this.add
      .text(width / 2, 48, 'SHIP HANGAR', {
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5);

    this.coinsText = this.add
      .text(width / 2, 86, `STAR COINS: ${save.coins}`, {
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#facc15',
      })
      .setOrigin(0.5);

    this.statusText = this.add
      .text(width / 2, 114, 'Upgrade with coins earned in battle', {
        fontSize: '12px',
        color: '#94a3b8',
      })
      .setOrigin(0.5);

    UPGRADE_SPECS.forEach((spec, idx) => {
      const cardY = 195 + idx * 104;
      this.renderUpgradeRow(spec, cardY);
    });

    // Strictly Opt-In Rewarded Ad placement (player chooses to watch for +100 Coins)
    const adBtn = createNeonButton(
      this,
      width / 2,
      628,
      360,
      52,
      'WATCH AD: +100 STAR COINS',
      { fill: 0x7c3aed, stroke: 0xd8b4fe, fontSize: '16px' },
      async () => {
        if (this.adBusy) return;
        this.adBusy = true;
        adBtn.setEnabled(false);
        this.statusText.setText('Requesting optional rewarded ad...');

        const result = await ytPlayables.requestRewardedAd(
          'hangar-100-coins-v1',
          'Supply Drop: +100 Star Coins'
        );

        this.adBusy = false;
        adBtn.setEnabled(true);

        if (result.rewarded) {
          saveManager.get().coins += 100;
          await saveManager.persist();
          soundEngine.playRewardEarned();
          this.coinsText.setText(`STAR COINS: ${saveManager.get().coins}`);
          this.statusText.setText('+100 Star Coins added! (Reward Earned)');
          this.scene.restart();
        } else if (result.reason === 'not_earned') {
          this.statusText.setText('Ad skipped — no coins granted. Keep playing anytime!');
        } else {
          this.statusText.setText('Ad unavailable right now — earn coins in sectors!');
        }
      }
    );

    // Always provide a clear way to keep playing without watching an ad
    createNeonButton(
      this,
      width / 2,
      height - 62,
      260,
      48,
      'BACK TO MENU',
      { fill: 0x0f172a, stroke: 0x38bdf8, fontSize: '16px' },
      () => {
        this.scene.start('MenuScene');
      }
    );
  }

  private renderUpgradeRow(spec: UpgradeSpec, y: number): void {
    const { width } = this.scale;
    const save = saveManager.get();
    const level = save.upgrades[spec.key];
    const isMax = level >= spec.maxLevel;
    const cost = spec.baseCost + level * spec.costStep;

    createPanel(this, width / 2, y, 390, 88, 0x334155, 0x0f172a, 0.9);

    this.add
      .text(52, y - 22, `${spec.title} (Lv ${level}/${spec.maxLevel})`, {
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0, 0.5);

    this.add
      .text(52, y + 6, spec.desc, {
        fontSize: '12px',
        color: '#94a3b8',
      })
      .setOrigin(0, 0.5);

    // Level pips
    for (let i = 0; i < spec.maxLevel; i++) {
      const pipColor = i < level ? 0x38bdf8 : 0x334155;
      this.add.rectangle(58 + i * 16, y + 26, 12, 5, pipColor);
    }

    const canAfford = !isMax && save.coins >= cost;
    const btn = createNeonButton(
      this,
      348,
      y,
      104,
      44,
      isMax ? 'MAX' : `${cost} C`,
      {
        fill: isMax ? 0x1e293b : canAfford ? 0x0284c7 : 0x1e293b,
        stroke: isMax ? 0x475569 : canAfford ? 0x7dd3fc : 0x475569,
        fontSize: '14px',
      },
      () => {
        const current = saveManager.get();
        const curLevel = current.upgrades[spec.key];
        const curCost = spec.baseCost + curLevel * spec.costStep;
        if (curLevel >= spec.maxLevel || current.coins < curCost) return;

        current.coins -= curCost;
        current.upgrades[spec.key] = curLevel + 1;
        soundEngine.playRewardEarned();
        void saveManager.persist();
        this.scene.restart();
      }
    );

    if (isMax || !canAfford) {
      btn.setEnabled(false);
    }
  }

  public update(_time: number, delta: number): void {
    updateStarfield(this, this.stars, delta / 1000, 0.6);
  }
}
