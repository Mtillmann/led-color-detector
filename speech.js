import { language, t } from './i18n.js';

const STEADY = 700; // ms a light has to stay on until it counts as steady
const GONE = 1500; // ms a light has to be off until it is announced again
const REPEAT = 5000; // ms in which the same words are not said twice

/** 'steady', 'blinking' or null if it is not clear yet. samples: [{ time, on }] from the tracker */
function phase({ samples, blinking }, now) {
  const runs = []; // [start, end] of the times it was on
  for (const { time, on } of samples) {
    if (!on) continue;
    const last = runs.at(-1);
    // A light that is missed in a single picture was not off
    if (last && samples.filter((sample) => !sample.on && sample.time > last[1] && sample.time < time).length < 2) last[1] = time;
    else runs.push([time, time]);
  }
  if (!runs.length) return null;
  const [start, end] = runs.at(-1), length = end - start;
  const usual = Math.max(0, ...runs.slice(0, -1).map(([from, to]) => to - from));
  if (now - end < 200 && length >= STEADY && (!blinking || length > usual * 1.4 + 400)) return 'steady';
  return blinking ? 'blinking' : null;
}

/** Says what changed: "Green" for a light that is on, "Green, Green, Green" for one that starts to blink. */
export function createAnnouncer(say) {
  const known = new Map(), said = new Map();
  return (leds, now) => {
    for (const led of known.keys()) if (!leds.includes(led) && now - led.time > GONE) known.delete(led);
    for (const led of leds) {
      const state = phase(led, now);
      if (!state) continue;
      const words = Array(state === 'blinking' ? 3 : 1).fill(led.label);
      if (known.get(led) === words.join()) continue;
      known.set(led, words.join());
      if (now - (said.get(words.join()) ?? -Infinity) < REPEAT) continue;
      said.set(words.join(), now);
      say(words);
    }
  };
}

export const canSpeak = 'speechSynthesis' in window;
if (canSpeak) speechSynthesis.getVoices(); // starts loading them

let queue = [], busy = false;

/** Says English texts in the language of the app, or in English if there is no voice for it. */
export function speak(texts, onError) {
  // What is happening now matters more than what is still waiting
  queue = [...queue.slice(-2), { texts, onError }];
  next();
}

export function stopSpeaking() {
  queue = [];
  speechSynthesis.cancel();
}

function next() {
  if (busy || !queue.length) return;
  busy = true;
  const { texts, onError } = queue.shift();
  const voices = speechSynthesis.getVoices();
  const code = language === 'no' ? 'nb' : language;
  const voiceFor = (wanted) => voices.find(({ lang }) => lang.toLowerCase().split(/[-_]/)[0] === wanted);
  const voice = voiceFor(code) ?? voiceFor(language);
  const english = voices.length > 0 && !voice;
  const utterance = new SpeechSynthesisUtterance(texts.map((text) => (english ? text : t(text))).join(', '));
  utterance.lang = english ? 'en' : voice?.lang.replace('_', '-') ?? code;
  utterance.voice = (english ? voiceFor('en') : voice) ?? null;
  const done = () => {
    if (!busy || current !== utterance) return;
    clearTimeout(timer);
    busy = false;
    next();
  };
  const timer = setTimeout(done, 6000); // some browsers forget to report the end
  current = utterance;
  utterance.onend = done;
  utterance.onerror = ({ error }) => {
    if (!['canceled', 'interrupted', 'not-allowed'].includes(error)) onError?.();
    done();
  };
  speechSynthesis.speak(utterance);
}
let current; // also keeps the browser from throwing it away while it speaks
