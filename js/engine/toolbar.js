import { BOOK_CONFIG, getBookThemes } from '../core/config.js';
import { getChapters, getGlossary } from '../../content/book-index.js';
import { LANGUAGES, t } from '../core/i18n.js';
import { icon } from '../core/icons.js';
import { state, persistPrefs, toggleBookmark, setNote } from '../core/state.js';
import { setSoundEnabled, playClick, playSuccess } from '../core/sound.js';
import { canInstall, triggerInstall } from '../core/pwa.js';

let toolsMenuOpen = false;
let styleMenuOpen = false;

export function closeToolsPopover() {
  if (!toolsMenuOpen) return;
  toolsMenuOpen = false;
  document.querySelector('#tools-popover')?.remove();
}

export function closeStylePopover() {
  if (!styleMenuOpen) return;
  styleMenuOpen = false;
  document.querySelector('#style-gallery-popover')?.remove();
}

export function buildSearchIndex(lang = state.lang) {
  const entries = [];
  const chapters = getChapters(lang);
  const glossary = getGlossary(lang);

  let pageCursor = 0;
  chapters.forEach((ch) => {
    const spreads = ch.spreads || [{ leftPage: ch.leftPage, rightPage: ch.rightPage }];
    const textParts = [ch.title, ch.subtitle];
    const pushBlocks = (blocks = []) => {
      blocks.forEach((b) => {
        if (b.text) textParts.push(b.text);
        if (b.eyebrow) textParts.push(b.eyebrow);
        if (b.title) textParts.push(b.title);
        if (b.label) textParts.push(b.label);
        if (b.leftLabel) textParts.push(b.leftLabel);
        if (b.rightLabel) textParts.push(b.rightLabel);
        if (b.footer) textParts.push(b.footer);
        if (b.items) {
          b.items.forEach((it) => {
            if (typeof it === 'string') textParts.push(it);
            else if (it && typeof it === 'object') {
              textParts.push(`${it.tag || ''} ${it.title || ''} ${it.text || ''} ${it.left || ''} ${it.right || ''} ${it.shift || ''} ${it.meta || ''}`);
            }
          });
        }
        if (b.before) {
          textParts.push(`${b.before.label || ''} ${b.before.caption || ''} ${(b.before.points || []).join(' ')}`);
        }
        if (b.after) {
          textParts.push(`${b.after.label || ''} ${b.after.caption || ''} ${(b.after.points || []).join(' ')}`);
        }
        if (b.cards) {
          b.cards.forEach((c) => textParts.push(`${c.frontTitle || ''} ${c.frontSub || ''} ${c.backText || ''}`));
        }
        if (b.nodes) {
          Object.values(b.nodes).forEach((n) => {
            textParts.push(`${n.question || ''} ${n.resultTitle || ''} ${n.result || ''}`);
            (n.choices || []).forEach((c) => textParts.push(c.label || ''));
          });
        }
        if (b.question) {
          textParts.push(`${b.question} ${(b.options || []).join(' ')} ${b.explanation || ''}`);
        }
        if (b.groups) {
          b.groups.forEach((g) => {
            textParts.push(g.label);
            g.rows.forEach((r) => textParts.push(`${r.type} ${r.to} ${r.cc} ${r.timeline}`));
          });
        }
        if (b.points) b.points.forEach((p) => textParts.push(`${p.title} ${p.body}`));
      });
    };
    spreads.forEach((sp) => {
      textParts.push(sp.leftPage?.title || '', sp.leftPage?.subtitle || '', sp.leftPage?.lead || '');
      textParts.push(sp.rightPage?.title || '', sp.rightPage?.subtitle || '', sp.rightPage?.lead || '');
      pushBlocks(sp.leftPage?.blocks);
      pushBlocks(sp.rightPage?.blocks);
    });

    entries.push({
      title: ch.id === 'intro' || ch.isClosing ? ch.title : `${t(lang, 'chapterLabel', { num: ch.number })}: ${ch.title}`,
      subtitle: ch.subtitle,
      pageIdx: pageCursor,
      haystack: textParts.join(' ').replace(/<[^>]+>/g, ' ').toLowerCase()
    });
    pageCursor += spreads.length * 2;
  });

  Object.values(glossary).forEach((entry) => {
    entries.push({
      title: `${t(lang, 'glossary')} · ${entry.term}`,
      subtitle: entry.short,
      glossaryEntry: entry,
      haystack: `${entry.term} ${entry.short}`.toLowerCase()
    });
  });

  return entries;
}

