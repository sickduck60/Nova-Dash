import Phaser from 'phaser';

export function generateGameTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists('player-ship')) return;

  // Player ship (88x96)
  const ship = scene.make.graphics({ x: 0, y: 0 });
  ship.fillStyle(0x0ea5e9, 0.25);
  ship.fillCircle(44, 52, 36);
  ship.fillStyle(0x38bdf8, 1);
  ship.fillTriangle(44, 4, 80, 84, 44, 68);
  ship.fillStyle(0x7dd3fc, 1);
  ship.fillTriangle(44, 4, 8, 84, 44, 68);
  ship.fillStyle(0xffffff, 1);
  ship.fillTriangle(44, 20, 58, 60, 30, 60);
  ship.fillStyle(0xfacc15, 1);
  ship.fillCircle(44, 74, 8);
  ship.generateTexture('player-ship', 88, 96);
  ship.destroy();

  // Player shield aura (128x128)
  const shield = scene.make.graphics({ x: 0, y: 0 });
  shield.lineStyle(5, 0x38bdf8, 0.9);
  shield.strokeCircle(64, 64, 56);
  shield.fillStyle(0x38bdf8, 0.14);
  shield.fillCircle(64, 64, 56);
  shield.generateTexture('player-shield', 128, 128);
  shield.destroy();

  // Laser bullet (20x48)
  const bullet = scene.make.graphics({ x: 0, y: 0 });
  bullet.fillStyle(0x38bdf8, 0.45);
  bullet.fillRoundedRect(2, 0, 16, 48, 8);
  bullet.fillStyle(0xe0f2fe, 1);
  bullet.fillRoundedRect(6, 4, 8, 40, 4);
  bullet.generateTexture('bullet-cyan', 20, 48);
  bullet.destroy();

  // Enemy Drone (68x68)
  const drone = scene.make.graphics({ x: 0, y: 0 });
  drone.fillStyle(0xf43f5e, 0.25);
  drone.fillCircle(34, 34, 32);
  drone.fillStyle(0xf43f5e, 1);
  drone.fillPoints(
    [
      new Phaser.Geom.Point(34, 64),
      new Phaser.Geom.Point(64, 24),
      new Phaser.Geom.Point(34, 4),
      new Phaser.Geom.Point(4, 24),
    ],
    true
  );
  drone.fillStyle(0xfda4af, 1);
  drone.fillCircle(34, 28, 10);
  drone.generateTexture('enemy-drone', 68, 68);
  drone.destroy();

  // Enemy Charger (60x76)
  const charger = scene.make.graphics({ x: 0, y: 0 });
  charger.fillStyle(0xf59e0b, 0.28);
  charger.fillCircle(30, 38, 30);
  charger.fillStyle(0xf59e0b, 1);
  charger.fillTriangle(30, 72, 56, 12, 30, 24);
  charger.fillStyle(0xfbbf24, 1);
  charger.fillTriangle(30, 72, 4, 12, 30, 24);
  charger.fillStyle(0xffffff, 0.9);
  charger.fillCircle(30, 36, 8);
  charger.generateTexture('enemy-charger', 60, 76);
  charger.destroy();

  // Enemy Heavy Spinner (96x96)
  const spinner = scene.make.graphics({ x: 0, y: 0 });
  spinner.fillStyle(0xa855f7, 0.25);
  spinner.fillCircle(48, 48, 44);
  spinner.fillStyle(0xc026d3, 1);
  spinner.fillRoundedRect(16, 16, 64, 64, 16);
  spinner.lineStyle(6, 0xf0abfc, 1);
  spinner.strokeRoundedRect(16, 16, 64, 64, 16);
  spinner.fillStyle(0xffffff, 1);
  spinner.fillCircle(48, 48, 14);
  spinner.generateTexture('enemy-spinner', 96, 96);
  spinner.destroy();

  // Sector Boss (168x168)
  const boss = scene.make.graphics({ x: 0, y: 0 });
  boss.fillStyle(0xef4444, 0.25);
  boss.fillCircle(84, 84, 80);
  boss.fillStyle(0x991b1b, 1);
  boss.fillCircle(84, 84, 60);
  boss.lineStyle(8, 0xf87171, 1);
  boss.strokeCircle(84, 84, 60);
  boss.fillStyle(0xfacc15, 1);
  boss.fillTriangle(84, 132, 112, 72, 56, 72);
  boss.fillStyle(0xffffff, 1);
  boss.fillCircle(84, 72, 16);
  boss.generateTexture('enemy-boss', 168, 168);
  boss.destroy();

  // Star Coin (44x44)
  const coin = scene.make.graphics({ x: 0, y: 0 });
  coin.fillStyle(0xfacc15, 0.3);
  coin.fillCircle(22, 22, 22);
  coin.fillStyle(0xfacc15, 1);
  coin.fillCircle(22, 22, 16);
  coin.lineStyle(4, 0xfef08a, 1);
  coin.strokeCircle(22, 22, 16);
  coin.fillStyle(0xca8a04, 1);
  coin.fillRect(20, 12, 4, 20);
  coin.generateTexture('coin', 44, 44);
  coin.destroy();

  // Spark particle (24x24)
  const spark = scene.make.graphics({ x: 0, y: 0 });
  spark.fillStyle(0xffffff, 1);
  spark.fillCircle(12, 12, 10);
  spark.generateTexture('particle-spark', 24, 24);
  spark.destroy();

  // Background Star (8x8)
  const star = scene.make.graphics({ x: 0, y: 0 });
  star.fillStyle(0xffffff, 1);
  star.fillCircle(4, 4, 4);
  star.generateTexture('star-dot', 8, 8);
  star.destroy();

  // Enemy plasma orb (28x28)
  const orb = scene.make.graphics({ x: 0, y: 0 });
  orb.fillStyle(0xf43f5e, 0.35);
  orb.fillCircle(14, 14, 14);
  orb.fillStyle(0xfda4af, 1);
  orb.fillCircle(14, 14, 8);
  orb.generateTexture('enemy-orb', 28, 28);
  orb.destroy();
}
