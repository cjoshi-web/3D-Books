import { GLOSSARY_TERMS } from '../../content/glossary-data.js';
import { playClick } from '../core/sound.js';

// Converts [[termKey]] markers in content strings into interactive glossary buttons
export function decorateGlossary(html) {
  return String(html || '').replace(/\[\[([a-zA-Z0-9_-]+)(?:\|([^\]]+))?\]\]/g, (_, key, label) => {
    const entry = GLOSSARY_TERMS[key];
    if (!entry) return label || key;
    const text = label || entry.term;
    return `<button type="button" class="glossary-term" data-glossary="${key}">${text}</button>`;
  });
}

export function bindGlossary(root, onOpenTerm) {
  root.querySelectorAll('[data-glossary]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const entry = GLOSSARY_TERMS[btn.dataset.glossary];
      if (!entry) return;
      playClick();
      onOpenTerm(entry);
    });
  });
}