export function renderLangSwitcherHtml(compact = false) {
  const btns = LANGUAGES.map(
    (l) => `<button type="button" class="lang-btn ${state.lang === l.id ? 'is-active' : ''}" data-lang-set="${l.id}" title="${l.label}" aria-pressed="${state.lang === l.id}">${compact ? l.short : l.label}</button>`
  ).join('');
  return `<div class="lang-segmented ${compact ? 'is-compact' : ''}" role="group" aria-label="${t(state.lang, 'chooseLang')}">${btns}</div>`;
}

export function renderStyleGridHtml(lang = state.lang, dataAttr = 'data-theme-set') {
  const themes = getBookThemes(lang);
  const cards = themes
    .map((th) => {
      const [cover, accent, page] = th.swatch || ['#0f766e', '#2dd4bf', '#ffffff'];
      const toneLabel = th.tone === 'dark' ? t(lang, 'toneDark') : t(lang, 'toneLight');
      return `
        <button type="button" class="style-swatch-card ${state.theme === th.id ? 'is-active' : ''}" ${dataAttr}="${th.id}" aria-pressed="${state.theme === th.id}">
          <span class="style-swatch-preview" style="background:${cover};" aria-hidden="true">
            <span class="style-swatch-spine" style="background:${accent}; opacity:0.85;"></span>
            <span class="style-swatch-page" style="background:${page};"></span>
            <span class="style-swatch-accent" style="background:${accent};"></span>
          </span>
          <span class="style-swatch-meta">
            <span class="style-swatch-name">${th.label}</span>
            <span class="style-swatch-tone">${toneLabel}</span>
          </span>
        </button>
      `;
    })
    .join('');
  return `<div class="style-swatch-grid">${cards}</div>`;
}

export function renderStyleTriggerHtml(id, lang = state.lang) {
  const themes = getBookThemes(lang);
  const active = themes.find((th) => th.id === state.theme) || themes[0];
  const [cover, accent] = active.swatch || ['#0f766e', '#2dd4bf'];
  return `
    <button type="button" class="style-trigger-btn" id="${id}" title="${t(lang, 'chooseTheme')}" aria-label="${t(lang, 'chooseTheme')}" aria-haspopup="true">
      <span class="style-trigger-dot" style="background:linear-gradient(135deg, ${cover} 0%, ${accent} 100%);" aria-hidden="true"></span>
      <span>${active.label}</span>
      ${icon('chevronDown', 13)}
    </button>
  `;
}

export function toggleStylePopover(callbacks, { coverMode = false } = {}) {
  closeToolsPopover();
  if (styleMenuOpen) {
    closeStylePopover();
    return;
  }
  styleMenuOpen = true;
  const lang = state.lang;
  const pop = document.createElement('div');
  pop.id = 'style-gallery-popover';
  pop.className = `style-gallery-popover ${coverMode ? 'is-cover' : ''}`;
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', t(lang, 'chooseTheme'));
  pop.innerHTML = `
    <div class="style-gallery-head">
      <span class="style-gallery-title">${t(lang, 'bookTheme')}</span>
      <span class="style-gallery-count tabular">${t(lang, 'stylesCount')}</span>
    </div>
    ${renderStyleGridHtml(lang, 'data-popover-theme')}
  `;
  document.body.appendChild(pop);

  pop.querySelectorAll('[data-popover-theme]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextTheme = btn.dataset.popoverTheme;
      callbacks.onSetTheme?.(nextTheme);
      const themes = getBookThemes(state.lang);
      const activeMeta = themes.find((th) => th.id === nextTheme) || themes[0];
      pop.querySelectorAll('[data-popover-theme]').forEach((el) => {
        const active = el.dataset.popoverTheme === nextTheme;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-pressed', String(active));
      });
      const coverBtn = document.querySelector('#cover-style-btn');
      if (coverBtn && activeMeta) {
        const [cover, accent] = activeMeta.swatch || ['#0f766e', '#2dd4bf'];
        const dot = coverBtn.querySelector('.style-trigger-dot');
        if (dot) dot.style.background = `linear-gradient(135deg, ${cover} 0%, ${accent} 100%)`;
        const lbl = coverBtn.querySelector('span:not(.style-trigger-dot)');
        if (lbl) lbl.textContent = activeMeta.label;
      }
    });
  });
}

