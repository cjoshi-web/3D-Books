import { getUi } from './i18n.js';

export const BOOK_CONFIG = {
  id: 'break-the-job-trap-v1',
  brand: 'Break the Job Trap',
  title: 'Escape the System: Break the Job Trap',
  subtitle: 'Master interviews, understand psychology, and take control of your career path.',
  kicker: 'Escape the System · Chirag Joshi',
  authorFull: 'Chiragkumar Pankajkumar Joshi',
  editionLabel: 'First Edition: March 2026 · 12 Chapters',
  defaultTheme: 'encyclopedia',
  themes: [
    { id: 'encyclopedia', label: 'Storybook', tone: 'light', themeColor: '#2c7ec1', swatch: ['#31b8e8', '#0f766e', '#fdfefe'] },
    { id: 'vintage', label: 'Vintage', tone: 'dark', themeColor: '#121319', swatch: ['#4b2a17', '#d9a441', '#efe1c1'] },
    { id: 'cream', label: 'Paper', tone: 'light', themeColor: '#cfbfb0', swatch: ['#1e4d45', '#d97a29', '#fbf7ef'] },
    { id: 'dark', label: 'Night', tone: 'dark', themeColor: '#0a1426', swatch: ['#0f2d3e', '#2dd4bf', '#16202b'] },
    { id: 'sakura', label: 'Sakura', tone: 'light', themeColor: '#f2cdd6', swatch: ['#9e2f54', '#be3455', '#fdf6f7'] },
    { id: 'emerald', label: 'Botanical', tone: 'light', themeColor: '#cfe1d4', swatch: ['#164430', '#1b6b4a', '#f4f8f3'] },
    { id: 'obsidian', label: 'Obsidian', tone: 'dark', themeColor: '#0c0c0e', swatch: ['#1e1d20', '#d9a557', '#151518'] },
    { id: 'nordic', label: 'Glacier', tone: 'light', themeColor: '#bed4e8', swatch: ['#1d456b', '#1d5fa7', '#f7faff'] },
    { id: 'aurora', label: 'Aurora', tone: 'dark', themeColor: '#0b1026', swatch: ['#242458', '#4be3c1', '#161b33'] },
    { id: 'sunset', label: 'Oasis', tone: 'light', themeColor: '#e6b694', swatch: ['#8f381b', '#b84a1f', '#fcf6ee'] }
  ],
  fontScales: [0.9, 1, 1.12, 1.24],
  defaultSoundEnabled: true
};

export function getBookThemeMeta(themeId) {
  return BOOK_CONFIG.themes.find((th) => th.id === themeId) || BOOK_CONFIG.themes[0];
}

export function getBookThemes(lang) {
  const ui = getUi(lang);
  return BOOK_CONFIG.themes.map((th) => ({
    ...th,
    label: ui.themes?.[th.id] || th.label
  }));
}
