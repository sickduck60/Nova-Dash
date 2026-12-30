import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import {
  getUpgradeCost,
  saveManager,
  UPGRADE_SPECS,
  UpgradeSpec,
} from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import {
  createNeonButton,
  createPanel,
  createSpaceBackdrop,
  createStarfield,
  createText,
  updateStarfield,
} from '../ui/uiHelpers';

export class HangarScene extends Phaser.Scene {
  private stars: Phaser.GameObjects.Image[] = [];
  private coinsText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private adBusy = false;

  constructor() {
    super({ key: 'HangarScene' });
  }

  public create(): void {
    const { width } = this.scale;
    const save = saveManager.get();

    createSpaceBackdrop(this);
    this.stars = createStarfield(this, 45);

    // Top Pinned Navigation Bar: Back Arrow (left), Title (center), Coin Pill (right)
    this.createTopBackButton(86, 86);

    createText(this, width / 2, 86, 'HANGAR', {
      fontSize: '46px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(0.5);

    createPanel(this, width - 150, 86, 224, 68, 0xfacc15, 0x050505, 0.95, 34);
    this.add.image(width - 216, 86, 'coin').setScale(0.85);
    this.coinsText = createText(this, width - 122, 86, `${save.coins}`, {
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#fde047',
    }).setOrigin(0.5);

    this.statusText = createText(
      this,
      width / 2,
      176,
      'Upgrade ship systems with Star Coins',
      {
        fontSize: '22px',
        color: '#94a3b8',
      }
    ).setOrigin(0.5);

    UPGRADE_SPECS.forEach((spec, idx) => {
      const cardY = 338 + idx * 218;
      this.renderUpgradeRow(spec, cardY);
    });

    // Strictly Opt-In Rewarded Ad placement (player chooses to watch for +100 Coins)
    const adBtn = createNeonButton(
      this,
      width / 2,
      1268,
      784,
      124,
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
          this.coinsText.setText(`${saveManager.get().coins}`);
          this.statusText.setText('+100 Star Coins added!');
          this.scene.restart();
        } else if (result.reason === 'not_earned') {
          this.statusText.setText('Ad skipped — earn coins in sectors anytime!');
        } else {
          this.statusText.setText('Ad unavailable right now — earn coins in sectors!');
        }
      }
    );
  }

  private createTopBackButton(x: number, y: number): void {
    const bg = this.add
      .circle(x, y, 38, 0x000000, 0.95)
      .setStrokeStyle(2.5, 0x525252, 0.85);
    const icon = this.add.image(x, y, 'icon-back').setScale(0.75);
    const zone = this.add.zone(x, y, 96, 96).setInteractive({ useHandCursor: true });

    let pressedId: number | null = null;
    zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pressedId = pointer.id;
      bg.setScale(0.92);
      icon.setScale(0.68);
    });
    zone.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const matched = pressedId === pointer.id;
      pressedId = null;
      bg.setScale(1);
      icon.setScale(0.75);
      if (!matched) return;
      soundEngine.unlock();
      soundEngine.playClick();
      this.scene.start('MenuScene');
    });
    zone.on('pointerout', () => {
      pressedId = null;
      bg.setScale(1);
      icon.setScale(0.75);
    });
  }

  private renderUpgradeRow(spec: UpgradeSpec, y: number): void {
    const { width } = this.scale;
    const save = saveManager.get();
    const level = save.upgrades[spec.key];
    const isMax = level >= spec.maxLevel;
    const cost = getUpgradeCost(spec, level);
    const canAfford = !isMax && save.coins >= cost;
    const deficit = Math.max(0, cost - save.coins);

    createPanel(this, width / 2, y, 784, 188, spec.accent, 0x050505, 0.95, 30);

    // Icon badge
    const iconBg = this.add.graphics();
    iconBg.fillStyle(spec.accent, 0.14);
    iconBg.fillRoundedRect(88, y - 48, 96, 96, 24);
    iconBg.lineStyle(2, spec.accent, 0.55);
    iconBg.strokeRoundedRect(88, y - 48, 96, 96, 24);
    this.add.image(136, y, spec.icon).setScale(1.05);

    createText(this, 212, y - 48, spec.title, {
      fontSize: '32px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0, 0.5);

    createText(this, 212, y - 4, spec.desc, {
      fontSize: '22px',
      color: '#a3a3a3',
    }).setOrigin(0, 0.5);

    // High-contrast segmented level progress bar
    for (let i = 0; i < spec.maxLevel; i++) {
      const filled = i < level;
      this.add
        .rectangle(232 + i * 44, y + 46, 36, 14, filled ? spec.accent : 0x1f1f1f)
        .setStrokeStyle(2, filled ? 0xffffff : 0x525252);
    }

    // Affordability hint for locked purchases
    if (!isMax && !canAfford) {
      createText(this, 212 + spec.maxLevel * 44 + 14, y + 46, `Need ${deficit} more`, {
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#fbbf24',
      }).setOrigin(0, 0.5);
    }

    // Buy button with gold coin icon instead of "C" text
    const btn = createNeonButton(
      this,
      714,
      y,
      204,
      94,
      isMax ? 'MAXED' : `${cost}`,
      {
        fill: isMax ? 0x141414 : canAfford ? 0x1c1c1c : 0x0a0a0a,
        fillBottom: isMax ? 0x050505 : canAfford ? 0x000000 : 0x000000,
        stroke: isMax ? 0x404040 : canAfford ? 0xffffff : 0x404040,
        fontSize: '30px',
        radius: 24,
        icon: isMax ? undefined : 'coin',
        iconScale: 0.78,
        iconGap: 42,
      },
      () => {
        const current = saveManager.get();
        const curLevel = current.upgrades[spec.key];
        const curCost = getUpgradeCost(spec, curLevel);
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
