// Web Audio API - procedural sound generation

let audioCtx: AudioContext | null = null;
let musicGainNode: GainNode | null = null;
let masterGainNode: GainNode | null = null;
let musicOscillators: OscillatorNode[] = [];
let soundEnabled = true;
let musicEnabled = true;
let musicRunning = false;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    )();
    masterGainNode = audioCtx.createGain();
    masterGainNode.gain.value = 0.5;
    masterGainNode.connect(audioCtx.destination);
  }
  return audioCtx;
}

function getMasterGain(): GainNode {
  const ctx = getAudioContext();
  if (!masterGainNode) {
    masterGainNode = ctx.createGain();
    masterGainNode.gain.value = 0.5;
    masterGainNode.connect(ctx.destination);
  }
  return masterGainNode;
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  const master = getMasterGain();
  master.gain.value = enabled ? 0.5 : 0;
}

export function setMusicEnabled(enabled: boolean): void {
  musicEnabled = enabled;
  if (musicGainNode) {
    musicGainNode.gain.value = enabled ? 0.15 : 0;
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function isMusicEnabled(): boolean {
  return musicEnabled;
}

export function playShoot(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(getMasterGain());

  osc.type = "sine";
  osc.frequency.setValueAtTime(600, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.12);
  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.12);
}

export function playPop(count = 1): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();

  // Noise burst
  const bufferSize = ctx.sampleRate * 0.06;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 800 + count * 200;
  filter.Q.value = 2;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.4, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(getMasterGain());

  source.start(ctx.currentTime);
  source.stop(ctx.currentTime + 0.06);
}

export function playBounce(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(getMasterGain());

  osc.type = "square";
  osc.frequency.setValueAtTime(400, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.05);
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.05);
}

export function playCombo(multiplier: number): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  const notes = [261.6, 329.6, 392, 523.3, 659.3]; // C E G C5 E5
  const count = Math.min(Math.floor(multiplier), notes.length);

  for (let i = 0; i < count; i++) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(getMasterGain());

    osc.type = "triangle";
    osc.frequency.value = notes[i];
    gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.08);
    gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + i * 0.08 + 0.02);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + i * 0.08 + 0.15,
    );

    osc.start(ctx.currentTime + i * 0.08);
    osc.stop(ctx.currentTime + i * 0.08 + 0.2);
  }
}

export function playGameOver(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  const freqs = [523.3, 392, 329.6, 261.6, 196];

  freqs.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(getMasterGain());

    osc.type = "sawtooth";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.15);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + i * 0.15 + 0.2,
    );

    osc.start(ctx.currentTime + i * 0.15);
    osc.stop(ctx.currentTime + i * 0.15 + 0.25);
  });
}

export function playLevelComplete(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  const melody = [261.6, 329.6, 392, 523.3, 659.3, 783.9, 1046.5];

  melody.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(getMasterGain());

    osc.type = "triangle";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.1);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + i * 0.1 + 0.2,
    );

    osc.start(ctx.currentTime + i * 0.1);
    osc.stop(ctx.currentTime + i * 0.1 + 0.25);
  });
}

export function playDailyReward(): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  const melody = [523.3, 659.3, 783.9, 1046.5, 1318.5];

  melody.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(getMasterGain());

    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.12);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + i * 0.12 + 0.25,
    );

    osc.start(ctx.currentTime + i * 0.12);
    osc.stop(ctx.currentTime + i * 0.12 + 0.3);
  });
}

// Background music - a looping simple arcade melody
const MELODY_NOTES_BY_THEME: Record<string, number[]> = {
  space: [196, 220, 246.9, 261.6, 220, 196, 174.6, 196],
  forest: [261.6, 293.7, 329.6, 392, 349.2, 329.6, 293.7, 261.6],
  ocean: [220, 261.6, 293.7, 329.6, 293.7, 261.6, 220, 196],
  fire: [220, 233.1, 246.9, 220, 196, 174.6, 185, 196],
  ice: [293.7, 329.6, 370, 392, 440, 392, 370, 329.6],
  candy: [329.6, 392, 440, 523.3, 440, 392, 349.2, 329.6],
  neon: [440, 494, 440, 392, 440, 494, 523.3, 494],
};

export function startBackgroundMusic(theme = "space"): void {
  stopBackgroundMusic();
  if (!musicEnabled) return;

  const ctx = getAudioContext();
  musicGainNode = ctx.createGain();
  musicGainNode.gain.value = 0.12;
  musicGainNode.connect(getMasterGain());

  const notes = MELODY_NOTES_BY_THEME[theme] ?? MELODY_NOTES_BY_THEME.space;
  const noteDuration = 0.3;
  const totalDuration = notes.length * noteDuration;
  let startTime = ctx.currentTime + 0.1;
  musicRunning = true;

  function scheduleMelody() {
    if (!musicRunning || !musicGainNode) return;

    const oscs: OscillatorNode[] = [];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.connect(noteGain);
      noteGain.connect(musicGainNode!);

      osc.type = "triangle";
      osc.frequency.value = freq;
      noteGain.gain.setValueAtTime(0, startTime + i * noteDuration);
      noteGain.gain.linearRampToValueAtTime(
        0.4,
        startTime + i * noteDuration + 0.02,
      );
      noteGain.gain.setValueAtTime(
        0.4,
        startTime + i * noteDuration + noteDuration * 0.7,
      );
      noteGain.gain.linearRampToValueAtTime(
        0,
        startTime + i * noteDuration + noteDuration,
      );

      osc.start(startTime + i * noteDuration);
      osc.stop(startTime + i * noteDuration + noteDuration + 0.01);
      oscs.push(osc);
    });

    musicOscillators = oscs;
    startTime += totalDuration;

    // Schedule next loop
    const delay = (startTime - ctx.currentTime) * 1000;
    if (delay > 0) {
      setTimeout(scheduleMelody, delay - 50);
    }
  }

  scheduleMelody();
}

export function stopBackgroundMusic(): void {
  musicRunning = false;
  for (const osc of musicOscillators) {
    try {
      osc.stop();
    } catch {
      /* already stopped */
    }
  }
  musicOscillators = [];
  if (musicGainNode) {
    musicGainNode.disconnect();
    musicGainNode = null;
  }
}

export function resumeAudioContext(): void {
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}
