/**
 * Web Audio API Synth for retro sound effects
 * Lazy-initialized to bypass strict browser interaction checks
 */

class SoundSynth {
  private ctx: AudioContext | null = null;
  private soundEnabled: boolean = true;

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    } catch (e) {
      console.warn('AudioContext not supported on this browser', e);
    }
  }

  toggleSound(enabled: boolean) {
    this.soundEnabled = enabled;
  }

  isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  private resume() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playJump(style: 'high' | 'medium' | 'low' | 'robotic' | 'funny' | 'ghost' | 'ninja') {
    if (!this.soundEnabled) return;
    this.resume();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    if (style === 'robotic') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.15);
      osc.frequency.setValueAtTime(180, t + 0.08);
      osc.frequency.exponentialRampToValueAtTime(100, t + 0.22);
      
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.25);
      osc.start(t);
      osc.stop(t + 0.25);
    } else if (style === 'low') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, t);
      osc.frequency.exponentialRampToValueAtTime(320, t + 0.18);
      
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.2);
      osc.start(t);
      osc.stop(t + 0.2);
    } else if (style === 'funny') {
      // Slides up and down
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, t);
      osc.frequency.exponentialRampToValueAtTime(450, t + 0.1);
      osc.frequency.exponentialRampToValueAtTime(150, t + 0.25);
      
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.28);
      osc.start(t);
      osc.stop(t + 0.28);
    } else if (style === 'ghost') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, t);
      osc.frequency.exponentialRampToValueAtTime(100, t + 0.3);
      
      gain.gain.setValueAtTime(0.0, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.1);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.35);
      osc.start(t);
      osc.stop(t + 0.35);
    } else if (style === 'ninja') {
      // Swish noise
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, t);
      osc.frequency.exponentialRampToValueAtTime(50, t + 0.08);
      
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.1);
      osc.start(t);
      osc.stop(t + 0.1);
    } else { // default high / medium
      osc.type = 'triangle';
      const startFreq = style === 'high' ? 300 : 200;
      const endFreq = style === 'high' ? 550 : 380;
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.15);
      
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.18);
      osc.start(t);
      osc.stop(t + 0.18);
    }
  }

  playCoin() {
    if (!this.soundEnabled) return;
    this.resume();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.type = 'sine';
    // Arpeggio sound
    osc.frequency.setValueAtTime(523.25, t); // C5
    osc.frequency.setValueAtTime(659.25, t + 0.08); // E5
    osc.frequency.setValueAtTime(880, t + 0.16); // A5

    gain.gain.setValueAtTime(0.12, t);
    gain.gain.setValueAtTime(0.12, t + 0.08);
    gain.gain.setValueAtTime(0.12, t + 0.16);
    gain.gain.linearRampToValueAtTime(0.01, t + 0.35);

    osc.start(t);
    osc.stop(t + 0.35);
  }

  playConvert() {
    if (!this.soundEnabled) return;
    this.resume();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.2);

    gain.gain.setValueAtTime(0.15, t);
    gain.gain.linearRampToValueAtTime(0.01, t + 0.22);

    osc.start(t);
    osc.stop(t + 0.22);
  }

  playCrash() {
    if (!this.soundEnabled) return;
    this.resume();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    
    // We create a noise-like crash using low-frequency sawtooth waves and quick decay
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.linearRampToValueAtTime(30, t + 0.4);

    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.45);

    osc.start(t);
    osc.stop(t + 0.45);
  }

  playUnlock() {
    if (!this.soundEnabled) return;
    this.resume();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.type = 'triangle';
    osc2.type = 'sine';

    osc1.frequency.setValueAtTime(261.63, t); // C4
    osc1.frequency.exponentialRampToValueAtTime(523.25, t + 0.15); // C5
    osc1.frequency.exponentialRampToValueAtTime(783.99, t + 0.3); // G5
    osc1.frequency.exponentialRampToValueAtTime(1046.50, t + 0.45); // C6

    osc2.frequency.setValueAtTime(329.63, t); // E4
    osc2.frequency.exponentialRampToValueAtTime(659.25, t + 0.15); // E5
    osc2.frequency.exponentialRampToValueAtTime(987.77, t + 0.3); // B5
    osc2.frequency.exponentialRampToValueAtTime(1318.51, t + 0.45); // E6

    gain.gain.setValueAtTime(0.15, t);
    gain.gain.linearRampToValueAtTime(0.2, t + 0.25);
    gain.gain.linearRampToValueAtTime(0.01, t + 0.6);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.6);
    osc2.stop(t + 0.6);
  }
}

export const sfx = new SoundSynth();