// Whisper-quiet top bar — with a crisp 1-tap EN | GL switcher
export function renderTopBar(topbarEl, { onGoHome, onOpenDrawer, onToggle3D, onSetLang }) {
  const lang = state.lang;
  const showInstall = canInstall();
  const showModeToggle = state.viewMode === 'read' || state.viewMode === 'popup';

  topbarEl.innerHTML = `
    <button type="button" class="topbar-brand" id="tb-brand">
      ${icon('bookOpen', 19)}
      <span>${t(lang, 'brand')}</span>
    </button>

    <div class="topbar-actions">
      ${renderLangSwitcherHtml(true)}
      ${
        showModeToggle
          ? `<button type="button" class="xp-chip" id="btn-toggle-3d" title="${state.viewMode === 'read' ? t(lang, 'mode3DTitle') : t(lang, 'modeReadTitle')}">
              ${icon(state.viewMode === 'read' ? 'layers3d' : 'bookOpen', 14)}
              <span>${state.viewMode === 'read' ? t(lang, 'mode3D') : t(lang, 'modeRead')}</span>
            </button>`
          : ''
      }
      ${
        showInstall
          ? `<button type="button" class="btn-primary btn-compact" id="btn-install-app">${icon('download', 15)}<span>${t(lang, 'install')}</span></button>`
          : state.viewMode !== 'cover'
            ? `<button type="button" class="btn-icon" id="btn-top-home" title="${t(lang, 'backToCover')}" aria-label="${t(lang, 'backToCover')}">${icon('home', 18)}</button>`
            : ''
      }
    </div>
  `;

  topbarEl.querySelector('#tb-brand')?.addEventListener('click', onGoHome);
  topbarEl.querySelector('#btn-top-home')?.addEventListener('click', onGoHome);
  topbarEl.querySelector('#btn-toggle-3d')?.addEventListener('click', () => onToggle3D?.());
  topbarEl.querySelector('#btn-install-app')?.addEventListener('click', () => {
    triggerInstall(() => onOpenDrawer('ios'));
  });
  topbarEl.querySelectorAll('[data-lang-set]').forEach((btn) => {
    btn.addEventListener('click', () => onSetLang?.(btn.dataset.langSet));
  });
}

function toggleToolsPopover(engine, callbacks) {
  if (toolsMenuOpen) {
    closeToolsPopover();
    return;
  }
  toolsMenuOpen = true;
  const lang = state.lang;
  const isBookmarked = state.bookmarks.includes(state.pageIndex);
  const scale = Math.round((BOOK_CONFIG.fontScales[state.fontScaleIndex] || 1) * 100);

  const menu = document.createElement('div');
  menu.id = 'tools-popover';
  menu.className = 'tools-popover';
  menu.setAttribute('role', 'menu');
  menu.innerHTML = `
    <div style="padding:4px 6px 8px; border-bottom:1px solid var(--border-hairline); margin-bottom:4px;">
      <div style="font-size:0.72rem; font-weight:700; color:var(--ink-muted); margin-bottom:5px;">${t(lang, 'chooseLang')}</div>
      ${renderLangSwitcherHtml(false)}
    </div>
    <button type="button" class="tools-menu-item" data-tool="toc">
      <span class="tools-menu-left">${icon('menu')}<span>${t(lang, 'contents')}</span></span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="search">
      <span class="tools-menu-left">${icon('search')}<span>${t(lang, 'searchBook')}</span></span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="glossary">
      <span class="tools-menu-left">${icon('glossary')}<span>${t(lang, 'glossary')}</span></span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="bookmark">
      <span class="tools-menu-left">${icon(isBookmarked ? 'bookmarkFilled' : 'bookmark')}<span>${isBookmarked ? t(lang, 'removeBookmark') : t(lang, 'bookmarkPage')}</span></span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="notes">
      <span class="tools-menu-left">${icon('note')}<span>${t(lang, 'myNotes')}</span></span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="font">
      <span class="tools-menu-left">${icon('type')}<span>${t(lang, 'textSize')}</span></span>
      <span class="tabular" style="font-size:0.78rem; color:var(--ink-muted);">${scale}%</span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="cover">
      <span class="tools-menu-left">${icon('home')}<span>${t(lang, 'backToCover')}</span></span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="full">
      <span class="tools-menu-left">${icon(document.fullscreenElement ? 'minimize' : 'maximize')}<span>${document.fullscreenElement ? t(lang, 'exitFullscreen') : t(lang, 'fullscreen')}</span></span>
    </button>
  `;

  document.body.appendChild(menu);

  menu.querySelectorAll('[data-lang-set]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeToolsPopover();
      callbacks.onSetLang?.(btn.dataset.langSet);
    });
  });

  menu.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = btn.dataset.tool;
      closeToolsPopover();

      if (action === 'toc' || action === 'search' || action === 'glossary' || action === 'notes') {
        playClick();
        callbacks.onOpenDrawer(action);
      } else if (action === 'bookmark') {
        const added = toggleBookmark(state.pageIndex);
        if (added) playSuccess();
        else playClick();
        callbacks.onToast(added ? t(state.lang, 'bookmarkedToast') : t(state.lang, 'bookmarkRemovedToast'));
        engine.render(null);
      } else if (action === 'font') {
        state.fontScaleIndex = (state.fontScaleIndex + 1) % BOOK_CONFIG.fontScales.length;
        const nextScale = BOOK_CONFIG.fontScales[state.fontScaleIndex];
        document.documentElement.style.setProperty('--reader-font-scale', String(nextScale));
        persistPrefs();
        playClick();
        callbacks.onToast(t(state.lang, 'textSizeToast', { pct: Math.round(nextScale * 100) }));
      } else if (action === 'cover') {
        engine.closeToCover();
      } else if (action === 'full') {
        playClick();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      }
    });
  });
}

