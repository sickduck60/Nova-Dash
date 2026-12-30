import { CanvasGameEngine } from './engine/gameEngine';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { HangarScene } from './scenes/HangarScene';
import { GameScene } from './scenes/GameScene';
import { LevelCompleteScene } from './scenes/LevelCompleteScene';
import { GameOverScene } from './scenes/GameOverScene';

const engine = new CanvasGameEngine('game-container');

engine.register('BootScene', new BootScene(engine));
engine.register('MenuScene', new MenuScene(engine));
engine.register('HangarScene', new HangarScene(engine));
engine.register('GameScene', new GameScene(engine));
engine.register('LevelCompleteScene', new LevelCompleteScene(engine));
engine.register('GameOverScene', new GameOverScene(engine));

engine.start('BootScene');
