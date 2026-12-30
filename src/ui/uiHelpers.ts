import Phaser from 'phaser';
import { soundEngine } from '../audio/soundEngine';

const UI_FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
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
  stroke: number;
  textColor?: string;
  fontSize?: string;
  radius?: number;
}

export interface NeonButtonHandle {
  container: Phaser.GameObjects.Container;
  label: Phaser.GameObjects.Text;
  setEnabled: (enabled: boolean) => void;
  setLabel: (text: string) => void;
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
  bg.fillStyle(style.fill, 0.95);
  bg.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
  bg.lineStyle(4, style.stroke, 1);
  bg.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);

  const label = createText(scene, 0, 0, text, {
    fontSize: style.fontSize ?? '34px',
    fontStyle: 'bold',
    color: style.textColor ?? '#ffffff',
    align: 'center',
  }).setOrigin(0.5);

  const hitZone = scene.add
    .zone(0, 0, width, height)
    .setInteractive({ useHandCursor: true });

  container.add([bg, label, hitZone]);

  let enabled = true;
  let pressedPointerId: number | null = null;

  hitZone.on('pointerover', (pointer: Phaser.Input.Pointer) => {
    if (!enabled || pointer.wasTouch) return;
    scene.tweens.add({
      targets: container,
      scale: 1.03,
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
      container.setAlpha(next ? 1 : 0.45);
      if (next) {
        hitZone.setInteractive({ useHandCursor: true });
      } else {
        hitZone.disableInteractive();
      }
    },
    setLabel(nextText: string) {
      label.setText(nextText);
    },
  };
}

export function createPanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  strokeColor = 0x38bdf8,
  fillColor = 0x0f172a,
  fillAlpha = 0.92
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(fillColor, fillAlpha);
  g.fillRoundedRect(x - width / 2, y - height / 2, width, height, 36);
  g.lineStyle(4, strokeColor, 0.75);
  g.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 36);
  return g;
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
