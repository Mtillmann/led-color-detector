import { timesOn } from './speech.js';

// Notes per color: [frequency in Hz, start in s, length in s]
export const SOUND_SETS = {
  tones: {
    wave: 'triangle',
    Red: [[220, 0, 0.18]],
    Orange: [[330, 0, 0.18]],
    Yellow: [[494, 0, 0.18]],
    Green: [[740, 0, 0.18]],
    Blue: [[1109, 0, 0.18]],
  },
  melodies: {
    wave: 'triangle',
    Red: [[330, 0, 0.12], [220, 0.12, 0.2]], // down
    Orange: [[330, 0, 0.09], [330, 0.13, 0.12]], // same note twice
    Yellow: [[494, 0, 0.08], [587, 0.09, 0.08], [494, 0.18, 0.12]], // up and down
    Green: [[523, 0, 0.12], [784, 0.12, 0.2]], // up
    Blue: [[1175, 0, 0.3]], // one high note
  },
};

// ms a light has to stay on until it is heard, so that a flicker in the picture is not
const REACTIONS = { fast: 0, normal: 60, calm: 200 };
const GAP = 300; // ms between two sounds of the same color

let audio;

/** Browsers only play sounds after a tap, so this has to be called during one. */
export function unlockSound() {
  audio ??= new AudioContext();
  audio.resume();
}

/** Plays the sound of a color, for "Red or orange" that of the first one. */
export function playSound(color, set = 'tones') {
  unlockSound();
  const { wave, [color.split(' or ')[0]]: notes } = SOUND_SETS[set];
  for (const [frequency, start, length] of notes ?? []) {
    const from = audio.currentTime + 0.02 + start;
    const tone = new OscillatorNode(audio, { type: wave, frequency });
    const volume = new GainNode(audio, { gain: 0 });
    volume.gain.setValueAtTime(0, from);
    volume.gain.linearRampToValueAtTime(0.4, from + 0.01);
    volume.gain.setValueAtTime(0.4, from + length * 0.6);
    volume.gain.linearRampToValueAtTime(0, from + length);
    tone.connect(volume).connect(audio.destination);
    tone.start(from);
    tone.stop(from + length + 0.02);
  }
}

/** Plays a sound every time a light goes on, so that one hears the rhythm of a blinking one. */
export function createSounder(play) {
  const heard = new Map(), played = new Map(); // light: { label, end }, color: time
  return (leds, now, reaction = 'normal') => {
    for (const led of heard.keys()) if (!leds.includes(led)) heard.delete(led);
    for (const led of leds) {
      const run = timesOn(led.samples).at(-1);
      if (!run) continue;
      const [start, end] = run, before = heard.get(led);
      if (before?.label === led.label && start <= before.end) {
        before.end = end;
        continue;
      }
      if (!led.blinking && end - start < (REACTIONS[reaction] ?? REACTIONS.normal)) continue;
      heard.set(led, { label: led.label, end });
      if (now - end > GAP || now - (played.get(led.label) ?? -Infinity) < GAP) continue;
      played.set(led.label, now);
      play(led.label);
    }
  };
}
