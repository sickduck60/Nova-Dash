import { ytPlayables } from '../sdk/ytPlayables';

export const GAME_WIDTH = 900;
export const GAME_HEIGHT = 1600;

export interface GamePointer {
  id: number;
  x: number;
  y: number;
  isTouch: boolean;
}

export interface GameScene {
  onEnter(data?: unknown): void;
  onExit?(): void;
  update(dt: number, nowMs: number): void;
  render(ctx: CanvasRenderingContext2D): void;
  onPointerDown?(p: GamePointer): void;
  onPointerMove?(p: GamePointer): void;
  onPointerUp?(p: GamePointer): void;
}

export class CanvasGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private scenes = new Map<string, GameScene>();
  private baseSceneKey: string | null = null;
  private overlaySceneKey: string | null = null;

  private rafId: number | null = null;
  private lastFrameMs = 0;
  private elapsedMs = 0;
  private systemPaused = false;
  private dpr = 1;

  public readonly keysDown = new Set<string>();
  public readonly isTouchDevice: boolean;

  constructor(containerId: string) {
    const parent = document.getElementById(containerId);
    if (!parent) {
      throw new Error(`Missing container #${containerId}`);
    }

    this.canvas = document.createElement('canvas');
    this.canvas.style.display = 'block';
    this.canvas.style.touchAction = 'none';
    parent.appendChild(this.canvas);

    const ctx = this.canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error('2D canvas context unavailable');
    }
    this.ctx = ctx;

    this.isTouchDevice =
      (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)')?.matches) ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0;

    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    this.bindInput();

    this.systemPaused = ytPlayables.isPaused();
    ytPlayables.onPauseChange((paused) => {
      this.systemPaused = paused;
      if (paused) {
        this.stopLoop();
      } else {
        this.startLoop();
      }
    });
  }

  public register(key: string, scene: GameScene): void {
    this.scenes.set(key, scene);
  }

  public start(key: string, data?: unknown): void {
    if (this.overlaySceneKey) {
      this.scenes.get(this.overlaySceneKey)?.onExit?.();
      this.overlaySceneKey = null;
    }
    if (this.baseSceneKey) {
      this.scenes.get(this.baseSceneKey)?.onExit?.();
    }
    this.baseSceneKey = key;
    this.scenes.get(key)?.onEnter(data);
    this.renderOnce();
    if (!this.systemPaused) {
      this.startLoop();
    }
  }

  public launchOverlay(key: string, data?: unknown): void {
    if (this.overlaySceneKey) {
      this.scenes.get(this.overlaySceneKey)?.onExit?.();
    }
    this.overlaySceneKey = key;
    this.scenes.get(key)?.onEnter(data);
  }

  public closeOverlay(): void {
    if (!this.overlaySceneKey) return;
    this.scenes.get(this.overlaySceneKey)?.onExit?.();
    this.overlaySceneKey = null;
  }

  public getScene<T extends GameScene>(key: string): T {
    const s = this.scenes.get(key);
    if (!s) throw new Error(`Scene ${key} not registered`);
    return s as T;
  }

  private startLoop(): void {
    if (this.rafId !== null || this.systemPaused) return;
    this.lastFrameMs = performance.now();
    const tick = (now: number) => {
      if (this.systemPaused) {
        this.rafId = null;
        return;
      }
      const rawDt = (now - this.lastFrameMs) / 1000;
      this.lastFrameMs = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      this.elapsedMs += dt * 1000;

      if (!this.overlaySceneKey && this.baseSceneKey) {
        this.scenes.get(this.baseSceneKey)?.update(dt, this.elapsedMs);
      } else if (this.overlaySceneKey) {
        this.scenes.get(this.overlaySceneKey)?.update(dt, this.elapsedMs);
      }

      this.renderOnce();
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private renderOnce(): void {
    this.ctx.save();
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    if (this.baseSceneKey) {
      this.ctx.save();
      this.scenes.get(this.baseSceneKey)?.render(this.ctx);
      this.ctx.restore();
    }
    if (this.overlaySceneKey) {
      this.ctx.save();
      this.scenes.get(this.overlaySceneKey)?.render(this.ctx);
      this.ctx.restore();
    }
    this.ctx.restore();
  }

  private resizeCanvas(): void {
    const vw = window.innerWidth || 450;
    const vh = window.innerHeight || 800;
    const aspect = GAME_WIDTH / GAME_HEIGHT;

    let cssW = vw;
    let cssH = vw / aspect;
    if (cssH > vh) {
      cssH = vh;
      cssW = vh * aspect;
    }

    cssW = Math.floor(cssW);
    cssH = Math.floor(cssH);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;

    // Native HiDPI backing canvas (scaled cleanly around 900x1600 logical units)
    const rawDpr = window.devicePixelRatio || 1;
    const scaleRatio = Math.max(1, Math.min(2, (cssH * rawDpr) / GAME_HEIGHT));
    this.dpr = scaleRatio;
    this.canvas.width = Math.round(GAME_WIDTH * this.dpr);
    this.canvas.height = Math.round(GAME_HEIGHT * this.dpr);
  }

  private toGamePointer(e: PointerEvent): GamePointer {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * GAME_WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * GAME_HEIGHT;
    return {
      id: e.pointerId,
      x,
      y,
      isTouch: e.pointerType === 'touch',
    };
  }

  private activeScene(): GameScene | undefined {
    const key = this.overlaySceneKey ?? this.baseSceneKey;
    return key ? this.scenes.get(key) : undefined;
  }

  private bindInput(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.systemPaused) return;
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
      this.activeScene()?.onPointerDown?.(this.toGamePointer(e));
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.systemPaused) return;
      this.activeScene()?.onPointerMove?.(this.toGamePointer(e));
    });

    const handleUp = (e: PointerEvent) => {
      if (this.canvas.hasPointerCapture?.(e.pointerId)) {
        try {
          this.canvas.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      }
      this.activeScene()?.onPointerUp?.(this.toGamePointer(e));
    };

    this.canvas.addEventListener('pointerup', handleUp);
    this.canvas.addEventListener('pointercancel', handleUp);

    window.addEventListener('keydown', (e) => {
      this.keysDown.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.keysDown.delete(e.code);
    });
    window.addEventListener('blur', () => {
      this.keysDown.clear();
    });
  }
}
