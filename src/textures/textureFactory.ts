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

  // --- Crisp Vector UI Icons (48x48) ---
  // Play / Launch icon
  const playIcon = scene.make.graphics({ x: 0, y: 0 });
  playIcon.fillStyle(0xffffff, 1);
  playIcon.fillTriangle(14, 10, 38, 24, 14, 38);
  playIcon.generateTexture('icon-play', 48, 48);
  playIcon.destroy();

  // Video Ad icon (rounded play badge)
  const adIcon = scene.make.graphics({ x: 0, y: 0 });
  adIcon.lineStyle(3.5, 0xffffff, 1);
  adIcon.strokeRoundedRect(6, 10, 36, 28, 8);
  adIcon.fillStyle(0xffffff, 1);
  adIcon.fillTriangle(20, 17, 31, 24, 20, 31);
  adIcon.generateTexture('icon-ad', 48, 48);
  adIcon.destroy();

  // Shield icon
  const shieldIcon = scene.make.graphics({ x: 0, y: 0 });
  shieldIcon.fillStyle(0x38bdf8, 1);
  shieldIcon.fillPoints(
    [
      new Phaser.Geom.Point(24, 6),
      new Phaser.Geom.Point(40, 13),
      new Phaser.Geom.Point(37, 30),
      new Phaser.Geom.Point(24, 42),
      new Phaser.Geom.Point(11, 30),
      new Phaser.Geom.Point(8, 13),
    ],
    true
  );
  shieldIcon.fillStyle(0xe0f2fe, 0.45);
  shieldIcon.fillTriangle(24, 10, 35, 16, 24, 37);
  shieldIcon.generateTexture('icon-shield', 48, 48);
  shieldIcon.destroy();

  // Trophy / Best score icon
  const trophyIcon = scene.make.graphics({ x: 0, y: 0 });
  trophyIcon.fillStyle(0xfacc15, 1);
  trophyIcon.fillRoundedRect(13, 8, 22, 18, 6);
  trophyIcon.fillRect(21, 26, 6, 8);
  trophyIcon.fillRoundedRect(15, 34, 18, 6, 3);
  trophyIcon.lineStyle(3, 0xfacc15, 1);
  trophyIcon.strokeCircle(11, 16, 5);
  trophyIcon.strokeCircle(37, 16, 5);
  trophyIcon.generateTexture('icon-trophy', 48, 48);
  trophyIcon.destroy();

  // Bolt / Fire rate icon
  const boltIcon = scene.make.graphics({ x: 0, y: 0 });
  boltIcon.fillStyle(0x38bdf8, 1);
  boltIcon.fillPoints(
    [
      new Phaser.Geom.Point(27, 6),
      new Phaser.Geom.Point(12, 26),
      new Phaser.Geom.Point(23, 26),
      new Phaser.Geom.Point(20, 42),
      new Phaser.Geom.Point(36, 21),
      new Phaser.Geom.Point(25, 21),
    ],
    true
  );
  boltIcon.generateTexture('icon-bolt', 48, 48);
  boltIcon.destroy();

  // Magnet icon
  const magnetIcon = scene.make.graphics({ x: 0, y: 0 });
  magnetIcon.lineStyle(7, 0xf472b6, 1);
  magnetIcon.beginPath();
  magnetIcon.arc(24, 22, 13, Math.PI, 0, false);
  magnetIcon.strokePath();
  magnetIcon.fillStyle(0xf472b6, 1);
  magnetIcon.fillRect(7.5, 22, 7, 12);
  magnetIcon.fillRect(33.5, 22, 7, 12);
  magnetIcon.fillStyle(0xe2e8f0, 1);
  magnetIcon.fillRect(7.5, 32, 7, 6);
  magnetIcon.fillRect(33.5, 32, 7, 6);
  magnetIcon.generateTexture('icon-magnet', 48, 48);
  magnetIcon.destroy();

  // Multi-barrel icon
  const barrelIcon = scene.make.graphics({ x: 0, y: 0 });
  barrelIcon.fillStyle(0xa855f7, 1);
  barrelIcon.fillRoundedRect(10, 14, 7, 24, 3);
  barrelIcon.fillRoundedRect(20.5, 8, 7, 30, 3);
  barrelIcon.fillRoundedRect(31, 14, 7, 24, 3);
  barrelIcon.fillStyle(0xf0abfc, 1);
  barrelIcon.fillCircle(13.5, 11, 3);
  barrelIcon.fillCircle(24, 5, 3);
  barrelIcon.fillCircle(34.5, 11, 3);
  barrelIcon.generateTexture('icon-barrel', 48, 48);
  barrelIcon.destroy();

  // Speaker On icon
  const soundOn = scene.make.graphics({ x: 0, y: 0 });
  soundOn.fillStyle(0xe2e8f0, 1);
  soundOn.fillRect(9, 18, 8, 12);
  soundOn.fillTriangle(15, 18, 27, 10, 27, 38);
  soundOn.fillTriangle(15, 30, 15, 18, 27, 38);
  soundOn.lineStyle(3.5, 0x38bdf8, 1);
  soundOn.beginPath();
  soundOn.arc(27, 24, 7, -0.75, 0.75, false);
  soundOn.strokePath();
  soundOn.beginPath();
  soundOn.arc(27, 24, 13, -0.75, 0.75, false);
  soundOn.strokePath();
  soundOn.generateTexture('icon-sound-on', 48, 48);
  soundOn.destroy();

  // Speaker Off icon
  const soundOff = scene.make.graphics({ x: 0, y: 0 });
  soundOff.fillStyle(0x94a3b8, 1);
  soundOff.fillRect(9, 18, 8, 12);
  soundOff.fillTriangle(15, 18, 27, 10, 27, 38);
  soundOff.fillTriangle(15, 30, 15, 18, 27, 38);
  soundOff.lineStyle(3.5, 0xf87171, 1);
  soundOff.lineBetween(31, 17, 41, 31);
  soundOff.lineBetween(41, 17, 31, 31);
  soundOff.generateTexture('icon-sound-off', 48, 48);
  soundOff.destroy();

  // Pause icon
  const pauseIcon = scene.make.graphics({ x: 0, y: 0 });
  pauseIcon.fillStyle(0xe2e8f0, 1);
  pauseIcon.fillRoundedRect(13, 11, 8, 26, 3);
  pauseIcon.fillRoundedRect(27, 11, 8, 26, 3);
  pauseIcon.generateTexture('icon-pause', 48, 48);
  pauseIcon.destroy();

  // Back arrow icon
  const backIcon = scene.make.graphics({ x: 0, y: 0 });
  backIcon.lineStyle(5, 0xe2e8f0, 1);
  backIcon.lineBetween(34, 24, 14, 24);
  backIcon.lineBetween(23, 14, 13, 24);
  backIcon.lineBetween(23, 34, 13, 24);
  backIcon.generateTexture('icon-back', 48, 48);
  backIcon.destroy();

  // Restart circular arrow icon
  const restartIcon = scene.make.graphics({ x: 0, y: 0 });
  restartIcon.lineStyle(4.5, 0xe2e8f0, 1);
  restartIcon.beginPath();
  restartIcon.arc(24, 24, 13, -0.4, Math.PI * 1.45, false);
  restartIcon.strokePath();
  restartIcon.fillStyle(0xe2e8f0, 1);
  restartIcon.fillTriangle(36, 13, 39, 24, 28, 21);
  restartIcon.generateTexture('icon-restart', 48, 48);
  restartIcon.destroy();

  // Boss target icon for progress bar
  const bossIcon = scene.make.graphics({ x: 0, y: 0 });
  bossIcon.fillStyle(0xef4444, 0.3);
  bossIcon.fillCircle(24, 24, 18);
  bossIcon.fillStyle(0xf87171, 1);
  bossIcon.fillCircle(24, 24, 12);
  bossIcon.lineStyle(3, 0xfecaca, 1);
  bossIcon.strokeCircle(24, 24, 12);
  bossIcon.fillStyle(0xffffff, 1);
  bossIcon.fillCircle(24, 24, 4);
  bossIcon.generateTexture('icon-boss', 48, 48);
  bossIcon.destroy();

  // Mini ship chevron icon for progress bar
  const chevronIcon = scene.make.graphics({ x: 0, y: 0 });
  chevronIcon.fillStyle(0x38bdf8, 1);
  chevronIcon.fillTriangle(38, 24, 12, 11, 18, 24);
  chevronIcon.fillStyle(0xbae6fd, 1);
  chevronIcon.fillTriangle(38, 24, 18, 24, 12, 37);
  chevronIcon.generateTexture('icon-chevron', 48, 48);
  chevronIcon.destroy();
}
