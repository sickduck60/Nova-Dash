import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import { generateGameTextures } from '../textures/textureFactory';
import { createText } from '../ui/uiHelpers';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public create(): void {
    const { width, height } = this.scale;

    createText(this, width / 2, height / 2 - 48, 'NOVA DASH', {
      fontSize: '72px',
      fontStyle: 'bold',
      color: '#38bdf8',
    }).setOrigin(0.5);

    const statusText = createText(
      this,
      width / 2,
      height / 2 + 40,
      'Initializing Playables SDK...',
      {
        fontSize: '30px',
        color: '#94a3b8',
      }
    ).setOrigin(0.5);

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
