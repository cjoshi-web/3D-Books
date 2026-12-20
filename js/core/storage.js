import { BOOK_CONFIG } from './config.js';

const STORAGE_KEY = `book_state_${BOOK_CONFIG.id}`;

const DEFAULT_DATA = {
  lang: 'en',
  theme: BOOK_CONFIG.defaultTheme,
  soundEnabled: BOOK_CONFIG.defaultSoundEnabled,
  fontScaleIndex: 1,
  lastPage: 0,
  bookmarks: [],
  notes: {},
  completedChapters: [],
  checkedItems: {},
  xp: 0,
  foundRelics: []
};

export function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DATA };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_DATA,
      ...parsed,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
      foundRelics: Array.isArray(parsed.foundRelics) ? parsed.foundRelics : [],
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      checkedItems: parsed.checkedItems && typeof parsed.checkedItems === 'object' ? parsed.checkedItems : {}
    };
  } catch {
    return { ...DEFAULT_DATA };
  }
}

export function saveState(partial) {
  try {
    const current = loadSavedState();
    const merged = { ...current, ...partial };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}
