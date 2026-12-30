import { ytPlayables } from '../sdk/ytPlayables';

/**
 * Zero-dependency Web Audio API procedural sound synthesizer.
 * Avoids external audio asset downloads and respects ytgame.system audio/pause state.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private userMuted = false;
  private platformEnabled = true;

  public init(userMuted: boolean): void {
    this.userMuted = userMuted;
    this.platformEnabled = ytPlayables.isAudioEnabled();

    ytPlayables.onAudioChange((enabled) => {
      this.platformEnabled = enabled;
      this.syncContextState();
    });

    ytPlayables.onPauseChange((paused) => {
      if (paused) {
        this.ctx?.suspend().catch(() => {});
      } else {
        this.syncContextState();
      }
    });
  }

  public setUserMuted(muted: boolean): void {
    this.userMuted = muted;
    this.syncContextState();
  }

  public isMuted(): boolean {
    return this.userMuted || !this.platformEnabled;
  }

  public unlock(): void {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    return this.ctx;
  }

  private syncContextState(): void {
    if (!this.ctx) return;
    if (this.isMuted()) {
      this.ctx.suspend().catch(() => {});
    } else {
      this.ctx.resume().catch(() => {});
    }
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number
  ): void {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playShoot(): void {
    this.tone(720, 260, 0.065, 'triangle', 0.05);
  }

  public playHit(): void {
    this.tone(240, 90, 0.09, 'sawtooth', 0.07);
  }

  public playExplosion(): void {
    this.tone(180, 42, 0.22, 'sawtooth', 0.12);
  }

  public playCoin(): void {
    this.tone(880, 1320, 0.09, 'sine', 0.08);
  }

  public playDamage(): void {
    this.tone(160, 55, 0.28, 'square', 0.13);
  }

  public playClick(): void {
    this.tone(520, 680, 0.05, 'sine', 0.06);
  }

  public playLevelClear(): void {
    if (this.isMuted()) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.tone(freq, freq * 1.03, 0.16, 'triangle', 0.09);
      }, idx * 80);
    });
  }

  public playRewardEarned(): void {
    if (this.isMuted()) return;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.tone(freq, freq * 1.04, 0.18, 'sine', 0.1);
      }, idx * 70);
    });
  }
}

export const soundEngine = new SoundEngine();