// Calm, minimal floating dock
export function renderToolbar(toolbarEl, engine, callbacks) {
  closeToolsPopover();
  if (state.viewMode === 'cover') {
    toolbarEl.classList.add('hidden');
    return;
  }
  toolbarEl.classList.remove('hidden');

  const lang = state.lang;
  const mobile = window.innerWidth < 960;
  const pageLabel = mobile
    ? `${state.pageIndex + 1} / ${engine.pages.length}`
    : `${state.pageIndex + 1}–${Math.min(state.pageIndex + 2, engine.pages.length)} / ${engine.pages.length}`;

  toolbarEl.innerHTML = `
    <button type="button" class="btn-icon" id="tl-prev" ${state.pageIndex <= 0 ? 'disabled' : ''} title="${t(lang, 'prevPage')}" aria-label="${t(lang, 'prevPage')}">${icon('chevronLeft')}</button>
    <button type="button" class="toolbar-page-btn tabular" id="tl-toc" title="${t(lang, 'openContents')}">${pageLabel}</button>
    <button type="button" class="btn-icon" id="tl-next" ${state.pageIndex >= engine.getMaxPageIndex() ? 'disabled' : ''} title="${t(lang, 'nextPage')}" aria-label="${t(lang, 'nextPage')}">${icon('chevronRight')}</button>

    <div class="toolbar-sep"></div>
    ${renderStyleTriggerHtml('tl-style-btn', lang)}

    <div class="toolbar-sep"></div>
    <button type="button" class="btn-icon ${state.soundEnabled ? 'is-active' : ''}" id="tl-sound" title="${t(lang, 'toggleSound')}" aria-label="${t(lang, 'toggleSound')}">${icon(state.soundEnabled ? 'volumeOn' : 'volumeOff')}</button>
    <button type="button" class="btn-icon" id="tl-more" title="${t(lang, 'moreOptions')}" aria-label="${t(lang, 'moreOptions')}">${icon('more')}</button>
  `;

  toolbarEl.querySelector('#tl-prev')?.addEventListener('click', engine.prevPage);
  toolbarEl.querySelector('#tl-next')?.addEventListener('click', engine.nextPage);
  toolbarEl.querySelector('#tl-toc')?.addEventListener('click', () => {
    playClick();
    callbacks.onOpenDrawer('toc');
  });
  toolbarEl.querySelector('#tl-sound')?.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    setSoundEnabled(state.soundEnabled);
    persistPrefs();
    if (state.soundEnabled) playClick();
    callbacks.onToast(state.soundEnabled ? t(state.lang, 'soundOn') : t(state.lang, 'soundOff'));
    renderToolbar(toolbarEl, engine, callbacks);
  });
  toolbarEl.querySelector('#tl-style-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    playClick();
    toggleStylePopover(callbacks, { coverMode: false });
  });
  toolbarEl.querySelector('#tl-more')?.addEventListener('click', (e) => {
    e.stopPropagation();
    playClick();
    toggleToolsPopover(engine, callbacks);
  });
}

