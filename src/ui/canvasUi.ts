import { soundEngine } from '../audio/soundEngine';
import { GAME_HEIGHT, GAME_WIDTH, GamePointer } from '../engine/gameEngine';
import { saveManager } from '../state/saveData';

export const UI_FONT =
  '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  speed: number;
}

export function createStarfield(count = 60): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    const radius = 1.4 + Math.random() * 2.8;
    stars.push({
      x: Math.random() * GAME_WIDTH,
      y: Math.random() * GAME_HEIGHT,
      radius,
      alpha: 0.2 + Math.random() * 0.65,
      speed: (36 + Math.random() * 105) * (radius / 3),
    });
  }
  return stars;
}

export function updateAndDrawSpace(
  ctx: CanvasRenderingContext2D,
  stars: Star[],
  dt: number,
  speedMultiplier = 1
): void {
  // Pure black AMOLED backdrop
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle neutral hairline grid
  ctx.strokeStyle = 'rgba(23, 23, 23, 0.75)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = 90; gx < GAME_WIDTH; gx += 150) {
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, GAME_HEIGHT);
  }
  for (let gy = 100; gy < GAME_HEIGHT; gy += 160) {
    ctx.moveTo(0, gy);
    ctx.lineTo(GAME_WIDTH, gy);
  }
  ctx.stroke();

  // Stars
  for (const s of stars) {
    s.y += s.speed * speedMultiplier * dt;
    if (s.y > GAME_HEIGHT + 12) {
      s.y = -12;
      s.x = Math.random() * GAME_WIDTH;
    }
    ctx.globalAlpha = s.alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function hexToCss(hex: number, alpha = 1): string {
  const r = (hex >> 16) & 0xff;
  const g = (hex >> 8) & 0xff;
  const b = hex & 0xff;
  return alpha >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha})`;
}

function darkenHex(hex: number, factor = 0.45): number {
  const r = Math.floor(((hex >> 16) & 0xff) * factor);
  const g = Math.floor(((hex >> 8) & 0xff) * factor);
  const b = Math.floor((hex & 0xff) * factor);
  return (r << 16) | (g << 8) | b;
}

export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    size: number;
    weight?: 'bold' | 'normal' | '700' | '800';
    color?: string;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
    strokeColor?: string;
    strokeWidth?: number;
    alpha?: number;
    maxWidth?: number;
  }
): void {
  ctx.save();
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  ctx.font = `${opts.weight ?? 'bold'} ${opts.size}px ${UI_FONT}`;
  ctx.textAlign = opts.align ?? 'center';
  ctx.textBaseline = opts.baseline ?? 'middle';
  if (opts.strokeColor && opts.strokeWidth) {
    ctx.strokeStyle = opts.strokeColor;
    ctx.lineWidth = opts.strokeWidth;
    ctx.lineJoin = 'round';
    ctx.strokeText(text, x, y, opts.maxWidth);
  }
  ctx.fillStyle = opts.color ?? '#ffffff';
  ctx.fillText(text, x, y, opts.maxWidth);
  ctx.restore();
}

export function drawPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  strokeColor = 0x525252,
  fillColor = 0x050505,
  fillAlpha = 0.94,
  radius = 36
): void {
  const left = x - width / 2;
  const top = y - height / 2;

  ctx.save();
  // Drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.beginPath();
  ctx.roundRect(left, top + 12, width, height, radius);
  ctx.fill();

  // Subtle ambient rim
  ctx.strokeStyle = hexToCss(strokeColor, 0.08);
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, radius);
  ctx.stroke();

  // Pure black glass gradient fill
  const grad = ctx.createLinearGradient(0, top, 0, top + height);
  grad.addColorStop(0, hexToCss(fillColor, fillAlpha));
  grad.addColorStop(1, hexToCss(darkenHex(fillColor, 0.45), fillAlpha));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, radius);
  ctx.fill();

  // Crisp border
  ctx.strokeStyle = hexToCss(strokeColor, 0.72);
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Top specular highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left + radius, top + 3);
  ctx.lineTo(left + width - radius, top + 3);
  ctx.stroke();
  ctx.restore();
}

export function drawPillBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  fillColor: number,
  strokeColor: number,
  textColor = '#f8fafc',
  fontSize = 19,
  scale = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.font = `bold ${fontSize}px ${UI_FONT}`;
  const textW = ctx.measureText(text).width;
  const w = Math.max(120, textW + 44);
  const h = 44;

  ctx.fillStyle = hexToCss(fillColor, 0.94);
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 22);
  ctx.fill();

  ctx.strokeStyle = hexToCss(strokeColor, 0.85);
  ctx.lineWidth = 2;
  ctx.stroke();

  drawText(ctx, text, 0, 1, {
    size: fontSize,
    color: textColor,
  });
  ctx.restore();
}

export type IconKind =
  | 'play'
  | 'ad'
  | 'shield'
  | 'trophy'
  | 'bolt'
  | 'magnet'
  | 'barrel'
  | 'sound-on'
  | 'sound-off'
  | 'pause'
  | 'back'
  | 'restart'
  | 'boss'
  | 'chevron'
  | 'coin';

export function drawUiIcon(
  ctx: CanvasRenderingContext2D,
  kind: IconKind,
  x: number,
  y: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.translate(-24, -24);

  switch (kind) {
    case 'play': {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(14, 10);
      ctx.lineTo(38, 24);
      ctx.lineTo(14, 38);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'ad': {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(6, 10, 36, 28, 8);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(20, 17);
      ctx.lineTo(31, 24);
      ctx.lineTo(20, 31);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'shield': {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(24, 6);
      ctx.lineTo(40, 13);
      ctx.lineTo(37, 30);
      ctx.lineTo(24, 42);
      ctx.lineTo(11, 30);
      ctx.lineTo(8, 13);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(163,163,163,0.45)';
      ctx.beginPath();
      ctx.moveTo(24, 10);
      ctx.lineTo(35, 16);
      ctx.lineTo(24, 37);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'trophy': {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(13, 8, 22, 18, 6);
      ctx.fill();
      ctx.fillRect(21, 26, 6, 8);
      ctx.beginPath();
      ctx.roundRect(15, 34, 18, 6, 3);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(11, 16, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(37, 16, 5, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'bolt': {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(27, 6);
      ctx.lineTo(12, 26);
      ctx.lineTo(23, 26);
      ctx.lineTo(20, 42);
      ctx.lineTo(36, 21);
      ctx.lineTo(25, 21);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'magnet': {
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(24, 22, 13, Math.PI, 0, false);
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(7.5, 22, 7, 12);
      ctx.fillRect(33.5, 22, 7, 12);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(7.5, 32, 7, 6);
      ctx.fillRect(33.5, 32, 7, 6);
      break;
    }
    case 'barrel': {
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.roundRect(10, 14, 7, 24, 3);
      ctx.roundRect(20.5, 8, 7, 30, 3);
      ctx.roundRect(31, 14, 7, 24, 3);
      ctx.fill();
      ctx.fillStyle = '#f0abfc';
      ctx.beginPath();
      ctx.arc(13.5, 11, 3, 0, Math.PI * 2);
      ctx.arc(24, 5, 3, 0, Math.PI * 2);
      ctx.arc(34.5, 11, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'sound-on': {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(9, 18, 8, 12);
      ctx.beginPath();
      ctx.moveTo(15, 18);
      ctx.lineTo(27, 10);
      ctx.lineTo(27, 38);
      ctx.lineTo(15, 30);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(27, 24, 7, -0.75, 0.75, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(27, 24, 13, -0.75, 0.75, false);
      ctx.stroke();
      break;
    }
    case 'sound-off': {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(9, 18, 8, 12);
      ctx.beginPath();
      ctx.moveTo(15, 18);
      ctx.lineTo(27, 10);
      ctx.lineTo(27, 38);
      ctx.lineTo(15, 30);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(31, 17);
      ctx.lineTo(41, 31);
      ctx.moveTo(41, 17);
      ctx.lineTo(31, 31);
      ctx.stroke();
      break;
    }
    case 'pause': {
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.roundRect(13, 11, 8, 26, 3);
      ctx.roundRect(27, 11, 8, 26, 3);
      ctx.fill();
      break;
    }
    case 'back': {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(34, 24);
      ctx.lineTo(14, 24);
      ctx.moveTo(23, 14);
      ctx.lineTo(13, 24);
      ctx.lineTo(23, 34);
      ctx.stroke();
      break;
    }
    case 'restart': {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(24, 24, 13, -0.4, Math.PI * 1.45, false);
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(36, 13);
      ctx.lineTo(39, 24);
      ctx.lineTo(28, 21);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'boss': {
      ctx.fillStyle = 'rgba(239,68,68,0.3)';
      ctx.beginPath();
      ctx.arc(24, 24, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.arc(24, 24, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fecaca';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(24, 24, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'chevron': {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(38, 24);
      ctx.lineTo(12, 11);
      ctx.lineTo(18, 24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d4d4d8';
      ctx.beginPath();
      ctx.moveTo(38, 24);
      ctx.lineTo(18, 24);
      ctx.lineTo(12, 37);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'coin': {
      ctx.fillStyle = 'rgba(250,204,21,0.3)';
      ctx.beginPath();
      ctx.arc(24, 24, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(24, 24, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(22, 15, 4, 18);
      break;
    }
  }
  ctx.restore();
}

export interface CanvasButton {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  fill: number;
  fillBottom?: number;
  stroke: number;
  textColor?: string;
  fontSize?: number;
  radius?: number;
  icon?: IconKind;
  iconScale?: number;
  iconGap?: number;
  adBadge?: boolean;
  subtitle?: string;
  enabled?: boolean;
  shape?: 'rect' | 'circle';
  onClick: () => void;
}

export class ButtonGroup {
  private buttons: CanvasButton[] = [];
  private pressedMap = new Map<CanvasButton, number>();
  private hoveredBtn: CanvasButton | null = null;

  public clear(): void {
    this.buttons = [];
    this.pressedMap.clear();
    this.hoveredBtn = null;
  }

  public add(btn: CanvasButton): CanvasButton {
    if (btn.enabled === undefined) btn.enabled = true;
    this.buttons.push(btn);
    return btn;
  }

  public handlePointerDown(p: GamePointer): boolean {
    for (let i = this.buttons.length - 1; i >= 0; i--) {
      const btn = this.buttons[i];
      if (!btn.enabled) continue;
      if (this.hitTest(btn, p.x, p.y)) {
        this.pressedMap.set(btn, p.id);
        return true;
      }
    }
    return false;
  }

  public handlePointerMove(p: GamePointer): void {
    if (p.isTouch) {
      this.hoveredBtn = null;
      return;
    }
    let hit: CanvasButton | null = null;
    for (let i = this.buttons.length - 1; i >= 0; i--) {
      const btn = this.buttons[i];
      if (btn.enabled && this.hitTest(btn, p.x, p.y)) {
        hit = btn;
        break;
      }
    }
    this.hoveredBtn = hit;
  }

  public handlePointerUp(p: GamePointer): boolean {
    let clicked = false;
    for (const [btn, pid] of Array.from(this.pressedMap.entries())) {
      if (pid !== p.id) continue;
      this.pressedMap.delete(btn);
      if (btn.enabled && this.hitTest(btn, p.x, p.y)) {
        soundEngine.unlock();
        soundEngine.playClick();
        btn.onClick();
        clicked = true;
      }
    }
    return clicked;
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    for (const btn of this.buttons) {
      const isPressed = this.pressedMap.has(btn);
      const isHovered = this.hoveredBtn === btn && !isPressed;
      const scale = isPressed ? 0.96 : isHovered ? 1.02 : 1;

      ctx.save();
      ctx.translate(btn.x, btn.y);
      ctx.scale(scale, scale);
      if (!btn.enabled) ctx.globalAlpha = 0.42;

      if (btn.shape === 'circle') {
        const r = btn.w / 2;
        ctx.fillStyle = hexToCss(btn.fill, 0.95);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = hexToCss(btn.stroke, 0.85);
        ctx.lineWidth = 2.5;
        ctx.stroke();
        if (btn.icon) {
          drawUiIcon(ctx, btn.icon, 0, 0, btn.iconScale ?? 0.75);
        } else if (btn.label) {
          drawText(ctx, btn.label, 0, 1, {
            size: btn.fontSize ?? 22,
            color: btn.textColor ?? '#ffffff',
            maxWidth: btn.w - 16,
          });
        }
        ctx.restore();
        continue;
      }

      const radius = btn.radius ?? 28;
      const left = -btn.w / 2;
      const top = -btn.h / 2;
      const botFill = btn.fillBottom ?? darkenHex(btn.fill, 0.55);

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.beginPath();
      ctx.roundRect(left, top + 8, btn.w, btn.h, radius);
      ctx.fill();

      // Outer glow
      ctx.strokeStyle = hexToCss(btn.stroke, 0.14);
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(left, top, btn.w, btn.h, radius);
      ctx.stroke();

      // Gradient body
      const grad = ctx.createLinearGradient(0, top, 0, top + btn.h);
      grad.addColorStop(0, hexToCss(btn.fill, 0.98));
      grad.addColorStop(1, hexToCss(botFill, 0.98));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(left, top, btn.w, btn.h, radius);
      ctx.fill();

      // Border
      ctx.strokeStyle = hexToCss(btn.stroke, 0.95);
      ctx.lineWidth = 3;
      ctx.stroke();

      // Specular top sheen
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(left + radius, top + 3);
      ctx.lineTo(left + btn.w - radius, top + 3);
      ctx.stroke();

      let labelX = 0;
      if (btn.icon) {
        const iconX = btn.iconGap !== undefined ? -btn.iconGap : left + 48;
        drawUiIcon(ctx, btn.icon, iconX, 0, btn.iconScale ?? 0.75);
        labelX = btn.iconGap !== undefined ? 20 : 14;
      }

      if (btn.adBadge) {
        const badgeW = 86;
        const badgeH = 42;
        const badgeX = left + 64;
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.roundRect(badgeX - badgeW / 2, -badgeH / 2, badgeW, badgeH, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();
        drawUiIcon(ctx, 'ad', badgeX - 18, 0, 0.5);
        drawText(ctx, 'AD', badgeX + 16, 1, { size: 20, color: '#ffffff' });
        labelX = 36;
      }

      const labelY = btn.subtitle ? -13 : 1;
      const textMaxW = btn.adBadge
        ? btn.w - 148
        : btn.icon
          ? btn.w - 112
          : btn.w - 32;
      drawText(ctx, btn.label, labelX, labelY, {
        size: btn.fontSize ?? 32,
        color: btn.textColor ?? '#ffffff',
        maxWidth: textMaxW,
      });

      if (btn.subtitle) {
        drawText(ctx, btn.subtitle, labelX, 22, {
          size: 20,
          weight: 'normal',
          color: '#e2e8f0',
          alpha: 0.82,
          maxWidth: textMaxW,
        });
      }

      ctx.restore();
    }
  }

  private hitTest(btn: CanvasButton, px: number, py: number): boolean {
    if (btn.shape === 'circle') {
      const r = Math.max(btn.w / 2, 48);
      return Math.hypot(px - btn.x, py - btn.y) <= r;
    }
    return (
      px >= btn.x - btn.w / 2 &&
      px <= btn.x + btn.w / 2 &&
      py >= btn.y - btn.h / 2 &&
      py <= btn.y + btn.h / 2
    );
  }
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
