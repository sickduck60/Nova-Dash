import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import {
  createNeonButton,
  createPanel,
  createPillBadge,
  createSpaceBackdrop,
  createStarfield,
  createText,
  toggleUserSound,
  updateStarfield,
} from '../ui/uiHelpers';

export interface GameSceneData {
  sector: number;
  score: number;
  revivedThisRun: boolean;
}

type EnemyKind = 'drone' | 'charger' | 'spinner' | 'boss';

export class GameScene extends Phaser.Scene {
  private stars: Phaser.GameObjects.Image[] = [];
  private player!: Phaser.Physics.Arcade.Image;
  private shieldAura!: Phaser.GameObjects.Image;

  private bullets!: Phaser.Physics.Arcade.Group;
  private enemyOrbs!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private coins!: Phaser.Physics.Arcade.Group;

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };

  private sector = 1;
  private score = 0;
  private runCoins = 0;
  private hp = 1;
  private maxHp = 1;
  private revivedThisRun = false;

  private waveElapsed = 0;
  private waveDuration = 22;
  private bossSpawned = false;
  private activeBoss: Phaser.Physics.Arcade.Image | null = null;
  private bossMaxHp = 1;

  private invulnUntil = 0;
  private nextFireAt = 0;
  private nextSpawnAt = 0;
  private bossNextShotAt = 0;
  private comboCount = 0;
  private comboResetAt = 0;

  private activePointerId: number | null = null;
  private lastPointerPos: { x: number; y: number } | null = null;
  private pointerTarget: { x: number; y: number } | null = null;
  private userPaused = false;
  private systemPaused = false;
  private ended = false;

  private hudScore!: Phaser.GameObjects.Text;
  private hudCoins!: Phaser.GameObjects.Text;
  private shieldPips: Phaser.GameObjects.Rectangle[] = [];
  private bossBarBg!: Phaser.GameObjects.Rectangle;
  private bossBarFill!: Phaser.GameObjects.Rectangle;
  private bossLabel!: Phaser.GameObjects.Text;
  private waveBarFill!: Phaser.GameObjects.Rectangle;
  private waveChevron!: Phaser.GameObjects.Image;
  private waveBossMarker!: Phaser.GameObjects.Image;
  private waveTrackWidth = 790;
  private pauseOverlay?: Phaser.GameObjects.Container;

  private unsubPause?: () => void;
  private unsubPauseAudio?: () => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data: Partial<GameSceneData>): void {
    this.sector = Math.max(1, data.sector ?? 1);
    this.score = data.score ?? 0;
    this.revivedThisRun = Boolean(data.revivedThisRun);
    this.runCoins = 0;
    this.waveElapsed = 0;
    this.waveDuration = Math.min(28, 18 + this.sector * 1.5);
    this.bossSpawned = false;
    this.activeBoss = null;
    this.invulnUntil = 0;
    this.nextFireAt = 0;
    this.nextSpawnAt = 0;
    this.bossNextShotAt = 0;
    this.comboCount = 0;
    this.comboResetAt = 0;
    this.activePointerId = null;
    this.lastPointerPos = null;
    this.pointerTarget = null;
    this.userPaused = false;
    this.systemPaused = ytPlayables.isPaused();
    this.ended = false;
  }

  public create(): void {
    const { width, height } = this.scale;
    const save = saveManager.get();

    this.maxHp = 1 + save.upgrades.hull;
    this.hp = this.maxHp;

    createSpaceBackdrop(this);
    this.stars = createStarfield(this, 65);

    // Physics groups
    this.bullets = this.physics.add.group({ maxSize: 60 });
    this.enemyOrbs = this.physics.add.group({ maxSize: 40 });
    this.enemies = this.physics.add.group();
    this.coins = this.physics.add.group();

    // Player
    this.player = this.physics.add.image(width / 2, height - 250, 'player-ship');
    this.player.setCollideWorldBounds(true);
    this.player.setCircle(28, 16, 20);

    this.shieldAura = this.add.image(this.player.x, this.player.y, 'player-shield').setAlpha(0.35);

    // Keyboard controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
    }

    // Touch / Mouse 1:1 relative drag steering (tracks active pointer for multi-touch safety)
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      soundEngine.unlock();
      if (this.isEffectivelyPaused()) return;
      if (this.activePointerId === null && pointer.y > 140) {
        this.activePointerId = pointer.id;
        this.lastPointerPos = { x: pointer.x, y: pointer.y };
        this.pointerTarget = { x: this.player.x, y: this.player.y };
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (
        pointer.id !== this.activePointerId ||
        !pointer.isDown ||
        this.isEffectivelyPaused() ||
        !this.lastPointerPos ||
        !this.pointerTarget
      ) {
        return;
      }
      const sensitivity = pointer.wasTouch ? 1.15 : 1.0;
      const dx = (pointer.x - this.lastPointerPos.x) * sensitivity;
      const dy = (pointer.y - this.lastPointerPos.y) * sensitivity;
      this.lastPointerPos = { x: pointer.x, y: pointer.y };
      this.pointerTarget.x = Phaser.Math.Clamp(this.pointerTarget.x + dx, 48, width - 48);
      this.pointerTarget.y = Phaser.Math.Clamp(this.pointerTarget.y + dy, 210, height - 56);
    });

    const releasePointer = (pointer: Phaser.Input.Pointer) => {
      if (pointer.id !== this.activePointerId) return;
      this.activePointerId = null;
      this.lastPointerPos = null;
      this.pointerTarget = null;
    };

    this.input.on('pointerup', releasePointer);
    this.input.on('pointerupoutside', releasePointer);

    // Collisions
    this.physics.add.overlap(
      this.bullets,
      this.enemies,
      this.onBulletHitEnemy as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );
    this.physics.add.overlap(
      this.player,
      this.enemies,
      this.onPlayerHitHazard as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );
    this.physics.add.overlap(
      this.player,
      this.enemyOrbs,
      this.onPlayerHitOrb as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );
    this.physics.add.overlap(
      this.player,
      this.coins,
      this.onCollectCoin as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    );

    this.buildHud();

    // Sync with YouTube Playables system pause/resume (including ads)
    this.unsubPause = ytPlayables.onPauseChange((paused) => {
      this.systemPaused = paused;
      this.syncPauseState();
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubPause?.();
      this.unsubPause = undefined;
      this.unsubPauseAudio?.();
      this.unsubPauseAudio = undefined;
    });

    this.events.on('revive-player', () => {
      this.handleReviveGranted();
    });
  }

  private buildHud(): void {
    const { width } = this.scale;

    // Dark gradient vignette behind top HUD so text/pills stay legible over bright enemies/coins
    const hudVignette = this.add.graphics().setDepth(19);
    hudVignette.fillGradientStyle(0x030612, 0x030612, 0x030612, 0x030612, 0.95, 0.95, 0, 0);
    hudVignette.fillRect(0, 0, width, 210);

    // Frosted top HUD bar
    const hudBg = this.add.graphics().setDepth(20);
    hudBg.fillGradientStyle(0x060b1c, 0x060b1c, 0x0a132c, 0x0a132c, 0.88);
    hudBg.fillRect(0, 0, width, 146);
    hudBg.lineStyle(2, 0x38bdf8, 0.24);
    hudBg.lineBetween(0, 146, width, 146);

    // Left: Sector label + Score
    createText(this, 34, 22, `SECTOR ${this.sector}`, {
      fontSize: '21px',
      fontStyle: 'bold',
      color: '#38bdf8',
      letterSpacing: 2,
    }).setDepth(21);

    this.hudScore = createText(this, 34, 52, `${this.score}`, {
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setDepth(21);

    // Center: Coin Pill
    const coinPill = this.add.graphics().setDepth(21);
    coinPill.fillStyle(0x111a33, 0.94);
    coinPill.fillRoundedRect(width / 2 - 118, 26, 184, 58, 29);
    coinPill.lineStyle(2, 0xfacc15, 0.55);
    coinPill.strokeRoundedRect(width / 2 - 118, 26, 184, 58, 29);
    this.add.image(width / 2 - 78, 55, 'coin').setScale(0.76).setDepth(22);

    this.hudCoins = createText(this, width / 2 - 10, 55, `+${this.runCoins}`, {
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#fde047',
    })
      .setOrigin(0.5)
      .setDepth(22);

    // Right: Shield Pill backdrop + Icon + Pips
    this.shieldPips = [];
    const pipStep = 26;
    const shieldPillW = 68 + this.maxHp * pipStep;
    const shieldPillRight = width - 108;
    const shieldPillLeft = shieldPillRight - shieldPillW;

    const shieldPill = this.add.graphics().setDepth(21);
    shieldPill.fillStyle(0x111a33, 0.94);
    shieldPill.fillRoundedRect(shieldPillLeft, 26, shieldPillW, 58, 29);
    shieldPill.lineStyle(2, 0x38bdf8, 0.55);
    shieldPill.strokeRoundedRect(shieldPillLeft, 26, shieldPillW, 58, 29);

    this.add.image(shieldPillLeft + 30, 55, 'icon-shield').setScale(0.62).setDepth(22);
    for (let i = 0; i < this.maxHp; i++) {
      const pipX = shieldPillLeft + 64 + i * pipStep;
      const pip = this.add
        .rectangle(pipX, 55, 18, 30, 0x38bdf8)
        .setStrokeStyle(2, 0x7dd3fc)
        .setDepth(22);
      this.shieldPips.push(pip);
    }
    this.refreshShieldPips();

    // Pause button with generous 96x96 touch target
    const pauseBg = this.add
      .circle(width - 56, 55, 34, 0x111a33, 0.95)
      .setStrokeStyle(2.5, 0x38bdf8, 0.55)
      .setDepth(21);
    const pauseIcon = this.add.image(width - 56, 55, 'icon-pause').setScale(0.65).setDepth(22);

    const pauseZone = this.add
      .zone(width - 56, 55, 96, 96)
      .setDepth(23)
      .setInteractive({ useHandCursor: true });

    let pausePointerId: number | null = null;
    pauseZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.ended || this.systemPaused) return;
      pausePointerId = pointer.id;
      pauseBg.setScale(0.92);
      pauseIcon.setScale(0.6);
    });
    pauseZone.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const matched = pausePointerId === pointer.id;
      pausePointerId = null;
      pauseBg.setScale(1);
      pauseIcon.setScale(0.65);
      if (!matched || this.ended || this.systemPaused) return;
      soundEngine.unlock();
      soundEngine.playClick();
      this.toggleUserPause();
    });
    pauseZone.on('pointerout', () => {
      pausePointerId = null;
      pauseBg.setScale(1);
      pauseIcon.setScale(0.65);
    });

    // Sector wave progress bar with moving ship chevron & boss finish marker
    this.waveTrackWidth = width - 116;
    this.add
      .rectangle(34 + this.waveTrackWidth / 2, 122, this.waveTrackWidth, 12, 0x1e293b)
      .setStrokeStyle(1.5, 0x334155)
      .setDepth(21);
    this.waveBarFill = this.add
      .rectangle(34, 122, 0, 12, 0x38bdf8)
      .setOrigin(0, 0.5)
      .setDepth(22);
    this.waveChevron = this.add
      .image(34, 122, 'icon-chevron')
      .setScale(0.75)
      .setDepth(23);
    this.waveBossMarker = this.add
      .image(width - 50, 122, 'icon-boss')
      .setScale(0.72)
      .setDepth(23);

    // Boss HP bar (hidden until boss arrives)
    this.bossLabel = createText(this, width / 2, 162, 'SECTOR BOSS', {
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#fca5a5',
      letterSpacing: 3,
    })
      .setOrigin(0.5)
      .setDepth(22)
      .setVisible(false);
    this.bossBarBg = this.add
      .rectangle(width / 2, 188, 520, 16, 0x1e293b)
      .setStrokeStyle(2, 0xef4444, 0.5)
      .setDepth(21)
      .setVisible(false);
    this.bossBarFill = this.add
      .rectangle(width / 2 - 260, 188, 520, 16, 0xef4444)
      .setOrigin(0, 0.5)
      .setDepth(22)
      .setVisible(false);
  }

  private refreshShieldPips(): void {
    this.shieldPips.forEach((pip, idx) => {
      const active = idx < this.hp;
      pip.setFillStyle(active ? 0x38bdf8 : 0x1e293b, active ? 1 : 0.7);
      pip.setStrokeStyle(2, active ? 0x7dd3fc : 0x334155);
    });
  }

  private toggleUserPause(): void {
    this.userPaused = !this.userPaused;
    this.syncPauseState();
    if (this.userPaused) {
      this.showPauseOverlay();
    } else {
      this.hidePauseOverlay();
    }
  }

  private syncPauseState(): void {
    if (this.isEffectivelyPaused()) {
      this.activePointerId = null;
      this.lastPointerPos = null;
      this.pointerTarget = null;
      this.physics.world.pause();
    } else {
      this.physics.world.resume();
    }
  }

  private isEffectivelyPaused(): boolean {
    return this.userPaused || this.systemPaused || this.ended;
  }

  private showPauseOverlay(): void {
    if (this.pauseOverlay) return;
    const { width, height } = this.scale;

    const container = this.add.container(0, 0).setDepth(50);
    const dim = this.add.rectangle(width / 2, height / 2, width, height, 0x040712, 0.82);
    const panel = createPanel(this, width / 2, height / 2, 640, 740, 0x38bdf8, 0x111a33, 0.96, 40);
    const badge = createPillBadge(
      this,
      width / 2,
      height / 2 - 282,
      `SECTOR ${this.sector}`,
      0x0f172a,
      0x38bdf8,
      '#7dd3fc',
      '18px'
    );
    const title = createText(this, width / 2, height / 2 - 210, 'GAME PAUSED', {
      fontSize: '50px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(0.5);

    const resumeBtn = createNeonButton(
      this,
      width / 2,
      height / 2 - 96,
      480,
      102,
      'RESUME',
      { fill: 0x0ea5e9, fillBottom: 0x0369a1, stroke: 0x7dd3fc, fontSize: '34px', icon: 'icon-play' },
      () => this.toggleUserPause()
    );

    const restartBtn = createNeonButton(
      this,
      width / 2,
      height / 2 + 24,
      480,
      94,
      'RESTART SECTOR',
      { fill: 0x1e293b, fillBottom: 0x0f172a, stroke: 0xa855f7, fontSize: '30px', icon: 'icon-restart' },
      () => {
        this.hidePauseOverlay();
        this.scene.restart({
          sector: this.sector,
          score: 0,
          revivedThisRun: false,
        });
      }
    );

    const getSoundStyle = (muted: boolean) =>
      muted
        ? { fill: 0x3f1d2b, fillBottom: 0x1f121d, stroke: 0xf43f5e }
        : { fill: 0x065f46, fillBottom: 0x064e3b, stroke: 0x34d399 };

    const mutedNow = soundEngine.isMuted();
    const initialSoundStyle = getSoundStyle(mutedNow);
    const soundBtn = createNeonButton(
      this,
      width / 2,
      height / 2 + 138,
      480,
      94,
      mutedNow ? 'SOUND: OFF' : 'SOUND: ON',
      {
        ...initialSoundStyle,
        fontSize: '30px',
        icon: mutedNow ? 'icon-sound-off' : 'icon-sound-on',
      },
      () => {
        toggleUserSound();
        const muted = soundEngine.isMuted();
        const nextStyle = getSoundStyle(muted);
        soundBtn.setLabel(muted ? 'SOUND: OFF' : 'SOUND: ON');
        soundBtn.setIcon(muted ? 'icon-sound-off' : 'icon-sound-on');
        soundBtn.setStyleColors(nextStyle.fill, nextStyle.fillBottom, nextStyle.stroke);
      }
    );

    this.unsubPauseAudio?.();
    this.unsubPauseAudio = ytPlayables.onAudioChange(() => {
      const muted = soundEngine.isMuted();
      const nextStyle = getSoundStyle(muted);
      soundBtn.setLabel(muted ? 'SOUND: OFF' : 'SOUND: ON');
      soundBtn.setIcon(muted ? 'icon-sound-off' : 'icon-sound-on');
      soundBtn.setStyleColors(nextStyle.fill, nextStyle.fillBottom, nextStyle.stroke);
    });

    const quitBtn = createNeonButton(
      this,
      width / 2,
      height / 2 + 254,
      480,
      88,
      'EXIT TO MENU',
      { fill: 0x1e293b, stroke: 0x64748b, fontSize: '28px' },
      () => {
        this.scene.start('MenuScene');
      }
    );

    container.add([
      dim,
      panel,
      badge,
      title,
      resumeBtn.container,
      restartBtn.container,
      soundBtn.container,
      quitBtn.container,
    ]);
    this.pauseOverlay = container;
  }

  private hidePauseOverlay(): void {
    this.unsubPauseAudio?.();
    this.unsubPauseAudio = undefined;
    this.pauseOverlay?.destroy(true);
    this.pauseOverlay = undefined;
  }

  public update(time: number, delta: number): void {
    if (this.isEffectivelyPaused()) return;

    const dt = Math.min(delta / 1000, 0.05);
    updateStarfield(this, this.stars, dt, this.bossSpawned ? 1.5 : 1.1);

    this.updatePlayerMovement(dt);
    this.updateAutoFire(time);
    this.updateWaveLogic(time, dt);
    this.updateEnemies(time, dt);
    this.updateCoins(dt);
    this.cleanupOffscreen();

    // Update invulnerability & diegetic shield ring around the ship
    if (time < this.invulnUntil) {
      this.player.setAlpha(Math.sin(time * 0.03) > 0 ? 1 : 0.35);
      this.shieldAura.setAlpha(0.8);
      this.shieldAura.setScale(1.12);
    } else {
      this.player.setAlpha(1);
      const hasBufferShield = this.hp > 1;
      this.shieldAura.setAlpha(hasBufferShield ? 0.52 : 0.2);
      this.shieldAura.setScale(hasBufferShield ? 1.04 : 0.94);
    }
    this.shieldAura.setPosition(this.player.x, this.player.y);

    if (this.comboCount > 0 && time > this.comboResetAt) {
      this.comboCount = 0;
    }
  }

  private updatePlayerMovement(dt: number): void {
    const speed = 680;
    let vx = 0;
    let vy = 0;

    if (this.cursors && this.wasd) {
      if (this.cursors.left.isDown || this.wasd.left.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.wasd.right.isDown) vx += 1;
      if (this.cursors.up.isDown || this.wasd.up.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.wasd.down.isDown) vy += 1;
    }

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      this.player.setVelocity((vx / len) * speed, (vy / len) * speed);
      this.activePointerId = null;
      this.lastPointerPos = null;
      this.pointerTarget = null;
    } else if (this.pointerTarget) {
      const dx = this.pointerTarget.x - this.player.x;
      const dy = this.pointerTarget.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 4) {
        const followSpeed = Math.min(1800, dist * 22);
        this.player.setVelocity((dx / dist) * followSpeed, (dy / dist) * followSpeed);
      } else {
        this.player.setVelocity(0, 0);
      }
    } else {
      this.player.setVelocity(0, 0);
    }

    // Clamp top below HUD
    if (this.player.y < 210) {
      this.player.y = 210;
    }
    this.player.rotation = Phaser.Math.Clamp((this.player.body?.velocity.x ?? 0) * 0.00035, -0.22, 0.22);
    void dt;
  }

  private updateAutoFire(time: number): void {
    if (time < this.nextFireAt) return;

    const upgrades = saveManager.get().upgrades;
    const fireIntervalMs = Math.max(95, 220 - upgrades.fireRate * 24);
    this.nextFireAt = time + fireIntervalMs;

    const spread = upgrades.spread;
    if (spread === 0) {
      this.spawnBullet(this.player.x, this.player.y - 48, 0, -1360);
    } else if (spread === 1) {
      this.spawnBullet(this.player.x - 22, this.player.y - 40, -50, -1360);
      this.spawnBullet(this.player.x + 22, this.player.y - 40, 50, -1360);
    } else {
      this.spawnBullet(this.player.x, this.player.y - 48, 0, -1400);
      this.spawnBullet(this.player.x - 26, this.player.y - 36, -170, -1340);
      this.spawnBullet(this.player.x + 26, this.player.y - 36, 170, -1340);
    }

    soundEngine.playShoot();
  }

  private spawnBullet(x: number, y: number, vx: number, vy: number): void {
    const bullet = this.bullets.get(x, y, 'bullet-cyan') as Phaser.Physics.Arcade.Image | null;
    if (!bullet) return;
    bullet.enableBody(true, x, y, true, true);
    bullet.setVelocity(vx, vy);
  }

  private updateWaveLogic(time: number, dt: number): void {
    if (!this.bossSpawned) {
      this.waveElapsed += dt;
      const pct = Phaser.Math.Clamp(this.waveElapsed / this.waveDuration, 0, 1);
      this.waveBarFill.width = this.waveTrackWidth * pct;
      this.waveChevron.setPosition(34 + this.waveTrackWidth * pct, 122);

      if (time >= this.nextSpawnAt) {
        this.spawnEnemyWave();
        const interval = Math.max(380, 960 - this.sector * 65);
        this.nextSpawnAt = time + interval;
      }

      if (this.waveElapsed >= this.waveDuration) {
        this.spawnSectorBoss(time);
      }
    } else if (this.activeBoss && this.activeBoss.active) {
      const hpVal = (this.activeBoss.getData('hp') as number) ?? 0;
      const pct = Phaser.Math.Clamp(hpVal / this.bossMaxHp, 0, 1);
      this.bossBarFill.width = 520 * pct;
    }
  }

  private spawnEnemyWave(): void {
    const { width } = this.scale;
    const x = Phaser.Math.Between(72, width - 72);
    const roll = Math.random();

    let kind: EnemyKind = 'drone';
    if (roll > 0.78 && this.sector >= 2) {
      kind = 'spinner';
    } else if (roll > 0.5) {
      kind = 'charger';
    }

    const texture =
      kind === 'spinner'
        ? 'enemy-spinner'
        : kind === 'charger'
          ? 'enemy-charger'
          : 'enemy-drone';

    const enemy = this.enemies.create(x, -52, texture) as Phaser.Physics.Arcade.Image;
    enemy.setData('kind', kind);

    if (kind === 'drone') {
      enemy.setData('hp', 1 + Math.floor(this.sector / 3));
      enemy.setData('coins', 1);
      enemy.setData('points', 25);
      enemy.setVelocity(Phaser.Math.Between(-70, 70), 290 + this.sector * 28);
    } else if (kind === 'charger') {
      enemy.setData('hp', 2 + Math.floor(this.sector / 3));
      enemy.setData('coins', 2);
      enemy.setData('points', 45);
      const dx = this.player.x - x;
      enemy.setVelocity(Phaser.Math.Clamp(dx * 0.45, -260, 260), 420 + this.sector * 32);
    } else {
      enemy.setData('hp', 5 + this.sector * 2);
      enemy.setData('coins', 4);
      enemy.setData('points', 110);
      enemy.setVelocity(Phaser.Math.Between(-90, 90), 190 + this.sector * 16);
    }
  }

  private spawnSectorBoss(time: number): void {
    this.bossSpawned = true;
    const { width } = this.scale;

    const boss = this.enemies.create(width / 2, -110, 'enemy-boss') as Phaser.Physics.Arcade.Image;
    this.bossMaxHp = 28 + this.sector * 14;
    boss.setData('kind', 'boss' as EnemyKind);
    boss.setData('hp', this.bossMaxHp);
    boss.setData('coins', 15 + this.sector * 5);
    boss.setData('points', 500 + this.sector * 150);
    boss.setData('dir', 1);
    boss.setCircle(64, 20, 20);

    this.activeBoss = boss;
    this.bossNextShotAt = time + 1200;
    this.waveChevron.setVisible(false);
    this.waveBossMarker.setVisible(false);
    this.bossLabel.setVisible(true);
    this.bossBarBg.setVisible(true);
    this.bossBarFill.setVisible(true);
    this.bossBarFill.width = 520;

    // Warning banner
    const warn = createText(this, width / 2, 440, `SECTOR ${this.sector} BOSS INCOMING`, {
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#f87171',
      stroke: '#050814',
      strokeThickness: 8,
    })
      .setOrigin(0.5)
      .setDepth(30);

    this.tweens.add({
      targets: warn,
      alpha: 0,
      duration: 1500,
      delay: 700,
      onComplete: () => warn.destroy(),
    });
  }

  private updateEnemies(time: number, dt: number): void {
    const { width } = this.scale;
    for (const obj of this.enemies.getChildren()) {
      const enemy = obj as Phaser.Physics.Arcade.Image;
      if (!enemy.active) continue;
      const kind = enemy.getData('kind') as EnemyKind;

      if (kind === 'spinner') {
        enemy.rotation += 2.6 * dt;
      } else if (kind === 'boss') {
        if (enemy.y < 310) {
          enemy.setVelocity(0, 180);
        } else {
          const dir = (enemy.getData('dir') as number) || 1;
          const speed = 220 + this.sector * 24;
          enemy.setVelocity(dir * speed, 0);
          if (enemy.x > width - 128) enemy.setData('dir', -1);
          if (enemy.x < 128) enemy.setData('dir', 1);

          if (time >= this.bossNextShotAt) {
            this.bossNextShotAt = time + Math.max(550, 1150 - this.sector * 70);
            this.fireBossOrbs(enemy.x, enemy.y + 68);
          }
        }
      }
    }
  }

  private fireBossOrbs(x: number, y: number): void {
    const angles = [-0.32, 0, 0.32];
    const speed = 480 + this.sector * 36;
    for (const offset of angles) {
      const orb = this.enemyOrbs.get(x, y, 'enemy-orb') as Phaser.Physics.Arcade.Image | null;
      if (!orb) continue;
      orb.enableBody(true, x, y, true, true);
      orb.setVelocity(Math.sin(offset) * speed, Math.cos(offset) * speed);
    }
  }

  private updateCoins(dt: number): void {
    const magnetRadius = 180 + saveManager.get().upgrades.magnet * 110;

    for (const obj of this.coins.getChildren()) {
      const coin = obj as Phaser.Physics.Arcade.Image;
      if (!coin.active) continue;

      const dx = this.player.x - coin.x;
      const dy = this.player.y - coin.y;
      const dist = Math.hypot(dx, dy);

      if (dist < magnetRadius && dist > 2) {
        const pull = 760;
        coin.setVelocity((dx / dist) * pull, (dy / dist) * pull);
      } else {
        coin.setVelocity(0, 230);
      }
    }
    void dt;
  }

  private cleanupOffscreen(): void {
    const { height, width } = this.scale;

    for (const obj of this.bullets.getChildren()) {
      const b = obj as Phaser.Physics.Arcade.Image;
      if (b.active && (b.y < -60 || b.x < -60 || b.x > width + 60)) {
        b.disableBody(true, true);
      }
    }

    for (const obj of this.enemyOrbs.getChildren()) {
      const o = obj as Phaser.Physics.Arcade.Image;
      if (o.active && (o.y > height + 60 || o.x < -60 || o.x > width + 60)) {
        o.disableBody(true, true);
      }
    }

    for (const obj of this.enemies.getChildren()) {
      const e = obj as Phaser.Physics.Arcade.Image;
      if (e.active && e.y > height + 100 && e.getData('kind') !== 'boss') {
        e.destroy();
      }
    }

    for (const obj of this.coins.getChildren()) {
      const c = obj as Phaser.Physics.Arcade.Image;
      if (c.active && c.y > height + 60) {
        c.destroy();
      }
    }
  }

  private onBulletHitEnemy(
    bulletObj: Phaser.GameObjects.GameObject,
    enemyObj: Phaser.GameObjects.GameObject
  ): void {
    const bullet = bulletObj as Phaser.Physics.Arcade.Image;
    const enemy = enemyObj as Phaser.Physics.Arcade.Image;
    if (!bullet.active || !enemy.active) return;

    bullet.disableBody(true, true);

    const hp = ((enemy.getData('hp') as number) ?? 1) - 1;
    enemy.setData('hp', hp);

    if (hp > 0) {
      soundEngine.playHit();
      enemy.setTintFill(0xffffff);
      this.time.delayedCall(55, () => {
        if (enemy.active) enemy.clearTint();
      });
      return;
    }

    this.destroyEnemy(enemy);
  }

  private destroyEnemy(enemy: Phaser.Physics.Arcade.Image): void {
    const kind = enemy.getData('kind') as EnemyKind;
    const points = (enemy.getData('points') as number) ?? 25;
    const coinDrop = (enemy.getData('coins') as number) ?? 1;

    this.comboCount = Math.min(8, this.comboCount + 1);
    this.comboResetAt = this.time.now + 2000;
    const multiplier = 1 + Math.floor(this.comboCount / 3);
    this.score += points * multiplier;
    this.hudScore.setText(`${this.score}`);

    this.spawnBurst(enemy.x, enemy.y, kind === 'boss' ? 0xf87171 : 0x38bdf8, kind === 'boss' ? 28 : 10);
    soundEngine.playExplosion();

    // Drop coins
    const drops = kind === 'boss' ? 8 : Math.min(3, coinDrop);
    const valuePerDrop = Math.max(1, Math.round(coinDrop / drops));
    for (let i = 0; i < drops; i++) {
      const c = this.coins.create(
        enemy.x + Phaser.Math.Between(-36, 36),
        enemy.y + Phaser.Math.Between(-24, 24),
        'coin'
      ) as Phaser.Physics.Arcade.Image;
      c.setData('value', valuePerDrop);
      c.setVelocity(Phaser.Math.Between(-90, 90), 190);
    }

    enemy.destroy();

    if (kind === 'boss') {
      this.activeBoss = null;
      this.bossLabel.setVisible(false);
      this.bossBarBg.setVisible(false);
      this.bossBarFill.setVisible(false);
      this.handleSectorCleared();
    }
  }

  private onCollectCoin(
    _playerObj: Phaser.GameObjects.GameObject,
    coinObj: Phaser.GameObjects.GameObject
  ): void {
    const coin = coinObj as Phaser.Physics.Arcade.Image;
    if (!coin.active) return;
    const val = (coin.getData('value') as number) ?? 1;
    coin.destroy();

    this.runCoins += val;
    this.score += val * 10;
    this.hudCoins.setText(`+${this.runCoins}`);
    this.hudScore.setText(`${this.score}`);
    soundEngine.playCoin();
  }

  private onPlayerHitHazard(
    _playerObj: Phaser.GameObjects.GameObject,
    enemyObj: Phaser.GameObjects.GameObject
  ): void {
    const enemy = enemyObj as Phaser.Physics.Arcade.Image;
    if (!enemy.active) return;
    if (enemy.getData('kind') !== 'boss') {
      this.spawnBurst(enemy.x, enemy.y, 0xf43f5e, 10);
      enemy.destroy();
    }
    this.applyPlayerDamage();
  }

  private onPlayerHitOrb(
    _playerObj: Phaser.GameObjects.GameObject,
    orbObj: Phaser.GameObjects.GameObject
  ): void {
    const orb = orbObj as Phaser.Physics.Arcade.Image;
    if (!orb.active) return;
    orb.disableBody(true, true);
    this.applyPlayerDamage();
  }

  private applyPlayerDamage(): void {
    if (this.ended || this.time.now < this.invulnUntil) return;

    this.hp -= 1;
    this.refreshShieldPips();
    this.invulnUntil = this.time.now + 1600;
    this.cameras.main.shake(180, 0.012);
    soundEngine.playDamage();
    this.spawnBurst(this.player.x, this.player.y, 0x38bdf8, 14);

    if (this.hp <= 0) {
      this.handlePlayerDefeated();
    }
  }

  private spawnBurst(x: number, y: number, tint: number, count: number): void {
    const emitter = this.add.particles(x, y, 'particle-spark', {
      speed: { min: 90, max: 380 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 380,
      tint,
      emitting: false,
    });
    emitter.explode(count);
    this.time.delayedCall(420, () => emitter.destroy());
  }

  private handleSectorCleared(): void {
    if (this.ended) return;
    this.ended = true;
    this.physics.world.pause();
    soundEngine.playLevelClear();

    const save = saveManager.get();
    save.coins += this.runCoins;
    if (this.score > save.highScore) save.highScore = this.score;
    if (this.sector + 1 > save.highestSector) save.highestSector = this.sector + 1;
    void saveManager.persist();
    void ytPlayables.sendScore(this.score);

    this.time.delayedCall(450, () => {
      this.scene.start('LevelCompleteScene', {
        sector: this.sector,
        score: this.score,
        coinsEarned: this.runCoins,
        revivedThisRun: this.revivedThisRun,
      });
    });
  }

  private handlePlayerDefeated(): void {
    if (this.ended) return;
    this.ended = true;
    this.physics.world.pause();
    void ytPlayables.sendScore(this.score);

    this.scene.pause();
    this.scene.launch('GameOverScene', {
      sector: this.sector,
      score: this.score,
      coinsEarned: this.runCoins,
      canRevive: !this.revivedThisRun,
    });
  }

  private handleReviveGranted(): void {
    this.revivedThisRun = true;
    this.ended = false;
    this.hp = this.maxHp;
    this.refreshShieldPips();
    this.invulnUntil = this.time.now + 2600;

    // Clear nearby enemy orbs & non-boss enemies for a clean second chance
    for (const obj of this.enemyOrbs.getChildren()) {
      (obj as Phaser.Physics.Arcade.Image).disableBody(true, true);
    }
    for (const obj of this.enemies.getChildren()) {
      const e = obj as Phaser.Physics.Arcade.Image;
      if (e.active && e.getData('kind') !== 'boss') {
        this.spawnBurst(e.x, e.y, 0x38bdf8, 8);
        e.destroy();
      }
    }

    this.physics.world.resume();
    this.scene.resume();
    soundEngine.playRewardEarned();
  }
}
