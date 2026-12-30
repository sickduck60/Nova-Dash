import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import { i18n } from '../i18n/translations';
import {
  CanvasGameEngine,
  GAME_HEIGHT,
  GAME_WIDTH,
  GamePointer,
  GameScene as IGameScene,
} from '../engine/gameEngine';
import {
  ButtonGroup,
  CanvasButton,
  createStarfield,
  drawPanel,
  drawPillBadge,
  drawText,
  drawUiIcon,
  Star,
  toggleUserSound,
  updateAndDrawSpace,
} from '../ui/canvasUi';
import {
  drawCoinSprite,
  drawEnemyBoss,
  drawEnemyCharger,
  drawEnemyDrone,
  drawEnemyGunner,
  drawEnemyOrb,
  drawEnemySpinner,
  drawLaserBolt,
  drawPlayerShip,
  drawShieldAura,
} from '../entities/sprites';

export interface GameSceneData {
  sector: number;
  score: number;
  revivedThisRun: boolean;
}

type EnemyKind = 'drone' | 'charger' | 'spinner' | 'gunner' | 'boss';

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface Enemy {
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hp: number;
  coins: number;
  points: number;
  rotation: number;
  dir: number;
  flashUntil: number;
  nextShotAt?: number;
  shotsLeft?: number;
  targetY?: number;
}

interface Orb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface CoinDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  value: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export class GameScene implements IGameScene {
  private stars: Star[] = [];
  private hudButtons = new ButtonGroup();
  private pauseButtons = new ButtonGroup();
  private soundBtn?: CanvasButton;

  private playerX = GAME_WIDTH / 2;
  private playerY = GAME_HEIGHT - 250;
  private playerVx = 0;
  private playerRot = 0;

  private bullets: Bullet[] = [];
  private enemies: Enemy[] = [];
  private orbs: Orb[] = [];
  private coins: CoinDrop[] = [];
  private sparks: Spark[] = [];

  private sector = 1;
  private score = 0;
  private runCoins = 0;
  private hp = 1;
  private maxHp = 1;
  private revivedThisRun = false;

  private waveElapsed = 0;
  private waveDuration = 22;
  private bossSpawned = false;
  private bossMaxHp = 1;
  private bossWarningTimer = 0;
  private clearDelayTimer = -1;

  private elapsedMs = 0;
  private invulnUntil = 0;
  private nextFireAt = 0;
  private nextSpawnAt = 0;
  private bossNextShotAt = 0;
  private comboCount = 0;
  private comboResetAt = 0;
  private shakeTimer = 0;

  private activePointerId: number | null = null;
  private lastPointerPos: { x: number; y: number } | null = null;
  private pointerTarget: { x: number; y: number } | null = null;
  private userPaused = false;
  private ended = false;
  private dt = 0;

  private unsubAudio?: () => void;

  constructor(private engine: CanvasGameEngine) {}

  public onEnter(raw?: unknown): void {
    const data = (raw ?? {}) as Partial<GameSceneData>;
    const save = saveManager.get();

    this.sector = Math.max(1, data.sector ?? 1);
    this.score = data.score ?? 0;
    this.revivedThisRun = Boolean(data.revivedThisRun);
    this.runCoins = 0;
    this.maxHp = 1 + save.upgrades.hull;
    this.hp = this.maxHp;

    this.playerX = GAME_WIDTH / 2;
    this.playerY = GAME_HEIGHT - 250;
    this.playerVx = 0;
    this.playerRot = 0;

    this.bullets = [];
    this.enemies = [];
    this.orbs = [];
    this.coins = [];
    this.sparks = [];

    this.waveElapsed = 0;
    this.waveDuration = Math.min(28, 18 + this.sector * 1.5);
    this.bossSpawned = false;
    this.bossMaxHp = 1;
    this.bossWarningTimer = 0;
    this.clearDelayTimer = -1;

    this.elapsedMs = 0;
    this.invulnUntil = 0;
    this.nextFireAt = 0;
    this.nextSpawnAt = 0;
    this.bossNextShotAt = 0;
    this.comboCount = 0;
    this.comboResetAt = 0;
    this.shakeTimer = 0;

    this.activePointerId = null;
    this.lastPointerPos = null;
    this.pointerTarget = null;
    this.userPaused = false;
    this.ended = false;
    this.stars = createStarfield(65);

    this.hudButtons.clear();
    this.hudButtons.add({
      x: GAME_WIDTH - 56,
      y: 55,
      w: 68,
      h: 68,
      label: '',
      fill: 0x000000,
      stroke: 0x525252,
      shape: 'circle',
      icon: 'pause',
      iconScale: 0.65,
      onClick: () => {
        if (!this.ended) this.toggleUserPause();
      },
    });

    this.buildPauseButtons();

    this.unsubAudio = ytPlayables.onAudioChange(() => {
      this.syncPauseSoundBtn();
    });
  }

