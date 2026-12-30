import { ytPlayables } from '../sdk/ytPlayables';
import {
  getUpgradeCost,
  saveManager,
  UPGRADE_SPECS,
  UpgradeSpec,
} from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import { i18n } from '../i18n/translations';
import {
  CanvasGameEngine,
  GAME_WIDTH,
  GamePointer,
  GameScene,
} from '../engine/gameEngine';
import {
  ButtonGroup,
  CanvasButton,
  createStarfield,
  drawPanel,
  drawText,
  drawUiIcon,
  hexToCss,
  IconKind,
  Star,
  updateAndDrawSpace,
} from '../ui/canvasUi';

export class HangarScene implements GameScene {
  private stars: Star[] = [];
  private buttons = new ButtonGroup();
  private adBtn!: CanvasButton;
  private statusText = '';
  private adBusy = false;
  private dt = 0;

  constructor(private engine: CanvasGameEngine) {}

  public onEnter(): void {
    this.stars = createStarfield(45);
    this.statusText = i18n.t('hangarSubtitle');
    this.adBusy = false;
    this.rebuildButtons();
  }

  private rebuildButtons(): void {
    this.buttons.clear();
    const save = saveManager.get();

    this.buttons.add({
      x: 86,
      y: 86,
      w: 76,
      h: 76,
      label: '',
      fill: 0x000000,
      stroke: 0x525252,
      shape: 'circle',
      icon: 'back',
      iconScale: 0.75,
      onClick: () => {
        if (!this.adBusy) this.engine.start('MenuScene');
      },
    });

    UPGRADE_SPECS.forEach((spec, idx) => {
      const y = 338 + idx * 218;
      const level = save.upgrades[spec.key];
      const isMax = level >= spec.maxLevel;
      const cost = getUpgradeCost(spec, level);
      const canAfford = !isMax && save.coins >= cost;

      this.buttons.add({
        x: 714,
        y,
        w: 204,
        h: 94,
        label: isMax ? i18n.t('maxed') : `${cost}`,
        fill: isMax ? 0x141414 : canAfford ? 0x1c1c1c : 0x0a0a0a,
        fillBottom: isMax ? 0x050505 : 0x000000,
        stroke: isMax ? 0x404040 : canAfford ? 0xffffff : 0x404040,
        fontSize: 30,
        radius: 24,
        icon: isMax ? undefined : 'coin',
        iconScale: 0.72,
        iconGap: 42,
        enabled: canAfford,
        onClick: () => {
          const current = saveManager.get();
          const curLevel = current.upgrades[spec.key];
          const curCost = getUpgradeCost(spec, curLevel);
          if (curLevel >= spec.maxLevel || current.coins < curCost) return;

          current.coins -= curCost;
          current.upgrades[spec.key] = curLevel + 1;
          soundEngine.playRewardEarned();
          void saveManager.persist();
          this.rebuildButtons();
        },
      });
    });

    this.adBtn = this.buttons.add({
      x: GAME_WIDTH / 2,
      y: 1268,
      w: 784,
      h: 124,
      label: i18n.t('supplyDrop'),
      fill: 0x7c3aed,
      fillBottom: 0x5b21b6,
      stroke: 0xd8b4fe,
      fontSize: 30,
      radius: 30,
      adBadge: true,
      subtitle: i18n.t('optionalVideoNeverReq'),
      onClick: async () => {
        if (this.adBusy) return;
        this.adBusy = true;
        this.adBtn.enabled = false;
        this.statusText = i18n.t('requestingAd');

        const result = await ytPlayables.requestRewardedAd(
          'hangar-100-coins-v1',
          i18n.t('simSupplyTitle')
        );

        this.adBusy = false;
        this.adBtn.enabled = true;

        if (result.rewarded) {
          saveManager.get().coins += 100;
          await saveManager.persist();
          soundEngine.playRewardEarned();
          this.statusText = i18n.t('coinsAdded');
          this.rebuildButtons();
        } else if (result.reason === 'not_earned') {
          this.statusText = i18n.t('adSkippedHangar');
        } else {
          this.statusText = i18n.t('adUnavailableHangar');
        }
      },
    });
  }

