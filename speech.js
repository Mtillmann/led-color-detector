import { language, t } from './i18n.js';

// ms a light has to stay on until it counts as steady, and ms it has to keep blinking until that is said
const REACTIONS = {
  fast: { steady: 400, blinking: 0 },
  normal: { steady: 700, blinking: 700 },
  calm: { steady: 1500, blinking: 2000 },
};
const MISSED = 400; // ms after which a light that is not seen anymore is gone
const GONE = 1500; // ms a light has to be off until it is announced again
const REPEAT = 5000; // ms in which the same words are not said twice

/** [start, end] of the times a light was on. samples: [{ time, on }] from the tracker */
export function timesOn(samples) {
  const runs = [];
  for (const { time, on } of samples) {
    if (!on) continue;
    const last = runs.at(-1);
    // A light that is missed in a single picture was not off
    if (last && samples.filter((sample) => !sample.on && sample.time > last[1] && sample.time < time).length < 2) last[1] = time;
    else runs.push([time, time]);
  }
  return runs;
}

/** 'steady', 'blinking' or null if it is not clear yet. */
function phase({ samples, blinking }, now, steady) {
  const runs = timesOn(samples);
  if (!runs.length) return null;
  const [start, end] = runs.at(-1), length = end - start;
  const usual = Math.max(0, ...runs.slice(0, -1).map(([from, to]) => to - from));
  if (now - end < 200 && length >= steady && (!blinking || length > usual * 1.4 + 400)) return 'steady';
  return blinking ? 'blinking' : null;
}

/**
 * Says what changed: "Green" for a light that is on, "Green, Green, Green" for one that starts to blink.
 * say(words, isCurrent) gets a function that tells whether the light is still there.
 */
export function createAnnouncer(say) {
  const known = new Map(), waiting = new Map(), said = new Map();
  let visible = [], time = 0;
  const isGone = (led) => !visible.includes(led) && time - led.time > MISSED;
  return (leds, now, reaction = 'normal') => {
    const { steady, blinking } = REACTIONS[reaction] ?? REACTIONS.normal;
    visible = leds;
    time = now;
    dropOutdated();
    for (const led of known.keys()) if (!leds.includes(led) && now - led.time > GONE) known.delete(led);
    for (const led of waiting.keys()) if (isGone(led)) waiting.delete(led);
    for (const led of leds) {
      const state = phase(led, now, steady);
      if (!state) continue;
      const words = Array(state === 'blinking' ? 3 : 1).fill(led.label), text = words.join();
      if (known.get(led) === text) {
        waiting.delete(led);
        continue;
      }
      if (state === 'blinking') {
        // Only once it went on again, because a light that disappears flickers, too
        if (waiting.get(led)?.text !== text) waiting.set(led, { text, since: now });
        if (led.time !== now || now - waiting.get(led).since < blinking) continue;
      }
      waiting.delete(led);
      known.set(led, text);
      if (now - (said.get(text) ?? -Infinity) < REPEAT) continue;
      said.set(text, now);
      say(words, () => !isGone(led));
    }
  };
}

export const canSpeak = 'speechSynthesis' in window;
if (canSpeak) speechSynthesis.getVoices(); // starts loading them

let queue = [], busy = false, currentIsTrue = () => true;

/** Says English texts in the language of the app, or in English if there is no voice for it. */
export function speak(texts, onError, isCurrent = () => true) {
  // What is happening now matters more than what is still waiting
  queue = [...queue.slice(-2), { texts, onError, isCurrent }];
  next();
}

/** Does not say or finish what is not true anymore. */
function dropOutdated() {
  queue = queue.filter(({ isCurrent }) => isCurrent());
  if (!busy || currentIsTrue()) return;
  currentIsTrue = () => true;
  speechSynthesis.cancel();
}

export function stopSpeaking() {
  queue = [];
  if (canSpeak) speechSynthesis.cancel();
}

function next() {
  if (busy || !queue.length) return;
  busy = true;
  const { texts, onError, isCurrent } = queue.shift();
  currentIsTrue = isCurrent;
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
