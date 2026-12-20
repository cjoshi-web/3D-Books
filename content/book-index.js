// Master Book Index — English & Gujlish + Glossary
// Includes Introduction + all 11 Chapters + Closing Sections (Conclusion, About Author, Acknowledgments, Front Matter)

import introChapter from './chapters/intro.js';
import chapter01 from './chapters/chapter-01.js';
import chapter02 from './chapters/chapter-02.js';
import chapter03 from './chapters/chapter-03.js';
import chapter04 from './chapters/chapter-04.js';
import chapter05 from './chapters/chapter-05.js';
import chapter06 from './chapters/chapter-06.js';
import chapter07 from './chapters/chapter-07.js';
import chapter08 from './chapters/chapter-08.js';
import chapter09 from './chapters/chapter-09.js';
import chapter10 from './chapters/chapter-10.js';
import chapter11 from './chapters/chapter-11.js';
import chapter12 from './chapters/chapter-12.js';
import { CHAPTERS_GUJLISH } from './i18n/chapters-gujlish.js';
import { GLOSSARY_TERMS } from './glossary-data.js';
import { GLOSSARY_GUJLISH } from './i18n/glossary-i18n.js';

export const CHAPTERS = [
  introChapter,
  chapter01,
  chapter02,
  chapter03,
  chapter04,
  chapter05,
  chapter06,
  chapter07,
  chapter08,
  chapter09,
  chapter10,
  chapter11,
  chapter12
];

export function getChapters(lang = 'en') {
  if (lang === 'gujlish') return CHAPTERS_GUJLISH;
  return CHAPTERS;
}

export function getGlossary(lang = 'en') {
  if (lang === 'gujlish') return GLOSSARY_GUJLISH;
  return GLOSSARY_TERMS;
}
