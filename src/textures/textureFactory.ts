import Phaser from 'phaser';

export function generateGameTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists('player-ship')) return;

  // Player ship (44x48)
  const ship = scene.make.graphics({ x: 0, y: 0 });
  ship.fillStyle(0x0ea5e9, 0.25);
  ship.fillCircle(22, 26, 18);
  ship.fillStyle(0x38bdf8, 1);
  ship.fillTriangle(22, 2, 40, 42, 22, 34);
  ship.fillStyle(0x7dd3fc, 1);
  ship.fillTriangle(22, 2, 4, 42, 22, 34);
  ship.fillStyle(0xffffff, 1);
  ship.fillTriangle(22, 10, 29, 30, 15, 30);
  ship.fillStyle(0xfacc15, 1);
  ship.fillCircle(22, 37, 4);
  ship.generateTexture('player-ship', 44, 48);
  ship.destroy();

  // Player shield aura (64x64)
  const shield = scene.make.graphics({ x: 0, y: 0 });
  shield.lineStyle(3, 0x38bdf8, 0.9);
  shield.strokeCircle(32, 32, 28);
  shield.fillStyle(0x38bdf8, 0.14);
  shield.fillCircle(32, 32, 28);
  shield.generateTexture('player-shield', 64, 64);
  shield.destroy();

  // Laser bullet (10x24)
  const bullet = scene.make.graphics({ x: 0, y: 0 });
  bullet.fillStyle(0x38bdf8, 0.45);
  bullet.fillRoundedRect(1, 0, 8, 24, 4);
  bullet.fillStyle(0xe0f2fe, 1);
  bullet.fillRoundedRect(3, 2, 4, 20, 2);
  bullet.generateTexture('bullet-cyan', 10, 24);
  bullet.destroy();

  // Enemy Drone (34x34)
  const drone = scene.make.graphics({ x: 0, y: 0 });
  drone.fillStyle(0xf43f5e, 0.25);
  drone.fillCircle(17, 17, 16);
  drone.fillStyle(0xf43f5e, 1);
  drone.fillPoints(
    [
      new Phaser.Geom.Point(17, 32),
      new Phaser.Geom.Point(32, 12),
      new Phaser.Geom.Point(17, 2),
      new Phaser.Geom.Point(2, 12),
    ],
    true
  );
  drone.fillStyle(0xfda4af, 1);
  drone.fillCircle(17, 14, 5);
  drone.generateTexture('enemy-drone', 34, 34);
  drone.destroy();

  // Enemy Charger (30x38)
  const charger = scene.make.graphics({ x: 0, y: 0 });
  charger.fillStyle(0xf59e0b, 0.28);
  charger.fillCircle(15, 19, 15);
  charger.fillStyle(0xf59e0b, 1);
  charger.fillTriangle(15, 36, 28, 6, 15, 12);
  charger.fillStyle(0xfbbf24, 1);
  charger.fillTriangle(15, 36, 2, 6, 15, 12);
  charger.fillStyle(0xffffff, 0.9);
  charger.fillCircle(15, 18, 4);
  charger.generateTexture('enemy-charger', 30, 38);
  charger.destroy();

  // Enemy Heavy Spinner (48x48)
  const spinner = scene.make.graphics({ x: 0, y: 0 });
  spinner.fillStyle(0xa855f7, 0.25);
  spinner.fillCircle(24, 24, 22);
  spinner.fillStyle(0xc026d3, 1);
  spinner.fillRoundedRect(8, 8, 32, 32, 8);
  spinner.lineStyle(3, 0xf0abfc, 1);
  spinner.strokeRoundedRect(8, 8, 32, 32, 8);
  spinner.fillStyle(0xffffff, 1);
  spinner.fillCircle(24, 24, 7);
  spinner.generateTexture('enemy-spinner', 48, 48);
  spinner.destroy();

  // Sector Boss (84x84)
  const boss = scene.make.graphics({ x: 0, y: 0 });
  boss.fillStyle(0xef4444, 0.25);
  boss.fillCircle(42, 42, 40);
  boss.fillStyle(0x991b1b, 1);
  boss.fillCircle(42, 42, 30);
  boss.lineStyle(4, 0xf87171, 1);
  boss.strokeCircle(42, 42, 30);
  boss.fillStyle(0xfacc15, 1);
  boss.fillTriangle(42, 66, 56, 36, 28, 36);
  boss.fillStyle(0xffffff, 1);
  boss.fillCircle(42, 36, 8);
  boss.generateTexture('enemy-boss', 84, 84);
  boss.destroy();

  // Star Coin (22x22)
  const coin = scene.make.graphics({ x: 0, y: 0 });
  coin.fillStyle(0xfacc15, 0.3);
  coin.fillCircle(11, 11, 11);
  coin.fillStyle(0xfacc15, 1);
  coin.fillCircle(11, 11, 8);
  coin.lineStyle(2, 0xfef08a, 1);
  coin.strokeCircle(11, 11, 8);
  coin.fillStyle(0xca8a04, 1);
  coin.fillRect(10, 6, 2, 10);
  coin.generateTexture('coin', 22, 22);
  coin.destroy();

  // Spark particle (12x12)
  const spark = scene.make.graphics({ x: 0, y: 0 });
  spark.fillStyle(0xffffff, 1);
  spark.fillCircle(6, 6, 5);
  spark.generateTexture('particle-spark', 12, 12);
  spark.destroy();

  // Background Star (4x4)
  const star = scene.make.graphics({ x: 0, y: 0 });
  star.fillStyle(0xffffff, 1);
  star.fillCircle(2, 2, 2);
  star.generateTexture('star-dot', 4, 4);
  star.destroy();

  // Enemy plasma orb (14x14)
  const orb = scene.make.graphics({ x: 0, y: 0 });
  orb.fillStyle(0xf43f5e, 0.35);
  orb.fillCircle(7, 7, 7);
  orb.fillStyle(0xfda4af, 1);
  orb.fillCircle(7, 7, 4);
  orb.generateTexture('enemy-orb', 14, 14);
  orb.destroy();
}
