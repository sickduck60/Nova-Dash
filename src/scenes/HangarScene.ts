import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager, UpgradeLevels } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import {
  createNeonButton,
  createPanel,
  createSpaceBackdrop,
  createStarfield,
  createText,
  updateStarfield,
} from '../ui/uiHelpers';

interface UpgradeSpec {
  key: keyof UpgradeLevels;
  title: string;
  desc: string;
  icon: string;
  accent: number;
  maxLevel: number;
  baseCost: number;
  costStep: number;
}

const UPGRADE_SPECS: UpgradeSpec[] = [
  {
    key: 'hull',
    title: 'Hull Shield',
    desc: '+1 Max Shield Hit per run',
    icon: 'icon-shield',
    accent: 0x38bdf8,
    maxLevel: 4,
    baseCost: 60,
    costStep: 70,
  },
  {
    key: 'fireRate',
    title: 'Pulse Cannon',
    desc: 'Faster plasma fire rate',
    icon: 'icon-bolt',
    accent: 0x22d3ee,
    maxLevel: 5,
    baseCost: 50,
    costStep: 60,
  },
  {
    key: 'magnet',
    title: 'Star Magnet',
    desc: 'Wider coin pickup radius',
    icon: 'icon-magnet',
    accent: 0xf472b6,
    maxLevel: 4,
    baseCost: 45,
    costStep: 55,
  },
  {
    key: 'spread',
    title: 'Multi-Barrel',
    desc: 'Add twin / triple blasters',
    icon: 'icon-barrel',
    accent: 0xa855f7,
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

    createSpaceBackdrop(this);
    this.stars = createStarfield(this, 45);

    // Header
    createText(this, width / 2, 86, 'SHIP HANGAR', {
      fontSize: '56px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(0.5);

    // Coin pill badge
    createPanel(this, width / 2, 168, 330, 68, 0xfacc15, 0x1e293b, 0.92, 34);
    this.add.image(width / 2 - 105, 168, 'coin').setScale(0.9);
    this.coinsText = createText(this, width / 2 + 16, 168, `${save.coins} COINS`, {
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#fde047',
    }).setOrigin(0.5);

    this.statusText = createText(
      this,
      width / 2,
      230,
      'Upgrade ship systems with Star Coins earned in battle',
      {
        fontSize: '22px',
        color: '#94a3b8',
      }
    ).setOrigin(0.5);

    UPGRADE_SPECS.forEach((spec, idx) => {
      const cardY = 382 + idx * 206;
      this.renderUpgradeRow(spec, cardY);
    });

    // Strictly Opt-In Rewarded Ad placement (player chooses to watch for +100 Coins)
    const adBtn = createNeonButton(
      this,
      width / 2,
      1236,
      780,
      118,
      'SUPPLY DROP: +100 COINS',
      {
        fill: 0x7c3aed,
        fillBottom: 0x5b21b6,
        stroke: 0xd8b4fe,
        fontSize: '30px',
        radius: 30,
        adBadge: true,
        subtitle: 'Optional video reward • Never required',
      },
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
          this.coinsText.setText(`${saveManager.get().coins} COINS`);
          this.statusText.setText('+100 Star Coins added!');
          this.scene.restart();
        } else if (result.reason === 'not_earned') {
          this.statusText.setText('Ad skipped — earn coins in sectors anytime!');
        } else {
          this.statusText.setText('Ad unavailable right now — earn coins in sectors!');
        }
      }
    );

    // Always provide a clear way to keep playing without watching an ad
    createNeonButton(
      this,
      width / 2,
      height - 118,
      480,
      94,
      'BACK TO MENU',
      { fill: 0x1e293b, fillBottom: 0x0f172a, stroke: 0x38bdf8, fontSize: '30px', radius: 28 },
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

    createPanel(this, width / 2, y, 784, 178, spec.accent, 0x111a33, 0.92, 30);

    // Icon badge
    const iconBg = this.add.graphics();
    iconBg.fillStyle(spec.accent, 0.14);
    iconBg.fillRoundedRect(88, y - 48, 96, 96, 24);
    iconBg.lineStyle(2, spec.accent, 0.45);
    iconBg.strokeRoundedRect(88, y - 48, 96, 96, 24);
    this.add.image(136, y, spec.icon).setScale(1.05);

    createText(this, 212, y - 44, spec.title, {
      fontSize: '32px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(0, 0.5);

    createText(this, 212, y + 2, spec.desc, {
      fontSize: '22px',
      color: '#94a3b8',
    }).setOrigin(0, 0.5);

    // Segmented progress bar
    for (let i = 0; i < spec.maxLevel; i++) {
      const filled = i < level;
      this.add
        .rectangle(236 + i * 44, y + 48, 36, 12, filled ? spec.accent : 0x1e293b)
        .setStrokeStyle(1.5, filled ? spec.accent : 0x334155);
    }

    const canAfford = !isMax && save.coins >= cost;
    const btn = createNeonButton(
      this,
      714,
      y,
      204,
      92,
      isMax ? 'MAXED' : `${cost} C`,
      {
        fill: isMax ? 0x1e293b : canAfford ? 0x0ea5e9 : 0x1e293b,
        fillBottom: isMax ? 0x0f172a : canAfford ? 0x0369a1 : 0x0f172a,
        stroke: isMax ? 0x475569 : canAfford ? 0x7dd3fc : 0x475569,
        fontSize: '28px',
        radius: 24,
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
