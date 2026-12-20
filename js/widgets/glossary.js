import { getGlossary } from '../../content/book-index.js';
import { state } from '../core/state.js';
import { playClick } from '../core/sound.js';

// Converts [[termKey]] markers in content strings into interactive glossary buttons
export function decorateGlossary(html) {
  const dict = getGlossary(state.lang);
  return String(html || '').replace(/\[\[([a-zA-Z0-9_-]+)(?:\|([^\]]+))?\]\]/g, (_, key, label) => {
    const entry = dict[key];
    if (!entry) return label || key;
    const text = label || entry.term;
    return `<button type="button" class="glossary-term" data-glossary="${key}">${text}</button>`;
  });
}

export function bindGlossary(root, onOpenTerm) {
  root.querySelectorAll('[data-glossary]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const dict = getGlossary(state.lang);
      const entry = dict[btn.dataset.glossary];
      if (!entry) return;
      playClick();
      onOpenTerm(entry);
    });
  });
}
