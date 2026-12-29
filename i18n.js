const LANGUAGES = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'pl', 'sv', 'da', 'no', 'fi', 'tr', 'ru', 'uk', 'cs', 'ar', 'hi', 'id', 'vi', 'zh', 'ja', 'ko'];

const chosen = JSON.parse(localStorage.getItem('led-detector:settings'))?.language;
// Norwegian has several codes
const wanted = navigator.languages.map((name) => name.slice(0, 2).toLowerCase()).map((name) => (name === 'nb' || name === 'nn' ? 'no' : name));

/** The language from the settings, or the first language of the device that exists here, otherwise English. */
export const language = chosen || (wanted.find((name) => name === 'en' || LANGUAGES.includes(name)) ?? 'en');
export const direction = language === 'ar' ? 'rtl' : 'ltr';

// { English text: translation }. If the file cannot be loaded, the app stays in English.
const texts = language === 'en' ? {} : await fetch(`languages/${language}.json`).then((response) => response.json()).catch(() => ({}));

/** Translates an English text and fills in its {values}. */
export function t(text, values = {}) {
  return (texts[text] ?? text).replace(/\{(\w+)\}/g, (all, name) => values[name] ?? all);
}

/** Translates all texts inside an element. */
export function translate(root) {
  const nodes = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    const text = nodes.currentNode.data.trim();
    if (text in texts) nodes.currentNode.data = nodes.currentNode.data.replace(text, () => t(text));
  }
  for (const node of root.querySelectorAll('[aria-label]')) node.setAttribute('aria-label', t(node.getAttribute('aria-label')));
}
