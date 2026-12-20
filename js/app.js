import { BOOK_CONFIG, getBookThemeMeta } from './core/config.js';
import { LANGUAGES, normalizeLang, t } from './core/i18n.js';
import { icon } from './core/icons.js';
import { state, persistPrefs } from './core/state.js';
import {
  playClick,
  playMagicOpen,
  playShipHorn,
  playTruckHonk,
  playRadarPing,
  playStampThud,
  playSuccess
} from './core/sound.js';
import { initPWA } from './core/pwa.js';
import { createBookEngine } from './engine/bookEngine.js';
import { createPopupBook3D } from './engine/popupBook3D.js';
import { setClayTheme } from './engine/clayPopup.js';
import { renderTopBar, renderToolbar, renderDrawer, buildSearchIndex, closeToolsPopover, closeStylePopover } from './engine/toolbar.js';

import { getChapters } from '../content/book-index.js';

let popup3D = null;

function playChapterSurpriseSound(chKey) {
  if (chKey === 'ch-08' || chKey === 'ch-11') playShipHorn();
  else if (chKey === 'ch-03' || chKey === 'ch-06') playTruckHonk();
  else if (chKey === 'ch-02' || chKey === 'ch-10') playStampThud();
  else if (chKey === 'intro' || chKey === 'ch-09' || chKey === 'ch-12') playSuccess();
  else playRadarPing();
}

function getChapterKeyForPage(pageIdx) {
  const chapters = getChapters(state.lang);
  let cursor = 0;
  for (const ch of chapters) {
    const count = ch.spreads ? ch.spreads.length * 2 : 2;
    if (pageIdx < cursor + count) return ch.id;
    cursor += count;
  }
  return chapters[0]?.id || 'intro';
}

function applyTheme(themeId) {
  const meta = getBookThemeMeta(themeId);
  state.theme = meta.id;
  document.documentElement.setAttribute('data-theme', meta.id);
  document.documentElement.setAttribute('data-theme-tone', meta.tone);
  popup3D?.setTheme(meta.id);
  setClayTheme(meta.id);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', meta.themeColor);
  }
  persistPrefs();
}

function showToast(msg) {
  const existing = document.querySelector('#app-toast');
  if (existing) existing.remove();
  const el = document.createElement('div');
  el.id = 'app-toast';
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  window.setTimeout(() => el.remove(), 2200);
}

function renderGlossaryPopup(root, entry, onClose) {
  if (!entry) {
    root.innerHTML = '';
    return;
  }
  root.innerHTML = `
    <div class="glossary-popup" role="dialog" aria-label="${entry.term}">
      <div class="glossary-popup-head">
        <strong style="color:var(--accent-primary); font-size:0.94rem;">${entry.term}</strong>
        <button type="button" class="btn-icon" style="width:30px;height:30px;" id="gl-close" aria-label="${t(state.lang, 'close')}">${icon('x', 16)}</button>
      </div>
      <div style="font-size:0.88rem; color:var(--ink-secondary); line-height:1.58;">${entry.short}</div>
    </div>
  `;
  root.querySelector('#gl-close')?.addEventListener('click', onClose);
}

