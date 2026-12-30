import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import { generateGameTextures } from '../textures/textureFactory';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public create(): void {
    const { width, height } = this.scale;

    this.add
      .text(width / 2, height / 2 - 24, 'NOVA DASH', {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: '36px',
        fontStyle: 'bold',
        color: '#38bdf8',
      })
      .setOrigin(0.5);

    const statusText = this.add
      .text(width / 2, height / 2 + 20, 'Initializing Playables SDK...', {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: '15px',
        color: '#94a3b8',
      })
      .setOrigin(0.5);

    // Signal firstFrameReady as soon as the loading splash is drawn
    this.time.delayedCall(0, async () => {
      ytPlayables.signalFirstFrameReady();
      ytPlayables.init();

      generateGameTextures(this);

      statusText.setText('Loading Cloud Save...');
      const save = await saveManager.load();
      soundEngine.init(save.mutedByUser);

      this.scene.start('MenuScene');
    });
  }
}
