import { CHAPTERS } from '../../content/book-index.js';
import { BOOK_CONFIG } from '../core/config.js';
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
import { renderClayPlaceholder, bindClayStage } from './clayPopup.js';

export function buildAllPages() {
  const pages = [];

  // Page 0: Intro & Overview (Left half of TOC spread)
  pages.push({
    kind: 'toc-intro',
    chapterId: null,
    headerTitle: BOOK_CONFIG.brand,
    pageNum: 1
  });

  // Page 1: Interactive Table of Contents (Right half of TOC spread)
  pages.push({
    kind: 'toc-list',
    chapterId: null,
    headerTitle: 'અનુક્રમણિકા',
    pageNum: 2
  });

  CHAPTERS.forEach((ch) => {
    pages.push({
      kind: 'chapter-side',
      chapter: ch,
      chapterId: ch.id,
      side: ch.leftPage,
      isRightSide: false,
      headerTitle: `પ્રકરણ ${ch.number} · ${ch.title}`,
      pageNum: pages.length + 1
    });
    pages.push({
      kind: 'chapter-side',
      chapter: ch,
      chapterId: ch.id,
      side: ch.rightPage,
      isRightSide: true,
      headerTitle: ch.title,
      pageNum: pages.length + 1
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

  if (page.kind === 'toc-intro') {
    const doneCount = state.completedChapters.length;
    const total = CHAPTERS.length;
    const pct = Math.round((doneCount / total) * 100);
    return {
      blocksMap,
      html: `
        <div class="ch-kicker">પુસ્તક પરિચય</div>
        <h2 class="ch-title">${BOOK_CONFIG.title}</h2>
        <p class="ch-lead">${BOOK_CONFIG.subtitle}</p>
        ${renderClayPlaceholder('intro', false)}

        <div class="rule-box is-info">
          <span class="rule-box-label">આ 3D પુસ્તક કેવી રીતે વાપરશો?</span>
          <ul class="ch-list" style="margin-bottom:0;">
            <li>ડેસ્કટોપ પર તીર કી (← / →) અથવા પેજનો ખૂણો ક્લિક કરીને પાનું ફેરવો.</li>
            <li>મોબાઇલ પર આંગળીથી ડાબે-જમણે સ્વાઇપ કરો.</li>
            <li>તૂટક રેખાવાળા શબ્દો (દા.ત. [[awb]] કે [[sku]]) પર ક્લિક કરી સરળ અર્થ જાણો.</li>
            <li>ચિત્રોના નંબરો, સ્લાઇડર્સ, ફ્લિપ-કાર્ડ્સ અને ચેકલિસ્ટ સાથે જાતે પ્રેક્ટિસ કરો.</li>
          </ul>
        </div>

        <div class="calc-box">
          <div class="calc-slider-label">
            <span>તમારી વાંચન પ્રગતિ</span>
            <span class="tabular">${doneCount} / ${total} પ્રકરણ (${pct}%)</span>
          </div>
          <div class="checklist-meter" style="margin-bottom:0;">
            <div class="checklist-meter-fill" style="width:${pct}%"></div>
          </div>
          <div style="font-size:0.8rem; color:var(--ink-muted);">
            તમારા બુકમાર્ક્સ, નોટ્સ અને ચેકલિસ્ટ તમારા ડિવાઇસ પર ઓફલાઇન સચવાય છે.
          </div>
        </div>
      `
    };
  }

  if (page.kind === 'toc-list') {
    const rows = CHAPTERS.map((ch, idx) => {
      const done = state.completedChapters.includes(ch.id);
      return `
        <button type="button" class="toc-item" data-jump-chapter="${idx}">
          <span class="toc-item-left">
            <span class="toc-num tabular">${ch.number}</span>
            <span class="toc-text">
              <span class="toc-title">${ch.title}</span>
              <span class="toc-sub">${ch.subtitle}</span>
            </span>
          </span>
          <span class="toc-meta ${done ? 'is-done' : ''}">${done ? '✓ પૂર્ણ' : `પૃ. ${idx * 2 + 3}`}</span>
        </button>
      `;
    }).join('');

    return {
      blocksMap,
      html: `
        <div class="ch-kicker">સીધા પ્રકરણ પર જાઓ</div>
        <h2 class="ch-title">અનુક્રમણિકા (9 પ્રકરણો)</h2>
        <div class="toc-list">${rows}</div>
      `
    };
  }

  // Chapter left or right side
  const side = page.side;
  const blocksHtml = (side.blocks || [])
    .map((block, i) => renderBlock(block, `${page.chapterId}-${page.isRightSide ? 'r' : 'l'}-${i}`, blocksMap))
    .join('');

  let doneBar = '';
  if (page.isRightSide) {
    const isDone = state.completedChapters.includes(page.chapterId);
    doneBar = `
      <div class="chapter-done-bar">
        <span style="font-size:0.82rem; color:var(--ink-muted);">પ્રકરણ ${page.chapter.number}</span>
        <button type="button" class="${isDone ? 'btn-secondary' : 'btn-primary'} btn-compact" data-mark-done="${page.chapterId}">
          ${isDone ? `${icon('check', 15)} પૂર્ણ થયું` : 'પ્રકરણ પૂર્ણ કરો'}
        </button>
      </div>
    `;
  }

  return {
    blocksMap,
    html: `
      ${side.kicker ? `<div class="ch-kicker">${side.kicker}</div>` : ''}
      <h2 class="ch-title">${side.title}</h2>
      ${!page.isRightSide ? renderClayPlaceholder(page.chapterId, false) : ''}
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
  bindClayStage(root);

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
