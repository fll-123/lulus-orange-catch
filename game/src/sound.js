// All sound is synthesised with WebAudio oscillators — no audio files,
// no network. Created lazily on the first user gesture (browsers block
// audio before one), and every effect is a short envelope on one oscillator.

export function createSound() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(frequency, duration, type, volume, slideTo) {
    const ctx = ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    catchOrange() {
      tone(880, 0.12, 'sine', 0.18, 1320);
    },
    catchGolden() {
      tone(1174, 0.1, 'triangle', 0.2);
      setTimeout(() => tone(1760, 0.16, 'triangle', 0.18), 70);
    },
    combo() {
      tone(1046, 0.09, 'square', 0.1);
      setTimeout(() => tone(1568, 0.14, 'square', 0.1), 80);
    },
    fever() {
      tone(1046, 0.09, 'triangle', 0.16);
      setTimeout(() => tone(1318, 0.09, 'triangle', 0.16), 80);
      setTimeout(() => tone(1760, 0.18, 'triangle', 0.16), 160);
    },
    dash() {
      tone(500, 0.12, 'sine', 0.12, 1100);
    },
    badHit() {
      tone(220, 0.25, 'sawtooth', 0.16, 90);
    },
    miss() {
      tone(330, 0.18, 'sine', 0.14, 180);
    },
    gameOver() {
      tone(392, 0.22, 'triangle', 0.18, 311);
      setTimeout(() => tone(311, 0.22, 'triangle', 0.18, 233), 200);
      setTimeout(() => tone(233, 0.4, 'triangle', 0.18, 155), 400);
    },
  };
}
