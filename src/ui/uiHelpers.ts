import Phaser from 'phaser';
import { soundEngine } from '../audio/soundEngine';
import { saveManager } from '../state/saveData';

const UI_FONT_FAMILY =
  '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const TEXT_RESOLUTION = 2;

export function createText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  style: Phaser.Types.GameObjects.Text.TextStyle = {}
): Phaser.GameObjects.Text {
  return scene.add.text(x, y, text, {
    fontFamily: UI_FONT_FAMILY,
    resolution: TEXT_RESOLUTION,
    ...style,
  });
}

export interface ButtonStyle {
  fill: number;
  fillBottom?: number;
  stroke: number;
  textColor?: string;
  fontSize?: string;
  radius?: number;
  icon?: string;
  iconScale?: number;
  iconGap?: number;
  adBadge?: boolean;
  subtitle?: string;
}

export interface NeonButtonHandle {
  container: Phaser.GameObjects.Container;
  label: Phaser.GameObjects.Text;
  setEnabled: (enabled: boolean) => void;
  setLabel: (text: string) => void;
  setIcon: (textureKey: string) => void;
  setStyleColors: (fill: number, fillBottom: number, stroke: number) => void;
}

function darkenColor(hex: number, factor = 0.68): number {
  const r = Math.floor(((hex >> 16) & 0xff) * factor);
  const g = Math.floor(((hex >> 8) & 0xff) * factor);
  const b = Math.floor((hex & 0xff) * factor);
  return (r << 16) | (g << 8) | b;
}

export function createNeonButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  style: ButtonStyle,
  onClick: () => void
): NeonButtonHandle {
  const radius = style.radius ?? 28;
  const container = scene.add.container(x, y);

  const bg = scene.add.graphics();
  const drawButtonBg = (fillTop: number, fillBot: number | undefined, stroke: number) => {
    const bot = fillBot ?? darkenColor(fillTop, 0.72);
    bg.clear();
    bg.fillStyle(0x020617, 0.55);
    bg.fillRoundedRect(-width / 2, -height / 2 + 8, width, height, radius);
    bg.lineStyle(10, stroke, 0.14);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
    bg.fillGradientStyle(fillTop, fillTop, bot, bot, 0.98);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
    bg.lineStyle(3, stroke, 0.95);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
    bg.lineStyle(2, 0xffffff, 0.22);
    bg.lineBetween(
      -width / 2 + radius,
      -height / 2 + 3,
      width / 2 - radius,
      -height / 2 + 3
    );
  };
  drawButtonBg(style.fill, style.fillBottom, style.stroke);

  const items: Phaser.GameObjects.GameObject[] = [bg];

  let labelX = 0;
  let iconImage: Phaser.GameObjects.Image | undefined;
  if (style.icon) {
    const iconX = style.iconGap !== undefined ? -style.iconGap : -width / 2 + 48;
    iconImage = scene.add
      .image(iconX, 0, style.icon)
      .setScale(style.iconScale ?? 0.75)
      .setOrigin(0.5);
    items.push(iconImage);
    labelX = style.iconGap !== undefined ? 20 : 14;
  }

  if (style.adBadge) {
    const badgeW = 86;
    const badgeH = 42;
    const badgeX = -width / 2 + 64;
    const badgeBg = scene.add.graphics();
    badgeBg.fillStyle(0xffffff, 0.16);
    badgeBg.fillRoundedRect(badgeX - badgeW / 2, -badgeH / 2, badgeW, badgeH, 12);
    badgeBg.lineStyle(2, 0xffffff, 0.4);
    badgeBg.strokeRoundedRect(badgeX - badgeW / 2, -badgeH / 2, badgeW, badgeH, 12);
    const adIcon = scene.add.image(badgeX - 18, 0, 'icon-ad').setScale(0.5);
    const adTxt = createText(scene, badgeX + 16, 0, 'AD', {
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);
    items.push(badgeBg, adIcon, adTxt);
    labelX = 36;
  }

  const labelY = style.subtitle ? -13 : 0;
  const label = createText(scene, labelX, labelY, text, {
    fontSize: style.fontSize ?? '32px',
    fontStyle: 'bold',
    color: style.textColor ?? '#ffffff',
    align: 'center',
  }).setOrigin(0.5);
  items.push(label);

  if (style.subtitle) {
    const sub = createText(scene, labelX, 20, style.subtitle, {
      fontSize: '20px',
      color: '#e2e8f0',
      align: 'center',
    })
      .setAlpha(0.82)
      .setOrigin(0.5);
    items.push(sub);
  }

  const hitZone = scene.add
    .zone(0, 0, width, height)
    .setInteractive({ useHandCursor: true });
  items.push(hitZone);

  container.add(items);

  let enabled = true;
  let pressedPointerId: number | null = null;

  hitZone.on('pointerover', (pointer: Phaser.Input.Pointer) => {
    if (!enabled || pointer.wasTouch) return;
    scene.tweens.add({
      targets: container,
      scale: 1.025,
      duration: 90,
      ease: 'Quad.easeOut',
    });
  });

  hitZone.on('pointerout', () => {
    pressedPointerId = null;
    scene.tweens.add({
      targets: container,
      scale: 1,
      duration: 90,
      ease: 'Quad.easeOut',
    });
  });

  hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
    if (!enabled) return;
    pressedPointerId = pointer.id;
    container.setScale(0.96);
  });

  hitZone.on('pointerup', (pointer: Phaser.Input.Pointer) => {
    const matchedPress = pressedPointerId === pointer.id;
    pressedPointerId = null;
    container.setScale(1);
    if (!enabled || !matchedPress) return;
    soundEngine.unlock();
    soundEngine.playClick();
    onClick();
  });

  hitZone.on('pointerupoutside', () => {
    pressedPointerId = null;
    container.setScale(1);
  });

  return {
    container,
    label,
    setEnabled(next: boolean) {
      enabled = next;
      container.setAlpha(next ? 1 : 0.42);
      if (next) {
        hitZone.setInteractive({ useHandCursor: true });
      } else {
        hitZone.disableInteractive();
      }
    },
    setLabel(nextText: string) {
      label.setText(nextText);
    },
    setIcon(textureKey: string) {
      iconImage?.setTexture(textureKey);
    },
    setStyleColors(fill: number, fillBottom: number, stroke: number) {
      drawButtonBg(fill, fillBottom, stroke);
    },
  };
}

