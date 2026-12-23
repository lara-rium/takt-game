// Single shared Web Audio context created lazily on the first user-triggered chime so browser autoplay policies never block sound.
let sharedAudioContext: AudioContext | null = null;

// Base note frequencies (C5, E5, G5, C6) for a bright retro spy-terminal cash-transfer chime.
const CHIME_BASE_FREQUENCIES = [523.25, 659.25, 783.99, 1046.5];

// Returns the shared Web Audio context, constructing it on first call; skipping lazy init would create blocked contexts on module load.
function getAudioContext(): AudioContext {
  if (!sharedAudioContext) {
    sharedAudioContext = new AudioContext();
  }
  return sharedAudioContext;
}

// Plays a crisp rising synth arpeggio when stolen money hits the counter; breachIndex nudges pitch upward so consecutive heists feel juicier.
export function playCashChime(breachIndex: number): void {
  const audioContext = getAudioContext();
  // Cap pitch escalation at 8 semitones so late-game chimes stay bright instead of piercing.
  const pitchMultiplier = Math.pow(2, Math.min(breachIndex, 8) / 12);
  // Anchor every note relative to the audio clock for tight arpeggio timing.
  const startTimestamp = audioContext.currentTime;

  CHIME_BASE_FREQUENCIES.forEach((baseFrequency, noteIndex) => {
    // Each note needs its own oscillator because Web Audio oscillators are one-shot after stop().
    const oscillator = audioContext.createOscillator();
    // Separate gain envelope per note gives a snappy coin-like attack and clean fade without clicks.
    const gainNode = audioContext.createGain();
    // Space notes 45ms apart for a snappy register-chime cascade.
    const noteStart = startTimestamp + noteIndex * 0.045;
    // Let the final octave note ring slightly longer for a satisfying payoff tail.
    const noteDuration = noteIndex === CHIME_BASE_FREQUENCIES.length - 1 ? 0.24 : 0.11;

    // Triangle wave sounds crisp and tactile like an arcade vault chime without harsh square-wave buzz.
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(baseFrequency * pitchMultiplier, noteStart);

    // Quick exponential decay avoids abrupt DC pop artifacts when the oscillator stops.
    gainNode.gain.setValueAtTime(0.001, noteStart);
    gainNode.gain.linearRampToValueAtTime(0.11, noteStart + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, noteStart + noteDuration);

    // Route oscillator -> gain envelope -> speakers so volume shaping applies to the note.
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start(noteStart);
    oscillator.stop(noteStart + noteDuration);
  });
}