  public onPointerDown(p: GamePointer): void {
    this.buttons.handlePointerDown(p);
  }

  public onPointerMove(p: GamePointer): void {
    this.buttons.handlePointerMove(p);
  }

  public onPointerUp(p: GamePointer): void {
    this.buttons.handlePointerUp(p);
  }

  public update(dt: number): void {
    this.dt = dt;
  }

  public render(ctx: CanvasRenderingContext2D): void {
    const save = saveManager.get();
    updateAndDrawSpace(ctx, this.stars, this.dt, 0.6);

    drawText(ctx, i18n.t('hangarTitle'), GAME_WIDTH / 2, 86, {
      size: 44,
      color: '#ffffff',
      maxWidth: 340,
    });

    drawPanel(ctx, GAME_WIDTH - 150, 86, 224, 68, 0xfacc15, 0x050505, 0.95, 34);
    drawUiIcon(ctx, 'coin', GAME_WIDTH - 216, 86, 0.78);
    drawText(ctx, `${save.coins}`, GAME_WIDTH - 122, 86, {
      size: 30,
      color: '#fde047',
    });

    drawText(ctx, this.statusText, GAME_WIDTH / 2, 176, {
      size: 22,
      weight: 'normal',
      color: '#a3a3a3',
      maxWidth: 780,
    });

    UPGRADE_SPECS.forEach((spec, idx) => {
      this.drawUpgradeCard(ctx, spec, 338 + idx * 218);
    });

    this.buttons.draw(ctx);
  }

  private drawUpgradeCard(ctx: CanvasRenderingContext2D, spec: UpgradeSpec, y: number): void {
    const save = saveManager.get();
    const level = save.upgrades[spec.key];
    const isMax = level >= spec.maxLevel;
    const cost = getUpgradeCost(spec, level);
    const canAfford = !isMax && save.coins >= cost;
    const deficit = Math.max(0, cost - save.coins);

    drawPanel(ctx, GAME_WIDTH / 2, y, 784, 188, spec.accent, 0x050505, 0.95, 30);

    ctx.save();
    ctx.fillStyle = hexToCss(spec.accent, 0.14);
    ctx.beginPath();
    ctx.roundRect(88, y - 48, 96, 96, 24);
    ctx.fill();
    ctx.strokeStyle = hexToCss(spec.accent, 0.55);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    drawUiIcon(ctx, spec.icon as IconKind, 136, y, 1.05);

    drawText(ctx, i18n.t(spec.titleKey), 212, y - 48, {
      size: 32,
      color: '#ffffff',
      align: 'left',
      maxWidth: 380,
    });
    drawText(ctx, i18n.t(spec.descKey), 212, y - 4, {
      size: 22,
      weight: 'normal',
      color: '#a3a3a3',
      align: 'left',
      maxWidth: 380,
    });

    for (let i = 0; i < spec.maxLevel; i++) {
      const filled = i < level;
      ctx.fillStyle = filled ? hexToCss(spec.accent) : '#1f1f1f';
      ctx.fillRect(214 + i * 44, y + 39, 36, 14);
      ctx.strokeStyle = filled ? '#ffffff' : '#525252';
      ctx.lineWidth = 2;
      ctx.strokeRect(214 + i * 44, y + 39, 36, 14);
    }

    if (!isMax && !canAfford) {
      drawText(
        ctx,
        i18n.t('needMore', { n: deficit }),
        212 + spec.maxLevel * 44 + 14,
        y + 46,
        {
          size: 18,
          color: '#fbbf24',
          align: 'left',
          maxWidth: 180,
        }
      );
    }
  }
}