  public onExit(): void {
    this.unsubAudio?.();
    this.unsubAudio = undefined;
  }

  private buildPauseButtons(): void {
    this.pauseButtons.clear();
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.pauseButtons.add({
      x: cx,
      y: cy - 96,
      w: 480,
      h: 102,
      label: i18n.t('resume'),
      fill: 0x171717,
      fillBottom: 0x000000,
      stroke: 0xffffff,
      fontSize: 34,
      icon: 'play',
      onClick: () => this.toggleUserPause(),
    });

    this.pauseButtons.add({
      x: cx,
      y: cy + 24,
      w: 480,
      h: 94,
      label: i18n.t('restartSector'),
      fill: 0x0d0d0d,
      fillBottom: 0x000000,
      stroke: 0x737373,
      fontSize: 30,
      icon: 'restart',
      onClick: () => {
        this.engine.start('GameScene', {
          sector: this.sector,
          score: 0,
          revivedThisRun: false,
        });
      },
    });

    this.soundBtn = this.pauseButtons.add({
      x: cx,
      y: cy + 138,
      w: 480,
      h: 94,
      label: i18n.t('soundOn'),
      fill: 0x064e3b,
      fillBottom: 0x022c22,
      stroke: 0x34d399,
      fontSize: 30,
      icon: 'sound-on',
      onClick: () => {
        toggleUserSound();
        this.syncPauseSoundBtn();
      },
    });
    this.syncPauseSoundBtn();

    this.pauseButtons.add({
      x: cx,
      y: cy + 254,
      w: 480,
      h: 88,
      label: i18n.t('exitToMenu'),
      fill: 0x0a0a0a,
      fillBottom: 0x000000,
      stroke: 0x404040,
      fontSize: 28,
      onClick: () => {
        this.engine.start('MenuScene');
      },
    });
  }

  private syncPauseSoundBtn(): void {
    if (!this.soundBtn) return;
    const muted = soundEngine.isMuted();
    this.soundBtn.label = muted ? i18n.t('soundOff') : i18n.t('soundOn');
    this.soundBtn.icon = muted ? 'sound-off' : 'sound-on';
    this.soundBtn.fill = muted ? 0x260c14 : 0x064e3b;
    this.soundBtn.fillBottom = muted ? 0x0d0407 : 0x022c22;
    this.soundBtn.stroke = muted ? 0xf43f5e : 0x34d399;
  }

  private toggleUserPause(): void {
    this.userPaused = !this.userPaused;
    if (this.userPaused) {
      this.activePointerId = null;
      this.lastPointerPos = null;
      this.pointerTarget = null;
      this.syncPauseSoundBtn();
    }
  }

  public onPointerDown(p: GamePointer): void {
    soundEngine.unlock();
    if (this.userPaused) {
      this.pauseButtons.handlePointerDown(p);
      return;
    }
    if (this.hudButtons.handlePointerDown(p)) return;
    if (this.ended) return;

    if (this.activePointerId === null && p.y > 140) {
      this.activePointerId = p.id;
      this.lastPointerPos = { x: p.x, y: p.y };
      this.pointerTarget = { x: this.playerX, y: this.playerY };
    }
  }

