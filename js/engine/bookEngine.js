import { BOOK_CONFIG } from '../core/config.js';
import { icon } from '../core/icons.js';
import { state, persistPrefs } from '../core/state.js';
import { playPageFlip, playClick } from '../core/sound.js';
import { buildAllPages, renderPageInner, bindPageInteractions } from './renderer.js';

export function isMobileView() {
  return window.innerWidth < 960;
}

export function createBookEngine(container, callbacks) {
  const pages = buildAllPages();

  function getMaxPageIndex() {
    return isMobileView() ? pages.length - 1 : Math.max(0, pages.length - 2);
  }

  function clampSpreadIndex(idx) {
    const max = getMaxPageIndex();
    if (isMobileView()) {
      return Math.max(0, Math.min(max, idx));
    }
    const even = idx % 2 === 0 ? idx : idx - 1;
    return Math.max(0, Math.min(max, even));
  }

  function renderCover() {
    const hasResume = state.pageIndex > 0;
    const doneCount = state.completedChapters.length;

    container.innerHTML = `
      <div class="cover-scene">
        <div class="cover-layout">
          <div class="hardcover-3d" id="hardcover-el" role="button" tabindex="0" aria-label="પુસ્તક ખોલો">
            <div class="hardcover-back"></div>
            <div class="hardcover-spine">SOP</div>
            <div class="hardcover-pages-side"></div>
            <div class="hardcover-front">
              <img
                src="${BOOK_CONFIG.coverImage}"
                alt="શિપમેન્ટ લોજિસ્ટિક્સ નેટવર્ક"
                class="hardcover-art"
                referrerpolicy="no-referrer"
              />
              <div class="hardcover-scrim"></div>
              <div class="hardcover-frame"></div>
              <div class="hardcover-ribbon"></div>
              <div class="hardcover-content">
                <div class="hardcover-kicker">${BOOK_CONFIG.kicker}</div>
                <div class="hardcover-title">${BOOK_CONFIG.title}</div>
                <div class="hardcover-subtitle">સ્ટોર ટ્રાન્સફર, રિસીવિંગ અને વેરિઅન્સ રિપોર્ટિંગ માટે સરળ માર્ગદર્શિકા</div>
                <div class="hardcover-meta">
                  <span>9 પ્રકરણો</span>
                  <span>ઓફલાઇન PWA</span>
                </div>
              </div>
            </div>
          </div>

          <div class="cover-intro">
            <div class="cover-intro-kicker">3D ઇન્ટરેક્ટિવ ગુજરાતી પુસ્તક</div>
            <h1>${BOOK_CONFIG.title}</h1>
            <p>${BOOK_CONFIG.subtitle}</p>
            <div class="cover-stats">
              <span>9 પ્રકરણો</span>
              <span aria-hidden="true">·</span>
              <span>ઇન્ટરેક્ટિવ ચિત્રો & ફ્લોચાર્ટ</span>
              <span aria-hidden="true">·</span>
              <span>લાઇવ વેરિઅન્સ કેલ્ક્યુલેટર</span>
              <span aria-hidden="true">·</span>
              <span class="tabular">${doneCount}/9 પૂર્ણ</span>
            </div>
            <div class="cover-actions">
              <button type="button" class="btn-primary" id="btn-open-book">
                ${icon('bookOpen', 18)}
                <span>પુસ્તક ખોલો</span>
              </button>
              ${
                hasResume
                  ? `<button type="button" class="btn-secondary" id="btn-resume-book">છેલ્લું પાનું ખોલો (પૃ. ${state.pageIndex + 1})</button>`
                  : ''
              }
            </div>
          </div>
        </div>
      </div>
    `;

    const triggerOpen = (targetPage) => {
      const card = container.querySelector('#hardcover-el');
      playPageFlip();
      if (card) card.classList.add('is-opening');
      window.setTimeout(() => {
        state.isOpen = true;
        state.pageIndex = clampSpreadIndex(targetPage);
        persistPrefs();
        callbacks.onStateSync?.();
        render();
      }, 420);
    };

    const coverEl = container.querySelector('#hardcover-el');
    coverEl?.addEventListener('click', () => triggerOpen(0));
    coverEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerOpen(0);
      }
    });
    container.querySelector('#btn-open-book')?.addEventListener('click', () => triggerOpen(0));
    container.querySelector('#btn-resume-book')?.addEventListener('click', () => triggerOpen(state.pageIndex));
  }

  function renderOpenBook(flipDirection = null) {
    const mobile = isMobileView();
    const safeIdx = clampSpreadIndex(state.pageIndex);
    state.pageIndex = safeIdx;

    const leftPage = pages[safeIdx];
    const rightPage = !mobile ? pages[safeIdx + 1] : null;
    const isBookmarked =
      state.bookmarks.includes(safeIdx) || (!mobile && rightPage && state.bookmarks.includes(safeIdx + 1));

    const leftRendered = renderPageInner(leftPage, {
      onGoChapter: (chIdx) => goToPage(chIdx * 2 + 2),
      onOpenGlossary: callbacks.onOpenGlossary,
      onToast: callbacks.onToast
    });

    const rightRendered = rightPage
      ? renderPageInner(rightPage, {
          onGoChapter: (chIdx) => goToPage(chIdx * 2 + 2),
          onOpenGlossary: callbacks.onOpenGlossary,
          onToast: callbacks.onToast
        })
      : { html: '', blocksMap: {} };

    const progressRatio = safeIdx / Math.max(1, getMaxPageIndex());
    const leftStackScale = Math.max(0.18, progressRatio);
    const rightStackScale = Math.max(0.18, 1 - progressRatio);
    const canPrev = safeIdx > 0;
    const canNext = safeIdx < getMaxPageIndex();
    const mobileSlideClass =
      mobile && flipDirection ? (flipDirection === 'next' ? 'slide-in-next' : 'slide-in-prev') : '';

    container.innerHTML = `
      <div class="book-frame">
        <button type="button" class="book-nav-edge prev" id="edge-prev" ${!canPrev ? 'disabled' : ''} aria-label="પાછલું પાનું">
          ${icon('chevronLeft', 22)}
        </button>

        <div class="book-binding" id="book-binding">
          <div class="book-stack left" style="transform: scaleX(${leftStackScale.toFixed(2)}); opacity:${safeIdx === 0 ? 0.25 : 0.95};"></div>
          <div class="book-stack right" style="transform: scaleX(${rightStackScale.toFixed(2)}); opacity:${!canNext ? 0.25 : 0.95};"></div>
          <div class="book-crease"></div>
          <div class="open-ribbon ${isBookmarked ? 'is-visible' : ''}" aria-hidden="true"></div>
          ${flipDirection && !mobile ? `<div class="book-flip-sheet flip-${flipDirection}"></div>` : ''}

          <article class="book-page left ${mobileSlideClass}">
            <div class="page-header">
              <span class="page-header-title">${leftPage.headerTitle}</span>
              <span class="tabular">${mobile ? `${safeIdx + 1} / ${pages.length}` : ''}</span>
            </div>
            <div class="page-scroll" id="scroll-left">${leftRendered.html}</div>
            <div class="page-footer">
              <span>${BOOK_CONFIG.brand}</span>
              <span class="tabular">પૃ. ${leftPage.pageNum}</span>
            </div>
          </article>

          ${
            rightPage
              ? `
          <article class="book-page right">
            <div class="page-header">
              <span class="page-header-title">${rightPage.headerTitle}</span>
              <span class="tabular">${Math.round(((safeIdx + 2) / pages.length) * 100)}%</span>
            </div>
            <div class="page-scroll" id="scroll-right">${rightRendered.html}</div>
            <div class="page-footer">
              <span>${state.bookmarks.includes(safeIdx) || state.bookmarks.includes(safeIdx + 1) ? 'બુકમાર્ક કરેલું' : ''}</span>
              <span class="tabular">પૃ. ${rightPage.pageNum}</span>
            </div>
            ${canNext ? `<button type="button" class="corner-curl" id="corner-next" title="આગળનું પાનું" aria-label="આગળનું પાનું"></button>` : ''}
          </article>`
              : ''
          }
        </div>

        <button type="button" class="book-nav-edge next" id="edge-next" ${!canNext ? 'disabled' : ''} aria-label="આગળનું પાનું">
          ${icon('chevronRight', 22)}
        </button>
      </div>
    `;

    const allBlocks = { ...leftRendered.blocksMap, ...rightRendered.blocksMap };
    bindPageInteractions(container, allBlocks, {
      onGoChapter: (chIdx) => goToPage(chIdx * 2 + 2),
      onOpenGlossary: callbacks.onOpenGlossary,
      onToast: callbacks.onToast,
      onChapterDoneChange: (done) => {
        callbacks.onToast?.(done ? 'પ્રકરણ પૂર્ણ તરીકે સાચવાયું!' : 'પ્રકરણ સ્થિતિ અપડેટ થઈ');
        renderOpenBook(null);
        callbacks.onStateSync?.();
      }
    });

    container.querySelector('#edge-prev')?.addEventListener('click', prevPage);
    container.querySelector('#edge-next')?.addEventListener('click', nextPage);
    container.querySelector('#corner-next')?.addEventListener('click', nextPage);

    // Attach mobile swipe gesture safely (ignores range sliders, tables & inputs)
    const binding = container.querySelector('#book-binding');
    if (binding) {
      let startX = 0;
      let startY = 0;
      let tracking = false;
      binding.addEventListener(
        'touchstart',
        (e) => {
          if (!isMobileView()) return;
          if (e.target.closest('input, textarea, button, .excel-preview, .compare-box')) {
            tracking = false;
            return;
          }
          tracking = true;
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
        },
        { passive: true }
      );
      binding.addEventListener(
        'touchend',
        (e) => {
          if (!tracking) return;
          tracking = false;
          const dx = e.changedTouches[0].clientX - startX;
          const dy = e.changedTouches[0].clientY - startY;
          if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            if (dx < 0) nextPage();
            else prevPage();
          }
        },
        { passive: true }
      );
    }
  }

  function render(flipDirection = null) {
    if (!state.isOpen) {
      renderCover();
    } else {
      renderOpenBook(flipDirection);
    }
    callbacks.onStateSync?.();
  }

  function goToPage(targetIdx) {
    const clamped = clampSpreadIndex(targetIdx);
    const dir = clamped >= state.pageIndex ? 'next' : 'prev';
    state.isOpen = true;
    state.pageIndex = clamped;
    state.lastDirection = dir;
    persistPrefs();
    playPageFlip();
    render(dir);
  }

  function nextPage() {
    const step = isMobileView() ? 1 : 2;
    const next = clampSpreadIndex(state.pageIndex + step);
    if (next === state.pageIndex) return;
    goToPage(next);
  }

  function prevPage() {
    const step = isMobileView() ? 1 : 2;
    const prev = clampSpreadIndex(state.pageIndex - step);
    if (prev === state.pageIndex) return;
    goToPage(prev);
  }

  function closeToCover() {
    playClick();
    state.isOpen = false;
    persistPrefs();
    render(null);
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (state.isOpen) render(null);
    }, 150);
  });

  return {
    pages,
    render,
    goToPage,
    nextPage,
    prevPage,
    closeToCover,
    getMaxPageIndex
  };
}
