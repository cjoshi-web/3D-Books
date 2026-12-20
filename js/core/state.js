import { loadSavedState, saveState } from './storage.js';
import { setSoundEnabled } from './sound.js';
import { normalizeLang } from './i18n.js';

const saved = loadSavedState();
setSoundEnabled(saved.soundEnabled);

const VALID_CHAPTER_IDS = new Set([
  'intro',
  'ch-01',
  'ch-02',
  'ch-03',
  'ch-04',
  'ch-05',
  'ch-06',
  'ch-07',
  'ch-08',
  'ch-09',
  'ch-10',
  'ch-11',
  'ch-12'
]);

export const state = {
  isOpen: false,
  viewMode: 'cover', // 'cover' | 'popup' | 'read'
  lang: normalizeLang(saved.lang),
  pageIndex: typeof saved.lastPage === 'number' && saved.lastPage >= 0 ? saved.lastPage : 0,
  theme: saved.theme || 'encyclopedia',
  soundEnabled: saved.soundEnabled !== false,
  fontScaleIndex: typeof saved.fontScaleIndex === 'number' ? saved.fontScaleIndex : 1,
  bookmarks: (saved.bookmarks || []).filter((p) => typeof p === 'number' && p >= 0),
  notes: saved.notes,
  completedChapters: (saved.completedChapters || []).filter((id) => VALID_CHAPTER_IDS.has(id)),
  checkedItems: saved.checkedItems,
  xp: saved.xp || 0,
  foundRelics: saved.foundRelics || [],
  activeDrawer: null, // 'toc' | 'search' | 'notes' | 'glossary' | 'trophies' | 'ios' | null
  activeGlossaryTerm: null,
  lastDirection: 'next'
};

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function emitChange() {
  listeners.forEach((fn) => fn(state));
}

export function persistPrefs() {
  saveState({
    lang: state.lang,
    theme: state.theme,
    soundEnabled: state.soundEnabled,
    fontScaleIndex: state.fontScaleIndex,
    lastPage: state.pageIndex,
    bookmarks: state.bookmarks,
    notes: state.notes,
    completedChapters: state.completedChapters,
    checkedItems: state.checkedItems,
    xp: state.xp,
    foundRelics: state.foundRelics
  });
}

export function awardXP(amount) {
  state.xp = Math.max(0, (state.xp || 0) + amount);
  persistPrefs();
  emitChange();
  return state.xp;
}

export function unlockRelic(chapterId) {
  if (state.foundRelics.includes(chapterId)) {
    return false;
  }
  state.foundRelics = [...state.foundRelics, chapterId];
  state.xp += 50;
  persistPrefs();
  emitChange();
  return true;
}

export function toggleBookmark(pageIdx) {
  const exists = state.bookmarks.includes(pageIdx);
  if (exists) {
    state.bookmarks = state.bookmarks.filter((n) => n !== pageIdx);
  } else {
    state.bookmarks = [...state.bookmarks, pageIdx].sort((a, b) => a - b);
  }
  persistPrefs();
  emitChange();
  return !exists;
}

export function toggleChapterDone(chapterId) {
  const exists = state.completedChapters.includes(chapterId);
  if (exists) {
    state.completedChapters = state.completedChapters.filter((id) => id !== chapterId);
  } else {
    state.completedChapters = [...state.completedChapters, chapterId];
  }
  persistPrefs();
  emitChange();
  return !exists;
}

export function setNote(pageIdx, text) {
  const clean = text.trim();
  if (clean) {
    state.notes[pageIdx] = clean;
  } else {
    delete state.notes[pageIdx];
  }
  persistPrefs();
}

export function setChecklistTick(key, checked) {
  if (checked) {
    state.checkedItems[key] = true;
  } else {
    delete state.checkedItems[key];
  }
  persistPrefs();
}