  public onPointerMove(p: GamePointer): void {
    if (this.userPaused) {
      this.pauseButtons.handlePointerMove(p);
      return;
    }
    this.hudButtons.handlePointerMove(p);

    if (
      p.id !== this.activePointerId ||
      this.ended ||
      !this.lastPointerPos ||
      !this.pointerTarget
    ) {
      return;
    }

    const sensitivity = p.isTouch ? 1.15 : 1.0;
    const dx = (p.x - this.lastPointerPos.x) * sensitivity;
    const dy = (p.y - this.lastPointerPos.y) * sensitivity;
    this.lastPointerPos = { x: p.x, y: p.y };
    this.pointerTarget.x = clamp(this.pointerTarget.x + dx, 48, GAME_WIDTH - 48);
    this.pointerTarget.y = clamp(this.pointerTarget.y + dy, 210, GAME_HEIGHT - 56);
  }

  public onPointerUp(p: GamePointer): void {
    if (this.userPaused) {
      this.pauseButtons.handlePointerUp(p);
      return;
    }
    this.hudButtons.handlePointerUp(p);
    if (p.id === this.activePointerId) {
      this.activePointerId = null;
      this.lastPointerPos = null;
      this.pointerTarget = null;
    }
  }

  public update(dt: number): void {
    if (this.userPaused) return;
    this.dt = dt;
    this.elapsedMs += dt * 1000;

    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.bossWarningTimer > 0) this.bossWarningTimer = Math.max(0, this.bossWarningTimer - dt);

    if (this.clearDelayTimer > 0) {
      this.clearDelayTimer -= dt;
      this.updateSparks(dt);
      if (this.clearDelayTimer <= 0) {
        this.engine.start('LevelCompleteScene', {
          sector: this.sector,
          score: this.score,
          coinsEarned: this.runCoins,
          revivedThisRun: this.revivedThisRun,
        });
      }
      return;
    }

    if (this.ended) return;

    this.updatePlayerMovement(dt);
    this.updateAutoFire();
    this.updateWaveLogic(dt);
    this.updateBullets(dt);
    this.updateEnemies(dt);
    this.updateOrbs(dt);
    this.updateCoins(dt);
    this.updateSparks(dt);
    this.handleCollisions();

