import { getChapters } from '../../content/book-index.js';
import { t } from '../core/i18n.js';
import { icon } from '../core/icons.js';
import { state, toggleChapterDone } from '../core/state.js';
import { playClick, playSuccess } from '../core/sound.js';
import { decorateGlossary, bindGlossary } from '../widgets/glossary.js';
import { renderHotspots, bindHotspots } from '../widgets/hotspots.js';
import { renderFlipCards, bindFlipCards } from '../widgets/flipCard.js';
import { renderCompareSlider, bindCompareSliders } from '../widgets/compareSlider.js';
import { renderFlowchart, bindFlowcharts } from '../widgets/flowchart.js';
import { renderSliderCalc, bindSliderCalcs } from '../widgets/sliderCalc.js';
import { renderChecklist, bindChecklists } from '../widgets/checklist.js';
import { renderMatrix, bindMatrices, renderEmailDraft, bindEmailDrafts } from '../widgets/matrix.js';
import { renderQuiz, bindQuizzes } from '../widgets/quiz.js';
import { renderInfographic } from '../widgets/infographic.js';

export function buildAllPages(lang = state.lang) {
  const pages = [];
  const chapters = getChapters(lang);

  chapters.forEach((ch) => {
    const spreads = ch.spreads || [{ leftPage: ch.leftPage, rightPage: ch.rightPage }];
    const baseLabel = ch.id === 'intro' || ch.isClosing
      ? ch.title
      : `${t(lang, 'chapterLabel', { num: ch.number })} · ${ch.title}`;
    spreads.forEach((sp, sIdx) => {
      pages.push({
        kind: 'chapter-side',
        chapter: ch,
        chapterId: ch.id,
        side: sp.leftPage,
        isRightSide: false,
        isFirstSpread: sIdx === 0,
        isLastSpread: sIdx === spreads.length - 1,
        headerTitle: baseLabel,
        pageNum: pages.length + 1
      });
      pages.push({
        kind: 'chapter-side',
        chapter: ch,
        chapterId: ch.id,
        side: sp.rightPage,
        isRightSide: true,
        isFirstSpread: sIdx === 0,
        isLastSpread: sIdx === spreads.length - 1,
        headerTitle: ch.title,
        pageNum: pages.length + 1
      });
    });
  });

  return pages;
}

function renderBlock(block, id, blocksMap) {
  blocksMap[id] = block;
  switch (block.type) {
    case 'heading':
      return `<h3 class="ch-section-title">${decorateGlossary(block.text)}</h3>`;
    case 'paragraph':
      return `<p class="ch-lead">${decorateGlossary(block.text)}</p>`;
    case 'closingLine':
      return `<p class="ch-closing"><strong><em>${decorateGlossary(block.text)}</em></strong></p>`;
    case 'list':
      return `<ul class="ch-list">${block.items.map((item) => `<li>${decorateGlossary(item)}</li>`).join('')}</ul>`;
    case 'rule':
      return `
        <div class="rule-box is-${block.tone || 'warn'}">
          <span class="rule-box-label">${block.label}</span>
          <div>${decorateGlossary(block.text)}</div>
        </div>
      `;
    case 'hotspots':
      return renderHotspots(block, id);
    case 'flipCards':
      return renderFlipCards(block);
    case 'compare':
      return renderCompareSlider(block, id);
    case 'flowchart':
      return renderFlowchart(block, id);
    case 'sliderCalc':
      return renderSliderCalc(block, id);
    case 'checklist':
      return renderChecklist(block, id);
    case 'matrix':
      return renderMatrix(block, id);
    case 'emailDraft':
      return renderEmailDraft(block, id);
    case 'quiz':
      return renderQuiz(block, id);
    case 'infographic':
      return renderInfographic(block, id);
    case 'timelineCards':
      return `
        <div class="timeline-grid">
          ${block.items.map((it) => `<div class="timeline-card"><strong>${it.title}</strong><span>${decorateGlossary(it.text)}</span></div>`).join('')}
        </div>
      `;
    case 'signoff':
      return `
        <div class="signoff-card">
          <div>${block.regards}</div>
          <div style="font-weight:700; margin-top:4px; color:var(--ink-primary);">${block.name}</div>
          <div style="font-size:0.82em; color:var(--ink-muted);">${block.role}</div>
        </div>
      `;
    default:
      return '';
  }
}

export function renderPageInner(page, { onGoChapter, onOpenGlossary, onToast }) {
  const blocksMap = {};

  const lang = state.lang;
  const chapters = getChapters(lang);

  if (page.kind === 'toc-intro') {
    const doneCount = state.completedChapters.length;
    const total = Math.max(1, chapters.length);
    const pct = Math.round((doneCount / total) * 100);
    return {
      blocksMap,
      html: `
        <div class="ch-kicker">${t(lang, 'introKicker')}</div>
        <h2 class="ch-title">${t(lang, 'title')}</h2>
        <p class="ch-lead">${t(lang, 'subtitle')}</p>
      `
    };
  }

  // Chapter left or right side
  const side = page.side;
  const blocksHtml = (side.blocks || [])
    .map((block, i) => renderBlock(block, `${page.chapterId}-${page.isRightSide ? 'r' : 'l'}-${i}`, blocksMap))
    .join('');

  let doneBar = '';
  if (page.isRightSide && page.isLastSpread !== false) {
    const isDone = state.completedChapters.includes(page.chapterId);
    const sectionTag = page.chapter.id === 'intro' || page.chapter.isClosing
      ? page.chapter.title
      : t(lang, 'chapterLabel', { num: page.chapter.number });
    doneBar = `
      <div class="chapter-done-bar">
        <span style="font-size:0.82rem; color:var(--ink-muted);">${sectionTag}</span>
        <button type="button" class="${isDone ? 'btn-secondary' : 'btn-primary'} btn-compact" data-mark-done="${page.chapterId}">
          ${isDone ? `${icon('check', 15)} ${t(lang, 'completed')}` : t(lang, 'markComplete')}
        </button>
      </div>
    `;
  }

  return {
    blocksMap,
    html: `
      ${side.kicker ? `<div class="ch-kicker">${side.kicker}</div>` : ''}
      ${side.title ? `<h2 class="ch-title">${side.title}</h2>` : ''}
      ${side.subtitle ? `<p class="ch-subtitle"><em>${decorateGlossary(side.subtitle)}</em></p>` : ''}
      ${side.lead ? `<p class="ch-lead">${decorateGlossary(side.lead)}</p>` : ''}
      ${blocksHtml}
      ${doneBar}
    `
  };
}

export function bindPageInteractions(root, blocksMap, { onGoChapter, onOpenGlossary, onToast, onChapterDoneChange }) {
  bindGlossary(root, onOpenGlossary);
  bindHotspots(root, blocksMap);
  bindFlipCards(root);
  bindCompareSliders(root);
  bindFlowcharts(root, blocksMap);
  bindSliderCalcs(root);
  bindChecklists(root);
  bindMatrices(root, blocksMap, onToast);
  bindEmailDrafts(root, onToast);
  bindQuizzes(root, blocksMap);

  root.querySelectorAll('[data-jump-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playClick();
      onGoChapter(Number(btn.dataset.jumpChapter));
    });
  });

  root.querySelectorAll('[data-mark-done]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const done = toggleChapterDone(btn.dataset.markDone);
      if (done) playSuccess();
      else playClick();
      onChapterDoneChange?.(done);
    });
  });
}
