let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

class SoundEngine {
  public sfxEnabled = true;
  public voiceEnabled = true;
  private koreanVoice: SpeechSynthesisVoice | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        this.koreanVoice =
          voices.find((v) => v.lang.toLowerCase().startsWith('ko') && v.localService) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('ko')) ||
          null;
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  /** Soft tap when laying a card onto an empty spot on the felt */
  playSoftTap(): void {
    if (!this.sfxEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.032);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.Q.setValueAtTime(1.2, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.32, now);
    nGain.gain.exponentialRampToValueAtTime(0.008, now + 0.032);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.045);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.26, now);
    oGain.gain.exponentialRampToValueAtTime(0.005, now + 0.05);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /**
   * Punchy Hwatu tile-on-tile match impact ("탁!! / 찰싹!!")
   * Layered crisp plastic crack + felt/wood table thump for Hangame-style tactile hit feel.
   */
  playMatchSlap(heavy = false): void {
    if (!this.sfxEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const intensity = heavy ? 1.3 : 1.0;

    // Layer 1: Ultra-crisp high-frequency plastic tile clack ("딱!")
    const clackLen = Math.floor(ctx.sampleRate * 0.022);
    const clackBuf = ctx.createBuffer(1, clackLen, ctx.sampleRate);
    const clackData = clackBuf.getChannelData(0);
    for (let i = 0; i < clackLen; i++) {
      clackData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (clackLen * 0.16));
    }
    const clack = ctx.createBufferSource();
    clack.buffer = clackBuf;
    const clackFilter = ctx.createBiquadFilter();
    clackFilter.type = 'bandpass';
    clackFilter.frequency.setValueAtTime(heavy ? 2600 : 3000, now);
    clackFilter.Q.setValueAtTime(2.0, now);
    const clackGain = ctx.createGain();
    clackGain.gain.setValueAtTime(Math.min(1, 0.72 * intensity), now);
    clackGain.gain.exponentialRampToValueAtTime(0.01, now + 0.022);
    clack.connect(clackFilter);
    clackFilter.connect(clackGain);
    clackGain.connect(ctx.destination);
    clack.start(now);

    // Layer 2: Crisp mid-body slap burst ("찰싹")
    const slapLen = Math.floor(ctx.sampleRate * 0.065);
    const slapBuf = ctx.createBuffer(1, slapLen, ctx.sampleRate);
    const slapData = slapBuf.getChannelData(0);
    for (let i = 0; i < slapLen; i++) {
      slapData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (slapLen * 0.24));
    }
    const slap = ctx.createBufferSource();
    slap.buffer = slapBuf;
    const slapFilter = ctx.createBiquadFilter();
    slapFilter.type = 'bandpass';
    slapFilter.frequency.setValueAtTime(1450, now);
    slapFilter.Q.setValueAtTime(1.0, now);
    const slapGain = ctx.createGain();
    slapGain.gain.setValueAtTime(Math.min(1, 0.62 * intensity), now);
    slapGain.gain.exponentialRampToValueAtTime(0.008, now + 0.065);
    slap.connect(slapFilter);
    slapFilter.connect(slapGain);
    slapGain.connect(ctx.destination);
    slap.start(now);

    // Layer 3: Punchy wooden table sub-thump ("탁!")
    const thump = ctx.createOscillator();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(heavy ? 240 : 215, now);
    thump.frequency.exponentialRampToValueAtTime(heavy ? 48 : 62, now + (heavy ? 0.11 : 0.075));
    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(Math.min(1, 0.56 * intensity), now);
    thumpGain.gain.exponentialRampToValueAtTime(0.005, now + (heavy ? 0.115 : 0.08));
    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + (heavy ? 0.12 : 0.085));

    // Layer 4: Subtle resonant wood/tile click overtone
    const click = ctx.createOscillator();
    click.type = 'sine';
    click.frequency.setValueAtTime(heavy ? 920 : 1080, now);
    click.frequency.exponentialRampToValueAtTime(340, now + 0.025);
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(heavy ? 0.28 : 0.2, now);
    clickGain.gain.exponentialRampToValueAtTime(0.004, now + 0.028);
    click.connect(clickGain);
    clickGain.connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.032);
  }

  /** Backward-compatible slap alias */
  playSlap(): void {
    this.playMatchSlap(false);
  }

  /** Crisp 3D deck card flip ("휙-착!") */
  playFlip(): void {
    if (!this.sfxEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Brief papery air whoosh
    const len = Math.floor(ctx.sampleRate * 0.07);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2200, now);
    hp.frequency.exponentialRampToValueAtTime(4200, now + 0.065);
    hp.Q.setValueAtTime(1.5, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.24, now);
    nGain.gain.exponentialRampToValueAtTime(0.008, now + 0.07);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // Quick rising card flick tone
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.004, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Pleasant capture sweep chime + soft tile slide */
  playCapture(): void {
    if (!this.sfxEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [587.33, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const t = now + i * 0.05;
      osc.frequency.setValueAtTime(freq, t);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.005, t + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  /** Exciting event (쪽, 따닥, 폭탄, 싹쓸이, 흔들기, 고) */
  playSpecial(): void {
    if (!this.sfxEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.22, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.005, now + i * 0.055 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.24);
    });
  }

  /** Comedic Ppuk sound */
  playPpuk(): void {
    if (!this.sfxEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.24);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  /** Victory fanfare */
  playWin(): void {
    if (!this.sfxEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const start = now + i * 0.09;
      osc.frequency.setValueAtTime(freq, start);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.24, start);
      gain.gain.exponentialRampToValueAtTime(0.005, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }

  /** Soft defeat / nagari tone */
  playLose(): void {
    if (!this.sfxEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [392.0, 349.23, 311.13].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const start = now + i * 0.14;
      osc.frequency.setValueAtTime(freq, start);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.005, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }

  /** Korean voice callout via Web Speech API */
  speak(text: string): void {
    if (!this.voiceEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ko-KR';
      if (this.koreanVoice) {
        utter.voice = this.koreanVoice;
      }
      utter.rate = 1.08;
      utter.pitch = 1.02;
      utter.volume = 0.95;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on systems without TTS
    }
  }
}

export const soundEngine = new SoundEngine();