export function renderDrawer(drawerRoot, engine, searchIndex, callbacks) {
  closeToolsPopover();
  closeStylePopover();
  const kind = state.activeDrawer;
  if (!kind) {
    drawerRoot.innerHTML = '';
    return;
  }

  const lang = state.lang;
  const chapters = getChapters(lang);
  const glossary = getGlossary(lang);

  if (kind === 'ios') {
    drawerRoot.innerHTML = `
      <div class="backdrop is-center" id="drawer-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="${t(lang, 'iosTitle')}">
          <div class="drawer-header" style="padding:0 0 10px;">
            <h3>${t(lang, 'iosTitle')}</h3>
            <button type="button" class="btn-icon" id="drawer-close" aria-label="${t(lang, 'close')}">${icon('x')}</button>
          </div>
          <p style="font-size:0.92rem; color:var(--ink-secondary); line-height:1.65;">
            ${t(lang, 'iosStep1')}<br/>
            ${t(lang, 'iosStep2')}<br/>
            ${t(lang, 'iosStep3')}
          </p>
          <button type="button" class="btn-primary" id="ios-ok">${t(lang, 'iosOk')}</button>
        </div>
      </div>
    `;
    const close = () => callbacks.onCloseDrawer();
    drawerRoot.querySelector('#drawer-close')?.addEventListener('click', close);
    drawerRoot.querySelector('#ios-ok')?.addEventListener('click', close);
    drawerRoot.querySelector('#drawer-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'drawer-backdrop') close();
    });
    return;
  }

  let title = '';
  let bodyHtml = '';

  if (kind === 'toc') {
    title = t(lang, 'tocTitle');
    const bookmarksHtml = state.bookmarks.length
      ? `<div style="margin-bottom:10px;">
          <div class="ch-kicker">${t(lang, 'bookmarks')}</div>
          ${state.bookmarks
            .map(
              (p) => `<button type="button" class="search-result" style="width:100%;margin-bottom:6px;" data-goto-page="${p}"><strong>${t(lang, 'pageWord')} ${p + 1}</strong><span style="font-size:0.78rem;color:var(--ink-muted);">${engine.pages[p]?.headerTitle || ''}</span></button>`
            )
            .join('')}
        </div>`
      : '';

    bodyHtml = `
      ${bookmarksHtml}
      <div class="ch-kicker">${t(lang, 'chapters')}</div>
      <div class="toc-list">
        ${(() => {
          let cursor = 0;
          return chapters.map((ch) => {
            const done = state.completedChapters.includes(ch.id);
            const startPage = cursor;
            cursor += ch.spreads ? ch.spreads.length * 2 : 2;
            return `
              <button type="button" class="toc-item" data-goto-page="${startPage}">
                <span class="toc-item-left">
                  <span class="toc-num tabular">${ch.isClosing ? '★' : ch.number}</span>
                  <span class="toc-text"><span class="toc-title">${ch.title}</span><span class="toc-sub">${ch.subtitle}</span></span>
                </span>
                <span class="toc-meta ${done ? 'is-done' : ''}">${done ? '✓' : `${t(lang, 'pagePrefix')} ${startPage + 1}`}</span>
              </button>
            `;
          }).join('');
        })()}
      </div>
      <div style="margin-top:12px;">
        <div class="ch-kicker" style="margin-bottom:6px;">${t(lang, 'chooseLang')}</div>
        ${renderLangSwitcherHtml(false)}
      </div>
      <div style="margin-top:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <span class="ch-kicker">${t(lang, 'bookTheme')}</span>
          <span class="tabular" style="font-size:0.72rem; color:var(--ink-muted); font-weight:600;">${t(lang, 'stylesCount')}</span>
        </div>
        ${renderStyleGridHtml(lang, 'data-drawer-theme')}
      </div>
    `;
  } else if (kind === 'glossary') {
    title = t(lang, 'glossary');
    bodyHtml = Object.values(glossary)
      .map(
        (g) => `
        <div class="search-result" style="cursor:default;">
          <strong style="color:var(--accent-primary); font-size:0.9rem;">${g.term}</strong>
          <span style="font-size:0.84rem; color:var(--ink-secondary);">${g.short}</span>
        </div>
      `
      )
      .join('');
  } else if (kind === 'search') {
    title = t(lang, 'searchBook');
    bodyHtml = `
      <input type="search" class="search-input" id="book-search-input" placeholder="${t(lang, 'searchPlaceholder')}" autofocus />
      <div id="book-search-results" style="display:flex; flex-direction:column; gap:8px;"></div>
    `;
  } else if (kind === 'notes') {
    title = t(lang, 'myNotesTitle', { page: state.pageIndex + 1 });
    const current = state.notes[state.pageIndex] || '';
    const savedKeys = Object.keys(state.notes);
    bodyHtml = `
      <p style="font-size:0.84rem; color:var(--ink-muted);">${t(lang, 'notesOfflineHint')}</p>
      <textarea class="note-textarea" id="page-note-input" placeholder="${t(lang, 'notesPlaceholder')}">${current}</textarea>
      <button type="button" class="btn-primary" id="save-note-btn">${t(lang, 'saveNote')}</button>
      ${
        savedKeys.length
          ? `<div style="margin-top:10px;"><div class="ch-kicker" style="margin-bottom:6px;">${t(lang, 'otherNotes')}</div>
            ${savedKeys
              .map(
                (k) => `<button type="button" class="search-result" style="width:100%;margin-bottom:6px;" data-goto-page="${k}"><strong>${t(lang, 'pageWord')} ${Number(k) + 1}</strong><span style="font-size:0.8rem; color:var(--ink-secondary);">${state.notes[k].slice(0, 72)}</span></button>`
              )
              .join('')}</div>`
          : ''
      }
    `;
  }

  drawerRoot.innerHTML = `
    <div class="backdrop" id="drawer-backdrop">
      <aside class="drawer" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="drawer-header">
          <h3 style="font-size:1.05rem;">${title}</h3>
          <button type="button" class="btn-icon" id="drawer-close" aria-label="${t(lang, 'close')}">${icon('x')}</button>
        </div>
        <div class="drawer-body">${bodyHtml}</div>
      </aside>
    </div>
  `;

  drawerRoot.querySelector('#drawer-close')?.addEventListener('click', callbacks.onCloseDrawer);
  drawerRoot.querySelector('#drawer-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'drawer-backdrop') callbacks.onCloseDrawer();
  });

  drawerRoot.querySelectorAll('[data-goto-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      callbacks.onCloseDrawer();
      engine.goToPage(Number(btn.dataset.gotoPage));
    });
  });

  drawerRoot.querySelectorAll('[data-lang-set]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onSetLang?.(btn.dataset.langSet));
  });

  drawerRoot.querySelectorAll('[data-drawer-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      callbacks.onSetTheme(btn.dataset.drawerTheme);
      renderDrawer(drawerRoot, engine, searchIndex, callbacks);
    });
  });

  if (kind === 'notes') {
    drawerRoot.querySelector('#save-note-btn')?.addEventListener('click', () => {
      const val = drawerRoot.querySelector('#page-note-input')?.value || '';
      setNote(state.pageIndex, val);
      playSuccess();
      callbacks.onToast(t(state.lang, 'noteSavedToast'));
      callbacks.onCloseDrawer();
      callbacks.onStateSync();
    });
  }

  if (kind === 'search') {
    const inp = drawerRoot.querySelector('#book-search-input');
    const results = drawerRoot.querySelector('#book-search-results');
    const runSearch = () => {
      const q = (inp.value || '').trim().toLowerCase();
      if (!q) {
        results.innerHTML = `<div style="font-size:0.84rem; color:var(--ink-muted);">${t(state.lang, 'searchHint')}</div>`;
        return;
      }
      const matches = searchIndex.filter((e) => e.haystack.includes(q));
      if (!matches.length) {
        results.innerHTML = `<div style="font-size:0.86rem; color:var(--ink-muted);">${t(state.lang, 'searchNoResults', { q })}</div>`;
        return;
      }
      results.innerHTML = matches
        .map(
          (m, i) => `
          <button type="button" class="search-result" data-search-hit="${i}">
            <strong style="font-size:0.9rem; color:var(--ink-primary);">${m.title}</strong>
            <span style="font-size:0.8rem; color:var(--ink-secondary);">${m.subtitle}</span>
          </button>`
        )
        .join('');
      results.querySelectorAll('[data-search-hit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const hit = matches[Number(btn.dataset.searchHit)];
          callbacks.onCloseDrawer();
          if (hit.glossaryEntry) {
            callbacks.onOpenGlossary(hit.glossaryEntry);
          } else {
            engine.goToPage(hit.pageIdx);
          }
        });
      });
    };
    inp?.addEventListener('input', runSearch);
    runSearch();
  }
}
