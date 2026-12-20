import { getChapters } from '../../content/book-index.js';
import { t } from '../core/i18n.js';
import { icon } from '../core/icons.js';
import { state, persistPrefs, toggleBookmark } from '../core/state.js';
import { playPageFlip, playClick, playMagicOpen, playSuccess } from '../core/sound.js';
import { buildAllPages, renderPageInner, bindPageInteractions } from './renderer.js';
import { renderLangSwitcherHtml, renderStyleTriggerHtml, toggleStylePopover } from './toolbar.js';

export function isMobileView() {
  return window.innerWidth < 960;
}

function getChapterStartPage(chapters, chIdx) {
  let offset = 0;
  for (let i = 0; i < chIdx && i < chapters.length; i++) {
    offset += chapters[i].spreads ? chapters[i].spreads.length * 2 : 2;
  }
  return offset;
}

function getTitleForPage(pageIdx, lang = state.lang) {
  const chapters = getChapters(lang);
  let cursor = 0;
  for (const ch of chapters) {
    const count = ch.spreads ? ch.spreads.length * 2 : 2;
    if (pageIdx < cursor + count) return ch.title;
    cursor += count;
  }
  return chapters[0]?.title || t(lang, 'title');
}

export function createBookEngine(container, callbacks) {
  let pages = buildAllPages(state.lang);
  let isFlipping = false;
  let pendingFlipTimer = null;

  function rebuildPages() {
    pages = buildAllPages(state.lang);
  }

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

  function pageMarkup(pageObj, renderedHtml, side, extraHeaderRight, showCorner = false) {
    const corner = showCorner
      ? `<button type="button" class="corner-curl" id="corner-next" title="${t(state.lang, 'nextPage')}" aria-label="${t(state.lang, 'nextPage')}"></button>`
      : '';
    return `
      <div class="page-header">
        <span class="page-header-title">${pageObj.headerTitle}</span>
        <span class="tabular">${extraHeaderRight}</span>
      </div>
      <div class="page-scroll" id="scroll-${side}">${renderedHtml}</div>
      <div class="page-footer">
        <span>${side === 'left' ? pageObj.pageNum : ''}</span>
        <span class="tabular">${side === 'right' ? pageObj.pageNum : ''}</span>
      </div>
      ${corner}
    `;
  }

  // Minimal floating cover chrome — 100% unobstructed view of the floating 3D book!
  function renderCover() {
    const lang = state.lang;
    const hasResume = state.pageIndex > 0 && state.pageIndex < pages.length;

    container.innerHTML = `
      <div class="floating-hud-cover">
        <p class="floating-cover-hint">${t(lang, 'coverHint')}</p>
        <div class="cover-cta-buttons">
          <button type="button" class="btn-primary" id="btn-open-book">
            ${icon('bookOpen', 18)}
            <span>${t(lang, 'openBook')}</span>
          </button>
          ${
            hasResume
              ? `<button type="button" class="btn-secondary" id="btn-resume-book">${t(lang, 'resume', { page: state.pageIndex + 1 })}</button>`
              : ''
          }
        </div>
        <div class="cover-pills-row">
          ${renderLangSwitcherHtml(false)}
          ${renderStyleTriggerHtml('cover-style-btn', lang)}
        </div>
      </div>
    `;

    container.querySelector('#btn-open-book')?.addEventListener('click', () => openToPopup(0));
    container.querySelector('#btn-resume-book')?.addEventListener('click', () => openToPopup(state.pageIndex));
    container.querySelectorAll('[data-lang-set]').forEach((btn) => {
      btn.addEventListener('click', () => callbacks.onSetLang?.(btn.dataset.langSet));
    });
    container.querySelector('#cover-style-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      playClick();
      toggleStylePopover(callbacks, { coverMode: true });
    });
  }

  // Unobstructed 3D Pop-Up Inspection HUD (chapter badge + Read Page CTA, zero center panels!)
  function renderPopupHud() {
    const lang = state.lang;
    const chapters = getChapters(lang);
    const idx = clampSpreadIndex(state.pageIndex);
    const pageObj = pages[idx] || pages[0];
    const ch = pageObj?.chapter || chapters[0];
    const isIntro = !ch || ch.id === 'intro';
    const isClosing = Boolean(ch?.isClosing);
    const totalNumbered = Math.max(1, chapters.filter((c) => c.id !== 'intro' && !c.isClosing).length);
    const kicker = isIntro
      ? t(lang, 'popupOverviewKicker')
      : isClosing
        ? t(lang, 'closingKicker')
        : t(lang, 'popupChapterKicker', { num: ch.number, total: totalNumbered });
    const heading = ch ? ch.title : t(lang, 'title');
    const storyHook = ch?.subtitle || '';

    container.innerHTML = `
      <div class="floating-hud-popup">
        <div class="popup-caption-bar">
          <div class="popup-caption-text">
            <span class="popup-caption-kicker">${kicker}</span>
            <h1 class="popup-caption-title">${heading}</h1>
            ${storyHook ? `<p class="popup-caption-hook">${storyHook}</p>` : ''}
          </div>
          <button type="button" class="btn-primary btn-compact" id="btn-enter-read">
            ${icon('bookOpen', 16)}
            <span>${t(lang, 'readPage')}</span>
          </button>
        </div>
      </div>
    `;

    container.querySelector('#btn-enter-read')?.addEventListener('click', showReadMode);
  }

  function renderPageObj(pageObj) {
    return renderPageInner(pageObj, {
      onGoChapter: (chIdx) => goToPage(getChapterStartPage(getChapters(state.lang), chIdx)),
      onOpenGlossary: callbacks.onOpenGlossary,
      onToast: callbacks.onToast
    });
  }

  function bindOpenBookHandlers(allBlocks) {
    bindPageInteractions(container, allBlocks, {
      onGoChapter: (chIdx) => goToPage(getChapterStartPage(getChapters(state.lang), chIdx)),
      onOpenGlossary: callbacks.onOpenGlossary,
      onToast: callbacks.onToast,
      onChapterDoneChange: (done, opts) => {
        if (done) callbacks.onMagicBurst?.(0.85);
        if (!opts?.silentToast) {
          callbacks.onToast?.(done ? t(state.lang, 'chapterCompletedToast') : t(state.lang, 'chapterUpdatedToast'));
        }
        renderOpenBook(null, { noStagger: true });
        callbacks.onStateSync?.();
      }
    });

    container.querySelector('#open-ribbon-btn')?.addEventListener('click', (e) => {
      const added = toggleBookmark(state.pageIndex);
      const rib = e.currentTarget;
      rib.classList.remove('is-tugged');
      void rib.offsetWidth;
      rib.classList.add('is-tugged');
      rib.classList.toggle('is-visible', added);
      if (added) playSuccess();
      else playClick();
      callbacks.onStateSync?.();
    });

    container.querySelector('#edge-prev')?.addEventListener('click', prevPage);
    container.querySelector('#edge-next')?.addEventListener('click', nextPage);
    container.querySelector('#corner-next')?.addEventListener('click', nextPage);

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

  function renderOpenBook(flipDirection = null, opts = {}) {
    const mobile = isMobileView();
    const safeIdx = clampSpreadIndex(state.pageIndex);
    state.pageIndex = safeIdx;

    const leftPage = pages[safeIdx];
    const rightPage = !mobile ? pages[safeIdx + 1] : null;
    const isBookmarked =
      state.bookmarks.includes(safeIdx) || (!mobile && rightPage && state.bookmarks.includes(safeIdx + 1));

    const leftRendered = renderPageObj(leftPage);
    const rightRendered = rightPage ? renderPageObj(rightPage) : { html: '', blocksMap: {} };

    const progressRatio = safeIdx / Math.max(1, getMaxPageIndex());
    const leftStackScale = Math.max(0.2, progressRatio);
    const rightStackScale = Math.max(0.2, 1 - progressRatio);
    const canPrev = safeIdx > 0;
    const canNext = safeIdx < getMaxPageIndex();
    const mobileSlideClass =
      mobile && flipDirection ? (flipDirection === 'next' ? 'slide-in-next' : 'slide-in-prev') : '';
    const noStaggerClass = opts.noStagger ? 'no-stagger' : '';

    const enterClass = opts.animateEnter ? 'read-enter' : '';
    const leftHeaderMeta = mobile ? `${safeIdx + 1}/${pages.length}` : '';
    const rightHeaderMeta = rightPage ? `${Math.round(((safeIdx + 2) / pages.length) * 100)}%` : '';

    container.innerHTML = `
      <div class="book-frame ${enterClass} ${noStaggerClass}">
        <button type="button" class="book-nav-edge prev" id="edge-prev" ${!canPrev ? 'disabled' : ''} aria-label="${t(state.lang, 'prevPage')}">
          ${icon('chevronLeft', 22)}
        </button>

        <div class="book-binding" id="book-binding">
          <div class="book-stack left" style="transform: scaleX(${leftStackScale.toFixed(2)}); opacity:${safeIdx === 0 ? 0.28 : 0.95};"></div>
          <div class="book-stack right" style="transform: scaleX(${rightStackScale.toFixed(2)}); opacity:${!canNext ? 0.28 : 0.95};"></div>
          <div class="book-crease"></div>
          <button type="button" class="open-ribbon ${isBookmarked ? 'is-visible' : ''}" id="open-ribbon-btn" title="${t(state.lang, 'toggleBookmark')}" aria-label="${t(state.lang, 'toggleBookmark')}"></button>

          <article class="book-page left ${mobileSlideClass}">
            ${pageMarkup(leftPage, leftRendered.html, 'left', leftHeaderMeta, false)}
          </article>

          ${
            rightPage
              ? `
          <article class="book-page right">
            ${pageMarkup(rightPage, rightRendered.html, 'right', rightHeaderMeta, canNext)}
          </article>`
              : ''
          }
        </div>

        <button type="button" class="book-nav-edge next" id="edge-next" ${!canNext ? 'disabled' : ''} aria-label="${t(state.lang, 'nextPage')}">
          ${icon('chevronRight', 22)}
        </button>
      </div>
    `;

    bindOpenBookHandlers({ ...leftRendered.blocksMap, ...rightRendered.blocksMap });
  }

  // True double-sided physical 3D turning leaf in Read Mode
  function performRealFlip(oldIdx, newIdx, dir) {
    const binding = container.querySelector('#book-binding');
    const frame = container.querySelector('.book-frame');
    const leftArticle = binding?.querySelector('.book-page.left');
    const rightArticle = binding?.querySelector('.book-page.right');
    const leftStack = binding?.querySelector('.book-stack.left');
    const rightStack = binding?.querySelector('.book-stack.right');
    const prevBtn = container.querySelector('#edge-prev');
    const nextBtn = container.querySelector('#edge-next');

    if (!binding || !leftArticle || !rightArticle || !pages[oldIdx] || !pages[oldIdx + 1] || !pages[newIdx] || !pages[newIdx + 1]) {
      renderOpenBook(null, { noStagger: true });
      isFlipping = false;
      return;
    }

    isFlipping = true;
    const oldLeftScroll = leftArticle.querySelector('.page-scroll')?.scrollTop || 0;
    const oldRightScroll = rightArticle.querySelector('.page-scroll')?.scrollTop || 0;

    const oldLeftPage = pages[oldIdx];
    const oldRightPage = pages[oldIdx + 1];
    const newLeftPage = pages[newIdx];
    const newRightPage = pages[newIdx + 1];

    const oldRightPct = `${Math.round(((oldIdx + 2) / pages.length) * 100)}%`;
    const newRightPct = `${Math.round(((newIdx + 2) / pages.length) * 100)}%`;

    const oldLeftHtml = pageMarkup(oldLeftPage, renderPageObj(oldLeftPage).html, 'leaf-ol', '', false);
    const oldRightHtml = pageMarkup(oldRightPage, renderPageObj(oldRightPage).html, 'leaf-or', oldRightPct, false);
    const newLeftRendered = renderPageObj(newLeftPage);
    const newRightRendered = renderPageObj(newRightPage);

    const newLeftHtml = pageMarkup(newLeftPage, newLeftRendered.html, 'leaf-nl', '', false);
    const newRightHtml = pageMarkup(newRightPage, newRightRendered.html, 'leaf-nr', newRightPct, false);

    frame?.classList.add('no-stagger');

    const progressRatio = newIdx / Math.max(1, getMaxPageIndex());
    if (leftStack) {
      leftStack.style.transform = `scaleX(${Math.max(0.2, progressRatio).toFixed(2)})`;
      leftStack.style.opacity = newIdx === 0 ? '0.28' : '0.95';
    }
    if (rightStack) {
      rightStack.style.transform = `scaleX(${Math.max(0.2, 1 - progressRatio).toFixed(2)})`;
      rightStack.style.opacity = newIdx >= getMaxPageIndex() ? '0.28' : '0.95';
    }
    if (prevBtn) prevBtn.disabled = newIdx <= 0;
    if (nextBtn) nextBtn.disabled = newIdx >= getMaxPageIndex();

    if (dir === 'next') {
      rightArticle.innerHTML = pageMarkup(newRightPage, newRightRendered.html, 'right', newRightPct, newIdx < getMaxPageIndex());
      rightArticle.querySelector('.page-scroll').scrollTop = 0;
    } else {
      leftArticle.innerHTML = pageMarkup(newLeftPage, newLeftRendered.html, 'left', '', false);
      leftArticle.querySelector('.page-scroll').scrollTop = 0;
    }

    const castShadow = document.createElement('div');
    castShadow.className = `flip-cast-shadow ${dir === 'next' ? 'cast-next' : 'cast-prev'}`;
    castShadow.setAttribute('aria-hidden', 'true');

    const leaf = document.createElement('div');
    leaf.className = `flip-leaf ${dir === 'next' ? 'flip-next' : 'flip-prev'}`;
    leaf.setAttribute('aria-hidden', 'true');

    if (dir === 'next') {
      leaf.innerHTML = `
        <div class="leaf-face leaf-front leaf-shape-right">${oldRightHtml}<div class="leaf-shade shade-front"></div></div>
        <div class="leaf-face leaf-back leaf-shape-left">${newLeftHtml}<div class="leaf-shade shade-back"></div></div>
      `;
    } else {
      leaf.innerHTML = `
        <div class="leaf-face leaf-front leaf-shape-left">${oldLeftHtml}<div class="leaf-shade shade-front"></div></div>
        <div class="leaf-face leaf-back leaf-shape-right">${newRightHtml}<div class="leaf-shade shade-back"></div></div>
      `;
    }

    binding.appendChild(castShadow);
    binding.appendChild(leaf);

    const frontScroll = leaf.querySelector('.leaf-front .page-scroll');
    if (frontScroll) frontScroll.scrollTop = dir === 'next' ? oldRightScroll : oldLeftScroll;

    let finished = false;
    const finishFlip = () => {
      if (finished) return;
      finished = true;
      if (pendingFlipTimer) {
        window.clearTimeout(pendingFlipTimer);
        pendingFlipTimer = null;
      }
      isFlipping = false;
      renderOpenBook(null, { noStagger: true });
      callbacks.onStateSync?.();
    };

    leaf.addEventListener('animationend', (e) => {
      if (e.target === leaf) finishFlip();
    });
    pendingFlipTimer = window.setTimeout(finishFlip, 1140);
  }

  function render(flipDirection = null, opts = {}) {
    if (state.viewMode === 'cover') {
      renderCover();
    } else if (state.viewMode === 'popup') {
      renderPopupHud();
    } else {
      renderOpenBook(flipDirection, opts);
    }
    callbacks.onStateSync?.();
  }

  function openToPopup(targetPage = state.pageIndex) {
    const safe = clampSpreadIndex(targetPage);
    state.isOpen = true;
    state.viewMode = 'popup';
    state.pageIndex = safe;
    persistPrefs();
    playMagicOpen();
    callbacks.on3DChapter?.(safe, getTitleForPage(safe));
    render(null);
  }

  function showPopupMode() {
    playClick();
    const frame = container.querySelector('.book-frame');
    const finish = () => {
      state.isOpen = true;
      state.viewMode = 'popup';
      callbacks.on3DChapter?.(state.pageIndex, getTitleForPage(state.pageIndex));
      render(null);
    };
    if (frame) {
      frame.classList.add('read-exit');
      window.setTimeout(finish, 340);
    } else {
      finish();
    }
  }

  function showReadMode() {
    playClick();
    state.isOpen = true;
    state.viewMode = 'read';
    callbacks.on3DChapter?.(state.pageIndex, getTitleForPage(state.pageIndex));
    render(null, { animateEnter: true });
  }

  function goToPage(targetIdx) {
    if (isFlipping) return;
    const clamped = clampSpreadIndex(targetIdx);
    const oldIdx = clampSpreadIndex(state.pageIndex);
    const dir = clamped >= oldIdx ? 'next' : 'prev';

    state.isOpen = true;
    if (state.viewMode === 'cover') state.viewMode = 'popup';
    state.pageIndex = clamped;
    state.lastDirection = dir;
    persistPrefs();
    playPageFlip();

    // Always trigger the real curved 3D turning leaf in the background Three.js book!
    if (oldIdx !== clamped) {
      callbacks.on3DFlip?.(dir, clamped, getTitleForPage(clamped));
    }

    if (state.viewMode === 'read') {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!isMobileView() && !prefersReduced && oldIdx !== clamped) {
        callbacks.onStateSync?.();
        performRealFlip(oldIdx, clamped, dir);
      } else {
        render(dir);
      }
    } else {
      render(null);
    }
  }

  function nextPage() {
    if (isFlipping) return;
    const step = isMobileView() ? 1 : 2;
    const next = clampSpreadIndex(state.pageIndex + step);
    if (next === state.pageIndex) return;
    goToPage(next);
  }

  function prevPage() {
    if (isFlipping) return;
    const step = isMobileView() ? 1 : 2;
    const prev = clampSpreadIndex(state.pageIndex - step);
    if (prev === state.pageIndex) return;
    goToPage(prev);
  }

  function closeToCover() {
    if (isFlipping) {
      if (pendingFlipTimer) window.clearTimeout(pendingFlipTimer);
      pendingFlipTimer = null;
      isFlipping = false;
    }
    playClick();
    state.isOpen = false;
    state.viewMode = 'cover';
    persistPrefs();
    render(null);
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (state.viewMode === 'read' && !isFlipping) render(null);
    }, 150);
  });

  return {
    get pages() { return pages; },
    rebuildPages,
    getTitleForPage,
    render,
    openToPopup,
    showPopupMode,
    showReadMode,
    goToPage,
    nextPage,
    prevPage,
    closeToCover,
    getMaxPageIndex
  };
}