    if (this.comboCount > 0 && this.elapsedMs > this.comboResetAt) {
      this.comboCount = 0;
    }
  }

  private updatePlayerMovement(dt: number): void {
    const keys = this.engine.keysDown;
    let kx = 0;
    let ky = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) kx -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) kx += 1;
    if (keys.has('ArrowUp') || keys.has('KeyW')) ky -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS')) ky += 1;

    if (kx !== 0 || ky !== 0) {
      const len = Math.hypot(kx, ky);
      const speed = 680;
      this.playerVx = (kx / len) * speed;
      this.playerX += this.playerVx * dt;
      this.playerY += (ky / len) * speed * dt;
      this.activePointerId = null;
      this.lastPointerPos = null;
      this.pointerTarget = null;
    } else if (this.pointerTarget) {
      const dx = this.pointerTarget.x - this.playerX;
      const dy = this.pointerTarget.y - this.playerY;
      const dist = Math.hypot(dx, dy);
      if (dist > 4) {
        const followSpeed = Math.min(1800, dist * 22);
        const step = Math.min(dist, followSpeed * dt);
        this.playerVx = (dx / dist) * followSpeed;
        this.playerX += (dx / dist) * step;
        this.playerY += (dy / dist) * step;
      } else {
        this.playerVx = 0;
      }
    } else {
      this.playerVx = 0;
    }

    this.playerX = clamp(this.playerX, 44, GAME_WIDTH - 44);
    this.playerY = clamp(this.playerY, 210, GAME_HEIGHT - 52);
    this.playerRot = clamp(this.playerVx * 0.00035, -0.22, 0.22);
  }

  private updateAutoFire(): void {
    if (this.elapsedMs < this.nextFireAt) return;
    const upgrades = saveManager.get().upgrades;
    const fireIntervalMs = Math.max(95, 220 - upgrades.fireRate * 24);
    this.nextFireAt = this.elapsedMs + fireIntervalMs;

    const spread = upgrades.spread;
    if (spread === 0) {
      this.bullets.push({ x: this.playerX, y: this.playerY - 48, vx: 0, vy: -1360, r: 10 });
    } else if (spread === 1) {
      this.bullets.push({ x: this.playerX - 22, y: this.playerY - 40, vx: -50, vy: -1360, r: 10 });
      this.bullets.push({ x: this.playerX + 22, y: this.playerY - 40, vx: 50, vy: -1360, r: 10 });
    } else {
      this.bullets.push({ x: this.playerX, y: this.playerY - 48, vx: 0, vy: -1400, r: 10 });
      this.bullets.push({ x: this.playerX - 26, y: this.playerY - 36, vx: -170, vy: -1340, r: 10 });
      this.bullets.push({ x: this.playerX + 26, y: this.playerY - 36, vx: 170, vy: -1340, r: 10 });
    }
    soundEngine.playShoot();
  }

  private updateWaveLogic(dt: number): void {
    if (this.bossSpawned) return;
    this.waveElapsed += dt;

    if (this.elapsedMs >= this.nextSpawnAt) {
      this.spawnEnemyWave();
      const interval = Math.max(380, 960 - this.sector * 65);
      this.nextSpawnAt = this.elapsedMs + interval;
    }

    if (this.waveElapsed >= this.waveDuration) {
      this.spawnSectorBoss();
    }
  }

  private spawnEnemyWave(): void {
    const x = 72 + Math.random() * (GAME_WIDTH - 144);
    const roll = Math.random();

    let kind: EnemyKind = 'drone';
    if (roll > 0.8 && this.sector >= 2) {
      kind = 'spinner';
    } else if (roll > 0.58) {
      kind = 'gunner';
    } else if (roll > 0.36) {
      kind = 'charger';
    }

    if (kind === 'drone') {
      this.enemies.push({
        kind,
        x,
        y: -52,
        vx: (Math.random() - 0.5) * 140,
        vy: 290 + this.sector * 28,
        r: 28,
        hp: 1 + Math.floor(this.sector / 3),
        coins: 1,
        points: 25,
        rotation: 0,
        dir: 1,
        flashUntil: 0,
      });
    } else if (kind === 'charger') {
      const dx = this.playerX - x;
      this.enemies.push({
        kind,
        x,
        y: -52,
        vx: clamp(dx * 0.45, -260, 260),
        vy: 420 + this.sector * 32,
        r: 26,
        hp: 2 + Math.floor(this.sector / 3),
        coins: 2,
        points: 45,
        rotation: 0,
        dir: 1,
        flashUntil: 0,
      });
    } else if (kind === 'gunner') {
      this.enemies.push({
        kind,
        x: clamp(x, 96, GAME_WIDTH - 96),
        y: -54,
        vx: 0,
        vy: 230 + this.sector * 16,
        r: 32,
        hp: 3 + Math.floor(this.sector / 2),
        coins: 3,
        points: 75,
        rotation: 0,
        dir: Math.random() < 0.5 ? -1 : 1,
        flashUntil: 0,
        nextShotAt: this.elapsedMs + 950,
        shotsLeft: 3,
        targetY: 270 + Math.random() * 210,
      });
    } else {
      this.enemies.push({
        kind,
        x,
        y: -52,
        vx: (Math.random() - 0.5) * 180,
        vy: 190 + this.sector * 16,
        r: 38,
        hp: 5 + this.sector * 2,
        coins: 4,
        points: 110,
        rotation: 0,
        dir: 1,
        flashUntil: 0,
      });
    }
  }

  private spawnSectorBoss(): void {
    this.bossSpawned = true;
    this.bossMaxHp = 28 + this.sector * 14;
    this.enemies.push({
      kind: 'boss',
      x: GAME_WIDTH / 2,
      y: -110,
      vx: 0,
      vy: 180,
      r: 64,
      hp: this.bossMaxHp,
      coins: 15 + this.sector * 5,
      points: 500 + this.sector * 150,
      rotation: 0,
      dir: 1,
      flashUntil: 0,
    });
    this.bossNextShotAt = this.elapsedMs + 1200;
    this.bossWarningTimer = 2.2;
  }

  private updateBullets(dt: number): void {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -60 || b.x < -60 || b.x > GAME_WIDTH + 60) {
        this.bullets.splice(i, 1);
      }
    }
  }

  private updateEnemies(dt: number): void {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.kind === 'spinner') {
        e.rotation += 2.6 * dt;
      } else if (e.kind === 'gunner') {
        const stopY = e.targetY ?? 340;
        const shotsLeft = e.shotsLeft ?? 0;
        if (e.y < stopY) {
          e.vy = 230 + this.sector * 16;
          e.vx = 0;
        } else if (shotsLeft > 0) {
          e.vy = 0;
          e.vx = e.dir * (120 + this.sector * 12);
          if (e.x > GAME_WIDTH - 80) e.dir = -1;
          if (e.x < 80) e.dir = 1;

          if (e.nextShotAt !== undefined && this.elapsedMs >= e.nextShotAt) {
            e.shotsLeft = shotsLeft - 1;
            e.nextShotAt = this.elapsedMs + Math.max(1050, 1650 - this.sector * 75);
            const angle = Math.atan2(this.playerY - e.y, this.playerX - e.x);
            const orbSpd = 380 + this.sector * 24;
            this.orbs.push({
              x: e.x,
              y: e.y + 24,
              vx: Math.cos(angle) * orbSpd,
              vy: Math.sin(angle) * orbSpd,
              r: 12,
            });
          }
        } else {
          // Retreats downward after finishing volley
          e.vx = 0;
          e.vy = 260 + this.sector * 20;
        }
      } else if (e.kind === 'boss') {
        if (e.y < 310) {
          e.vx = 0;
          e.vy = 180;
        } else {
          const speed = 220 + this.sector * 24;
          e.vx = e.dir * speed;
          e.vy = 0;
          if (e.x > GAME_WIDTH - 128) e.dir = -1;
          if (e.x < 128) e.dir = 1;

          if (this.elapsedMs >= this.bossNextShotAt) {
            this.bossNextShotAt = this.elapsedMs + Math.max(550, 1150 - this.sector * 70);
            const angles = [-0.32, 0, 0.32];
            const orbSpd = 480 + this.sector * 36;
            for (const offset of angles) {
              this.orbs.push({
                x: e.x,
                y: e.y + 68,
                vx: Math.sin(offset) * orbSpd,
                vy: Math.cos(offset) * orbSpd,
                r: 12,
              });
            }
          }
        }
      }

      e.x += e.vx * dt;
      e.y += e.vy * dt;

      if (e.kind !== 'boss' && e.y > GAME_HEIGHT + 100) {
        this.enemies.splice(i, 1);
      }
    }
  }

  private updateOrbs(dt: number): void {
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      if (o.y > GAME_HEIGHT + 60 || o.x < -60 || o.x > GAME_WIDTH + 60) {
        this.orbs.splice(i, 1);
      }
    }
  }

  private updateCoins(dt: number): void {
    const magnetRadius = 180 + saveManager.get().upgrades.magnet * 110;
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      const dx = this.playerX - c.x;
      const dy = this.playerY - c.y;
      const dist = Math.hypot(dx, dy);
      if (dist < magnetRadius && dist > 2) {
        c.vx = (dx / dist) * 760;
        c.vy = (dy / dist) * 760;
      } else {
        c.vx *= 0.96;
        c.vy = 230;
      }
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      if (c.y > GAME_HEIGHT + 60) {
        this.coins.splice(i, 1);
      }
    }
  }

  private updateSparks(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
      }
    }
  }

  private handleCollisions(): void {
    const playerR = 26;

    // Bullets vs Enemies
    for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
      const b = this.bullets[bi];
      let hit = false;
      for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
        const e = this.enemies[ei];
        if (Math.hypot(b.x - e.x, b.y - e.y) <= b.r + e.r) {
          hit = true;
          e.hp -= 1;
          if (e.hp > 0) {
            soundEngine.playHit();
            e.flashUntil = this.elapsedMs + 55;
          } else {
            this.destroyEnemy(ei);
          }
          break;
        }
      }
      if (hit) this.bullets.splice(bi, 1);
    }

    // Player vs Coins
    for (let ci = this.coins.length - 1; ci >= 0; ci--) {
      const c = this.coins[ci];
      if (Math.hypot(this.playerX - c.x, this.playerY - c.y) <= playerR + c.r) {
        this.runCoins += c.value;
        this.score += c.value * 10;
        soundEngine.playCoin();
        this.coins.splice(ci, 1);
      }
    }

    // Player vs Enemies & Orbs
    if (this.elapsedMs >= this.invulnUntil && !this.ended) {
      for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
        const e = this.enemies[ei];
        if (Math.hypot(this.playerX - e.x, this.playerY - e.y) <= playerR + e.r) {
          if (e.kind !== 'boss') {
            this.spawnBurst(e.x, e.y, '#f43f5e', 10);
            this.enemies.splice(ei, 1);
          }
          this.applyPlayerDamage();
          return;
        }
      }

      for (let oi = this.orbs.length - 1; oi >= 0; oi--) {
        const o = this.orbs[oi];
        if (Math.hypot(this.playerX - o.x, this.playerY - o.y) <= playerR + o.r) {
          this.orbs.splice(oi, 1);
          this.applyPlayerDamage();
          return;
        }
      }
    }
  }

  private destroyEnemy(index: number): void {
    const e = this.enemies[index];
    this.enemies.splice(index, 1);

    this.comboCount = Math.min(8, this.comboCount + 1);
    this.comboResetAt = this.elapsedMs + 2000;
    const multiplier = 1 + Math.floor(this.comboCount / 3);
    this.score += e.points * multiplier;

    this.spawnBurst(
      e.x,
      e.y,
      e.kind === 'boss' ? '#f87171' : '#38bdf8',
      e.kind === 'boss' ? 28 : 10
    );
    soundEngine.playExplosion();

    const drops = e.kind === 'boss' ? 8 : Math.min(3, e.coins);
    const valuePerDrop = Math.max(1, Math.round(e.coins / drops));
    for (let i = 0; i < drops; i++) {
      this.coins.push({
        x: e.x + (Math.random() - 0.5) * 36,
        y: e.y + (Math.random() - 0.5) * 24,
        vx: (Math.random() - 0.5) * 90,
        vy: 190,
        r: 20,
        value: valuePerDrop,
      });
    }

    if (e.kind === 'boss') {
      this.handleSectorCleared();
    }
  }

  private applyPlayerDamage(): void {
    if (this.ended || this.elapsedMs < this.invulnUntil) return;
    this.hp -= 1;
    this.invulnUntil = this.elapsedMs + 1600;
    this.shakeTimer = 0.18;
    soundEngine.playDamage();
    this.spawnBurst(this.playerX, this.playerY, '#38bdf8', 14);

    if (this.hp <= 0) {
      this.handlePlayerDefeated();
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 290;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.38,
        maxLife: 0.38,
        color,
      });
    }
  }

  private handleSectorCleared(): void {
    if (this.ended) return;
    this.ended = true;
    soundEngine.playLevelClear();

    const save = saveManager.get();
    save.coins += this.runCoins;
    if (this.score > save.highScore) save.highScore = this.score;
    if (this.sector + 1 > save.highestSector) save.highestSector = this.sector + 1;
    void saveManager.persist();
    void ytPlayables.sendScore(this.score);

    this.clearDelayTimer = 0.45;
  }

  private handlePlayerDefeated(): void {
    if (this.ended) return;
    this.ended = true;
    void ytPlayables.sendScore(this.score);

    this.engine.launchOverlay('GameOverScene', {
      sector: this.sector,
      score: this.score,
      coinsEarned: this.runCoins,
      canRevive: !this.revivedThisRun,
      onRevive: () => this.handleReviveGranted(),
    });
  }

  private handleReviveGranted(): void {
    this.revivedThisRun = true;
    this.ended = false;
    this.hp = this.maxHp;
    this.invulnUntil = this.elapsedMs + 2600;
    this.orbs = [];

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.kind !== 'boss') {
        this.spawnBurst(e.x, e.y, '#38bdf8', 8);
        this.enemies.splice(i, 1);
      }
    }
    soundEngine.playRewardEarned();
  }

  public render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    if (this.shakeTimer > 0) {
      const mag = 10 * (this.shakeTimer / 0.18);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    const starSpeed = this.userPaused ? 0 : this.bossSpawned ? 1.5 : 1.1;
    updateAndDrawSpace(ctx, this.stars, this.userPaused ? 0 : this.dt, starSpeed);

    // Coins
    for (const c of this.coins) drawCoinSprite(ctx, c.x, c.y);

    // Bullets
    for (const b of this.bullets) drawLaserBolt(ctx, b.x, b.y);

    // Orbs
    for (const o of this.orbs) drawEnemyOrb(ctx, o.x, o.y);

    // Enemies
    for (const e of this.enemies) {
      const flash = this.elapsedMs < e.flashUntil;
      if (e.kind === 'drone') drawEnemyDrone(ctx, e.x, e.y, flash);
      else if (e.kind === 'charger') drawEnemyCharger(ctx, e.x, e.y, flash);
      else if (e.kind === 'spinner') drawEnemySpinner(ctx, e.x, e.y, e.rotation, flash);
      else if (e.kind === 'gunner') {
        const charging =
          (e.shotsLeft ?? 0) > 0 &&
          e.nextShotAt !== undefined &&
          e.nextShotAt - this.elapsedMs < 350;
        drawEnemyGunner(ctx, e.x, e.y, flash, charging);
      } else drawEnemyBoss(ctx, e.x, e.y, flash);
    }

    // Sparks
    for (const s of this.sparks) {
      const ratio = s.life / s.maxLife;
      ctx.save();
      ctx.globalAlpha = ratio;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 9 * ratio, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Player & Diegetic Shield Ring
    const isInvuln = this.elapsedMs < this.invulnUntil;
    const shipAlpha = isInvuln ? (Math.sin(this.elapsedMs * 0.03) > 0 ? 1 : 0.35) : 1;
    const auraAlpha = isInvuln ? 0.8 : this.hp > 1 ? 0.52 : 0.2;
    const auraScale = isInvuln ? 1.12 : this.hp > 1 ? 1.04 : 0.94;
    drawShieldAura(ctx, this.playerX, this.playerY, auraScale, auraAlpha);
    drawPlayerShip(ctx, this.playerX, this.playerY, 1, this.playerRot, shipAlpha);

    // Boss warning banner
    if (this.bossWarningTimer > 0) {
      const alpha = this.bossWarningTimer < 1.5 ? this.bossWarningTimer / 1.5 : 1;
      drawText(ctx, i18n.t('bossIncoming', { n: this.sector }), GAME_WIDTH / 2, 440, {
        size: 40,
        color: '#f87171',
        strokeColor: '#000000',
        strokeWidth: 8,
        alpha,
        maxWidth: 820,
      });
    }

    ctx.restore();

    this.drawHud(ctx);
    if (this.userPaused) {
      this.drawPauseOverlay(ctx);
    }
  }

  private drawHud(ctx: CanvasRenderingContext2D): void {
    // Top dark gradient vignette
    const vig = ctx.createLinearGradient(0, 0, 0, 210);
    vig.addColorStop(0, 'rgba(0,0,0,0.96)');
    vig.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, GAME_WIDTH, 210);

    // Pure black HUD bar
    ctx.fillStyle = 'rgba(0,0,0,0.92)';
    ctx.fillRect(0, 0, GAME_WIDTH, 146);
    ctx.strokeStyle = 'rgba(38,38,38,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 146);
    ctx.lineTo(GAME_WIDTH, 146);
    ctx.stroke();

    drawText(ctx, i18n.t('sectorLabel', { n: this.sector }), 34, 34, {
      size: 21,
      color: '#a3a3a3',
      align: 'left',
      maxWidth: 260,
    });
    drawText(ctx, `${this.score}`, 34, 74, {
      size: 42,
      color: '#ffffff',
      align: 'left',
    });

    // Center Coin Pill
    ctx.fillStyle = 'rgba(0,0,0,0.95)';
    ctx.beginPath();
    ctx.roundRect(GAME_WIDTH / 2 - 118, 26, 184, 58, 29);
    ctx.fill();
    ctx.strokeStyle = 'rgba(250,204,21,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawUiIcon(ctx, 'coin', GAME_WIDTH / 2 - 78, 55, 0.72);
    drawText(ctx, `+${this.runCoins}`, GAME_WIDTH / 2 - 10, 56, {
      size: 28,
      color: '#fde047',
    });

    // Right Shield Pill + Pips
    const pipStep = 26;
    const shieldPillW = 68 + this.maxHp * pipStep;
    const shieldPillRight = GAME_WIDTH - 108;
    const shieldPillLeft = shieldPillRight - shieldPillW;

    ctx.fillStyle = 'rgba(0,0,0,0.95)';
    ctx.beginPath();
    ctx.roundRect(shieldPillLeft, 26, shieldPillW, 58, 29);
    ctx.fill();
    ctx.strokeStyle = 'rgba(82,82,82,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawUiIcon(ctx, 'shield', shieldPillLeft + 30, 55, 0.62);
    for (let i = 0; i < this.maxHp; i++) {
      const pipX = shieldPillLeft + 55 + i * pipStep;
      const active = i < this.hp;
      ctx.fillStyle = active ? '#ffffff' : 'rgba(23,23,23,0.8)';
      ctx.fillRect(pipX, 40, 18, 30);
      ctx.strokeStyle = active ? '#e5e5e5' : '#404040';
      ctx.lineWidth = 2;
      ctx.strokeRect(pipX, 40, 18, 30);
    }

    this.hudButtons.draw(ctx);

    // Sector wave progress bar
    const trackW = GAME_WIDTH - 116;
    ctx.fillStyle = '#171717';
    ctx.fillRect(34, 116, trackW, 12);
    ctx.strokeStyle = '#3f3f46';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(34, 116, trackW, 12);

    if (!this.bossSpawned) {
      const pct = clamp(this.waveElapsed / this.waveDuration, 0, 1);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(34, 116, trackW * pct, 12);
      drawUiIcon(ctx, 'chevron', 34 + trackW * pct, 122, 0.75);
      drawUiIcon(ctx, 'boss', GAME_WIDTH - 50, 122, 0.72);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(34, 116, trackW, 12);
      const boss = this.enemies.find((e) => e.kind === 'boss');
      if (boss) {
        const pct = clamp(boss.hp / this.bossMaxHp, 0, 1);
        drawText(ctx, i18n.t('sectorBoss'), GAME_WIDTH / 2, 162, {
          size: 18,
          color: '#fca5a5',
          maxWidth: 480,
        });
        ctx.fillStyle = '#171717';
        ctx.fillRect(GAME_WIDTH / 2 - 260, 180, 520, 16);
        ctx.strokeStyle = 'rgba(239,68,68,0.65)';
        ctx.lineWidth = 2;
        ctx.strokeRect(GAME_WIDTH / 2 - 260, 180, 520, 16);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(GAME_WIDTH / 2 - 260, 180, 520 * pct, 16);
      }
    }
  }

  private drawPauseOverlay(ctx: CanvasRenderingContext2D): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    drawPanel(ctx, cx, cy, 640, 740, 0x525252, 0x050505, 0.98, 40);
    drawPillBadge(ctx, cx, cy - 282, i18n.t('sectorLabel', { n: this.sector }), 0x000000, 0x525252, '#d4d4d8', 18);
    drawText(ctx, i18n.t('gamePaused'), cx, cy - 210, {
      size: 48,
      color: '#ffffff',
      maxWidth: 560,
    });

    this.pauseButtons.draw(ctx);
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