function boot() {
  const root = document.querySelector('#root');
  if (!root) return;

  root.innerHTML = `
    <div id="magic-canvas-host" aria-label="${t(state.lang, 'canvasAria')}"></div>
    <div class="app-shell">
      <header class="topbar" id="app-topbar"></header>
      <div id="offline-banner" class="offline-banner hidden">${t(state.lang, 'offlineBanner')}</div>
      <main class="book-stage" id="book-stage"></main>
      <nav class="reader-toolbar hidden" id="reader-toolbar" aria-label="${t(state.lang, 'toolbarAria')}"></nav>
      <div id="drawer-root"></div>
      <div id="glossary-popup-root"></div>
    </div>
  `;

  const canvasHost = root.querySelector('#magic-canvas-host');
  const topbarEl = root.querySelector('#app-topbar');
  const stageEl = root.querySelector('#book-stage');
  const toolbarEl = root.querySelector('#reader-toolbar');
  const drawerRoot = root.querySelector('#drawer-root');
  const glossaryRoot = root.querySelector('#glossary-popup-root');
  const offlineBanner = root.querySelector('#offline-banner');

  let engine;
  let searchIndex = [];

  const openDrawer = (kind) => {
    state.activeDrawer = kind;
    renderDrawer(drawerRoot, engine, searchIndex, callbacks);
  };

  const closeDrawer = () => {
    state.activeDrawer = null;
    renderDrawer(drawerRoot, engine, searchIndex, callbacks);
  };

  const openGlossary = (entry) => {
    state.activeGlossaryTerm = entry;
    renderGlossaryPopup(glossaryRoot, entry, () => {
      state.activeGlossaryTerm = null;
      renderGlossaryPopup(glossaryRoot, null, () => {});
    });
  };

  const syncModeClasses = () => {
    const mode = state.viewMode || 'cover';
    document.body.dataset.viewMode = mode;
    canvasHost?.classList.toggle('is-interactive', mode !== 'read');
    popup3D?.setMode(mode);
  };

  const syncDocumentLang = () => {
    const meta = LANGUAGES.find((l) => l.id === state.lang) || LANGUAGES[0];
    document.documentElement.lang = meta.htmlLang;
    document.title = t(state.lang, 'docTitle');
    offlineBanner.textContent = t(state.lang, 'offlineBanner');
    canvasHost?.setAttribute('aria-label', t(state.lang, 'canvasAria'));
    toolbarEl?.setAttribute('aria-label', t(state.lang, 'toolbarAria'));
  };

  const applyLanguage = (langId, opts = {}) => {
    const next = normalizeLang(langId);
    if (next === state.lang && !opts.force) return;
    state.lang = next;
    persistPrefs();
    syncDocumentLang();
    engine?.rebuildPages();
    searchIndex = buildSearchIndex(next);
    popup3D?.setLanguage(next, engine?.getTitleForPage(state.pageIndex, next));
    if (state.activeGlossaryTerm) {
      state.activeGlossaryTerm = null;
      renderGlossaryPopup(glossaryRoot, null, () => {});
    }
    engine?.render(null, { noStagger: true });
    if (state.activeDrawer) {
      renderDrawer(drawerRoot, engine, searchIndex, callbacks);
    }
    if (!opts.silent) {
      playClick();
      showToast(t(next, 'langSwitched'));
    }
  };

  const syncChrome = () => {
    syncModeClasses();
    renderTopBar(topbarEl, {
      onGoHome: () => engine.closeToCover(),
      onOpenDrawer: openDrawer,
      onSetLang: applyLanguage,
      onToggle3D: () => {
        if (state.viewMode === 'read') engine.showPopupMode();
        else if (state.viewMode === 'popup') engine.showReadMode();
      },
      onInstallClick: () => {
        if (state.viewMode === 'cover') engine.openToPopup();
        else engine.closeToCover();
      }
    });
    renderToolbar(toolbarEl, engine, callbacks);
  };

  const callbacks = {
    onStateSync: syncChrome,
    onOpenDrawer: openDrawer,
    onCloseDrawer: closeDrawer,
    onOpenGlossary: openGlossary,
    onToast: showToast,
    onSetLang: applyLanguage,
    onMagicBurst: (strength) => popup3D?.burst(strength),
    on3DFlip: (dir, pageIdx, titleText) => {
      popup3D?.flipPage(dir, getChapterKeyForPage(pageIdx), titleText);
    },
    on3DChapter: (pageIdx, titleText) => {
      popup3D?.setChapter(getChapterKeyForPage(pageIdx), titleText);
    },
    onSetTheme: (themeId) => {
      playClick();
      applyTheme(themeId);
      popup3D?.burst(0.5);
      syncChrome();
    }
  };

  // Mount real local Three.js Floating 3D Paper-Cut Pop-Up Book!
  popup3D = createPopupBook3D(canvasHost, {
    initialTheme: state.theme,
    initialLang: state.lang,
    onBookClickOpen: () => {
      playMagicOpen();
      engine?.openToPopup(state.pageIndex > 0 ? state.pageIndex : 0);
    },
    onPopupClick: (chKey) => {
      playChapterSurpriseSound(chKey);
    }
  });

  applyTheme(state.theme);
  syncDocumentLang();
  const scale = BOOK_CONFIG.fontScales[state.fontScaleIndex] || 1;
  document.documentElement.style.setProperty('--reader-font-scale', String(scale));

  engine = createBookEngine(stageEl, callbacks);
  searchIndex = buildSearchIndex(state.lang);
  engine.render(null);

  window.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'Escape') {
      closeToolsPopover();
      closeStylePopover();
      document.querySelector('#excel-modal-backdrop')?.remove();
      if (state.activeDrawer) closeDrawer();
      if (state.activeGlossaryTerm) openGlossary(null);
      return;
    }
    if (state.activeDrawer) return;
    if (state.viewMode === 'cover' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      engine.openToPopup();
      return;
    }
    if (state.viewMode === 'cover') return;
    if (e.key === 'ArrowRight') engine.nextPage();
    if (e.key === 'ArrowLeft') engine.prevPage();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#tools-popover') && !e.target.closest('#tl-more')) {
      closeToolsPopover();
    }
    if (
      !e.target.closest('#style-gallery-popover') &&
      !e.target.closest('#tl-style-btn') &&
      !e.target.closest('#cover-style-btn')
    ) {
      closeStylePopover();
    }
  });

  document.addEventListener('fullscreenchange', syncChrome);

  initPWA({
    onInstallStateChange: () => syncChrome(),
    onConnectivityChange: (online) => {
      offlineBanner.classList.toggle('hidden', online);
    }
  });
}

boot();
