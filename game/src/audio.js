// Comet Courier — audio. One file, one job: every sound the game makes, built
// from WebAudio oscillators and noise, no audio files, no network.
export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensureContext() {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, lowpass = 1200) {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;
    const t0 = ac.currentTime;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  return {
    // Call from any user gesture so the browser unlocks audio.
    unlock() {
      ensureContext();
    },
    pickup() {
      tone(660, 0.09, 'sine', 0.5);
      tone(990, 0.12, 'sine', 0.45, 0.07);
    },
    deliver(combo) {
      const base = 523 * (1 + 0.06 * (combo - 1));
      tone(base, 0.1, 'triangle', 0.55);
      tone(base * 1.25, 0.1, 'triangle', 0.55, 0.09);
      tone(base * 1.5, 0.18, 'triangle', 0.55, 0.18);
    },
    nearMiss() {
      tone(1400, 0.05, 'square', 0.18, 0, 1900);
    },
    hit() {
      noiseBurst(0.28, 0.7, 900);
      tone(160, 0.3, 'sawtooth', 0.5, 0, 55);
    },
    waveClear() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 'triangle', 0.5, i * 0.09));
    },
    gameOver() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, 'triangle', 0.5, i * 0.16));
    },
    thrustBlip() {
      tone(220, 0.05, 'sine', 0.12, 0, 180);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
  };
}
