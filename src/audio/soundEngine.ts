// Procedural Web Audio API Sound Engine + Dynamic Arabic/English Match Commentary

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private crowdVolume = 0.45;
  private crowdGain: GainNode | null = null;
  private crowdFilter: BiquadFilterNode | null = null;
  private crowdRunning = false;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled && this.crowdGain && this.ctx) {
      this.crowdGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
    } else if (enabled && this.crowdGain && this.ctx && this.crowdRunning) {
      this.crowdGain.gain.setTargetAtTime(this.crowdVolume * 0.12, this.ctx.currentTime, 0.2);
    }
  }

  setCrowdVolume(vol: number) {
    this.crowdVolume = Math.max(0, Math.min(1, vol));
    if (this.crowdGain && this.ctx && this.crowdRunning && this.enabled) {
      this.crowdGain.gain.setTargetAtTime(this.crowdVolume * 0.12, this.ctx.currentTime, 0.15);
    }
  }

  startCrowdAmbience() {
    const ctx = this.ensureContext();
    if (!ctx || this.crowdRunning) return;
    this.crowdRunning = true;

    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.05) * 0.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 650;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.value = this.enabled ? this.crowdVolume * 0.12 : 0;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    this.crowdFilter = filter;
    this.crowdGain = gain;
  }

  stopCrowdAmbience() {
    if (this.crowdGain && this.ctx) {
      this.crowdGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
    }
    this.crowdRunning = false;
  }

  triggerCrowdSurge(intensity: 'chant' | 'ooh' | 'roar' | 'boo') {
    const ctx = this.ensureContext();
    if (!ctx || !this.crowdGain || !this.crowdFilter) return;
    const now = ctx.currentTime;

    if (intensity === 'roar') {
      this.crowdFilter.frequency.setTargetAtTime(1250, now, 0.1);
      this.crowdGain.gain.setTargetAtTime(this.crowdVolume * 0.48, now, 0.08);
      this.crowdGain.gain.setTargetAtTime(this.crowdVolume * 0.14, now + 2.4, 0.6);
      this.crowdFilter.frequency.setTargetAtTime(650, now + 2.4, 0.6);
    } else if (intensity === 'ooh') {
      this.crowdFilter.frequency.setTargetAtTime(950, now, 0.08);
      this.crowdGain.gain.setTargetAtTime(this.crowdVolume * 0.28, now, 0.06);
      this.crowdGain.gain.setTargetAtTime(this.crowdVolume * 0.12, now + 0.9, 0.35);
    } else if (intensity === 'boo') {
      this.crowdFilter.frequency.setTargetAtTime(380, now, 0.1);
      this.crowdGain.gain.setTargetAtTime(this.crowdVolume * 0.30, now, 0.1);
      this.crowdGain.gain.setTargetAtTime(this.crowdVolume * 0.12, now + 1.4, 0.4);
    } else {
      this.crowdGain.gain.setTargetAtTime(this.crowdVolume * 0.22, now, 0.2);
      this.crowdGain.gain.setTargetAtTime(this.crowdVolume * 0.12, now + 1.5, 0.5);
    }
  }

  playKick(power = 0.6) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140 + power * 70, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.11);

    gain.gain.setValueAtTime(0.28 + power * 0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playWhistle(kind: 'short' | 'kickoff' | 'fulltime' = 'short') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const playBlast = (start: number, dur: number, freq = 2850) => {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      lfo.type = 'sine';
      lfo.frequency.value = 42;
      lfoGain.gain.value = 130;

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.setValueAtTime(0.16, start + dur - 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      lfo.start(start);
      osc.stop(start + dur + 0.02);
      lfo.stop(start + dur + 0.02);
    };

    if (kind === 'short') {
      playBlast(now, 0.25);
    } else if (kind === 'kickoff') {
      playBlast(now, 0.55);
    } else {
      playBlast(now, 0.28);
      playBlast(now + 0.38, 0.28);
      playBlast(now + 0.78, 0.72, 2950);
    }
  }

  playPostHit() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.35);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  playUiClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  speakCommentary(text: string, lang: 'ar' | 'en' | 'off') {
    if (!this.enabled || lang === 'off') return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (window.speechSynthesis.speaking) return;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === 'ar' ? 'ar-EG' : 'en-GB';
      utter.rate = lang === 'ar' ? 1.12 : 1.08;
      utter.pitch = 1.05;
      utter.volume = 0.75;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore if speech synthesis is blocked
    }
  }
}

export const soundEngine = new SoundEngine();
