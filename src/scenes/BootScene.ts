import Phaser from 'phaser';
import { ytPlayables } from '../sdk/ytPlayables';
import { saveManager } from '../state/saveData';
import { soundEngine } from '../audio/soundEngine';
import { generateGameTextures } from '../textures/textureFactory';
import { createSpaceBackdrop, createText } from '../ui/uiHelpers';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    createSpaceBackdrop(this);

    const glow = this.add.circle(width / 2, height / 2 - 80, 120, 0x0ea5e9, 0.14);
    this.tweens.add({
      targets: glow,
      scale: 1.25,
      alpha: 0.24,
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    createText(this, width / 2, height / 2 - 90, 'NOVA DASH', {
      fontSize: '78px',
      fontStyle: 'bold',
      color: '#f8fafc',
      stroke: '#0ea5e9',
      strokeThickness: 6,
    }).setOrigin(0.5);

    const statusText = createText(this, width / 2, height / 2 - 8, 'Initializing Playables SDK...', {
      fontSize: '26px',
      color: '#94a3b8',
    }).setOrigin(0.5);

    // Sleek loading progress track
    const barW = 420;
    this.add.rectangle(width / 2, height / 2 + 54, barW, 12, 0x1e293b).setOrigin(0.5);
    const barFill = this.add
      .rectangle(width / 2 - barW / 2, height / 2 + 54, 120, 12, 0x38bdf8)
      .setOrigin(0, 0.5);

    // Signal firstFrameReady as soon as the loading splash is drawn
    this.time.delayedCall(0, async () => {
      ytPlayables.signalFirstFrameReady();
      ytPlayables.init();

      generateGameTextures(this);
      barFill.width = 260;

      statusText.setText('Loading Cloud Save...');
      const save = await saveManager.load();
      soundEngine.init(save.mutedByUser);
      await saveManager.persist();
      barFill.width = barW;

      this.scene.start('MenuScene');
    });
  }
}
