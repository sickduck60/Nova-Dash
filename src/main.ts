import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { HangarScene } from './scenes/HangarScene';
import { GameScene } from './scenes/GameScene';
import { LevelCompleteScene } from './scenes/LevelCompleteScene';
import { GameOverScene } from './scenes/GameOverScene';
import { ytPlayables } from './sdk/ytPlayables';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 900,
  height: 1600,
  backgroundColor: '#000000',
  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: false,
    powerPreference: 'high-performance',
  },
  input: {
    activePointers: 2,
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      debug: false,
    },
  },
  scene: [
    BootScene,
    MenuScene,
    HangarScene,
    GameScene,
    LevelCompleteScene,
    GameOverScene,
  ],
};

const game = new Phaser.Game(config);

ytPlayables.onPauseChange((paused) => {
  if (paused) {
    game.pause();
  } else {
    game.resume();
  }
});