export function toggleUserSound(): boolean {
  const nextMuted = !saveManager.get().mutedByUser;
  saveManager.get().mutedByUser = nextMuted;
  soundEngine.setUserMuted(nextMuted);
  if (!nextMuted) {
    soundEngine.unlock();
    soundEngine.playClick();
  }
  void saveManager.persist();
  return nextMuted;
}

export function createPanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  strokeColor = 0x38bdf8,
  fillColor = 0x111a33,
  fillAlpha = 0.9,
  radius = 36
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  const bottomColor = darkenColor(fillColor, 0.72);
  // Drop shadow
  g.fillStyle(0x020617, 0.55);
  g.fillRoundedRect(x - width / 2, y - height / 2 + 12, width, height, radius);
  // Subtle ambient rim
  g.lineStyle(10, strokeColor, 0.1);
  g.strokeRoundedRect(x - width / 2, y - height / 2, width, height, radius);
  // Glass gradient fill
  g.fillGradientStyle(fillColor, fillColor, bottomColor, bottomColor, fillAlpha);
  g.fillRoundedRect(x - width / 2, y - height / 2, width, height, radius);
  // Crisp border
  g.lineStyle(2.5, strokeColor, 0.65);
  g.strokeRoundedRect(x - width / 2, y - height / 2, width, height, radius);
  // Specular top sheen
  g.lineStyle(2, 0xffffff, 0.14);
  g.lineBetween(
    x - width / 2 + radius,
    y - height / 2 + 3,
    x + width / 2 - radius,
    y - height / 2 + 3
  );
  return g;
}

export function createPillBadge(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  fillColor: number,
  strokeColor: number,
  textColor = '#f8fafc',
  fontSize = '20px'
): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y);
  const label = createText(scene, 0, 0, text, {
    fontSize,
    fontStyle: 'bold',
    color: textColor,
    letterSpacing: 2,
  }).setOrigin(0.5);

  const w = Math.max(120, label.width + 44);
  const h = 44;
  const g = scene.add.graphics();
  g.fillStyle(fillColor, 0.9);
  g.fillRoundedRect(-w / 2, -h / 2, w, h, 22);
  g.lineStyle(2, strokeColor, 0.8);
  g.strokeRoundedRect(-w / 2, -h / 2, w, h, 22);

  container.add([g, label]);
  return container;
}

export function createSpaceBackdrop(scene: Phaser.Scene): void {
  const { width, height } = scene.scale;
  const bg = scene.add.graphics().setDepth(-20);

  // Deep vertical space gradient
  bg.fillGradientStyle(0x060a18, 0x091128, 0x050814, 0x0a132c, 1);
  bg.fillRect(0, 0, width, height);

  // Soft nebula glow blobs
  bg.fillStyle(0x0ea5e9, 0.08);
  bg.fillCircle(width * 0.82, height * 0.18, 340);
  bg.fillStyle(0x7c3aed, 0.08);
  bg.fillCircle(width * 0.15, height * 0.56, 380);
  bg.fillStyle(0x0284c7, 0.06);
  bg.fillCircle(width * 0.72, height * 0.86, 320);

  // Subtle sci-fi grid lines
  bg.lineStyle(1, 0x1e293b, 0.35);
  for (let gx = 90; gx < width; gx += 150) {
    bg.lineBetween(gx, 0, gx, height);
  }
  for (let gy = 100; gy < height; gy += 160) {
    bg.lineBetween(0, gy, width, gy);
  }
}

export function createStarfield(scene: Phaser.Scene, count = 55): Phaser.GameObjects.Image[] {
  const stars: Phaser.GameObjects.Image[] = [];
  const { width, height } = scene.scale;
  for (let i = 0; i < count; i++) {
    const star = scene.add.image(
      Phaser.Math.Between(0, width),
      Phaser.Math.Between(0, height),
      'star-dot'
    );
    const scale = Phaser.Math.FloatBetween(0.35, 1.15);
    star.setScale(scale);
    star.setAlpha(Phaser.Math.FloatBetween(0.2, 0.85));
    star.setData('speed', Phaser.Math.FloatBetween(36, 140) * scale);
    stars.push(star);
  }
  return stars;
}

export function updateStarfield(
  scene: Phaser.Scene,
  stars: Phaser.GameObjects.Image[],
  dtSeconds: number,
  speedMultiplier = 1
): void {
  const { width, height } = scene.scale;
  for (const star of stars) {
    const spd = (star.getData('speed') as number) * speedMultiplier;
    star.y += spd * dtSeconds;
    if (star.y > height + 12) {
      star.y = -12;
      star.x = Phaser.Math.Between(0, width);
    }
  }
}
