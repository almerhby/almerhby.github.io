/* ============================================================
   Shared chrome, dialogs, citations, sharing and global actions
   ============================================================ */
(function () {
  'use strict';

  const Y = window.YAHYA;
  if (!Y) return;

  const {
    P, I, t, esc, truncate, formatDate, absolute, articleUrl, bookUrl, paperUrl,
    sourceLabel, titleOf, bookTypeLabel, paperTypeLabel, collectionLabel, subOf,
    summaryOf, venueOf, placeOf, publisherOf, abstractOf, readPref, writePref, SITE_URL
  } = Y;

  const ar = () => (Y.lang || 'ar') === 'ar';

  const DETAIL_TITLES = {
    index: { ar: 'د. يحيى أحمد المرهبي — أكاديمي وباحث ومفكّر تربوي', en: 'Dr. Yahya Ahmed Al-Marhabi — Academic, Researcher & Writer' },
    about: { ar: 'السيرة الأكاديمية — د. يحيى أحمد المرهبي', en: 'Academic Profile — Dr. Yahya Ahmed Al-Marhabi' },
    books: { ar: 'الكتب والرسائل — د. يحيى أحمد المرهبي', en: 'Books & Theses — Dr. Yahya Ahmed Al-Marhabi' },
    research: { ar: 'الأبحاث العلمية — د. يحيى أحمد المرهبي', en: 'Research — Dr. Yahya Ahmed Al-Marhabi' },
    articles: { ar: 'المقالات والكتابات — د. يحيى أحمد المرهبي', en: 'Writing Archive — Dr. Yahya Ahmed Al-Marhabi' },
    '404': { ar: 'الصفحة غير موجودة — د. يحيى أحمد المرهبي', en: 'Page not found — Dr. Yahya Ahmed Al-Marhabi' }
  };

  let navOpen = false;
  let currentCitation = null;
  let currentCitationFormat = 'apa';
  let lastFocused = null;
  let toastTimer = null;

  /* ------------------------------------------------------------
     Header & footer
     ------------------------------------------------------------ */
  function headerHTML() {
    const active = Y.PAGE === 'article' ? 'articles' : Y.PAGE;
    const nav = [
      ['index', 'index.html', 'home'],
      ['about', 'about.html', 'about'],
      ['books', 'books.html', 'books'],
      ['research', 'research.html', 'research'],
      ['articles', 'articles.html', 'articles']
    ];
    const links = nav.map(([key, href, label]) =>
      '<a class="nav-link" href="' + href + '"' + (active === key ? ' aria-current="page"' : '') + '>' +
      '<span class="t-ar">' + esc(Y.COPY.ar[label]) + '</span><span class="t-en">' + esc(Y.COPY.en[label]) + '</span></a>'
    ).join('');
    const mobileLinks = nav.map(([key, href, label]) =>
      '<a href="' + href + '"' + (active === key ? ' aria-current="page"' : '') + '>' +
      '<span class="t-ar">' + esc(Y.COPY.ar[label]) + '</span><span class="t-en">' + esc(Y.COPY.en[label]) + '</span></a>'
    ).join('');

    return '<a class="skip-link" href="#main"><span class="t-ar">' + esc(Y.COPY.ar.skip) + '</span><span class="t-en">' + esc(Y.COPY.en.skip) + '</span></a>' +
      '<header class="site-header" id="siteHeader"><div class="container header-inner">' +
      '<a class="brand" href="index.html" aria-label="' + esc(P.name_en || 'Yahya Al-Marhabi') + '">' +
      '<span class="brand-mark">' + Y.brandMark + '</span>' +
      '<span class="brand-text"><span class="brand-name"><span class="t-ar">د. يحيى المرهبي</span><span class="t-en">Yahya Al-Marhabi</span></span>' +
      '<span class="brand-sub"><span class="t-ar">' + esc(Y.COPY.ar.brandSub) + '</span><span class="t-en">' + esc(Y.COPY.en.brandSub) + '</span></span></span></a>' +
      '<nav class="main-nav" aria-label="' + esc(t('navLabel')) + '">' + links + '</nav>' +
      '<div class="header-actions">' +
      '<div class="lang-toggle" role="group" aria-label="' + esc(t('language')) + '">' +
      '<button class="lang-btn" type="button" data-action="set-lang" data-lang="ar" aria-pressed="false">عربي</button>' +
      '<button class="lang-btn" type="button" data-action="set-lang" data-lang="en" aria-pressed="false">EN</button></div>' +
      '<button class="icon-btn" type="button" data-action="toggle-theme" aria-label="' + esc(t('themeDark')) + '" title="' + esc(t('themeDark')) + '">' + I.moon + '</button>' +
      '<button class="nav-toggle" type="button" data-action="toggle-nav" aria-controls="mobileNav" aria-expanded="false" aria-label="' + esc(t('menu')) + '">' + I.menu + '</button>' +
      '</div></div></header>' +
      '<div class="mobile-nav" id="mobileNav"><div class="mobile-nav-inner">' + mobileLinks +
      '<div class="mobile-lang"><button class="filter-btn" type="button" data-action="set-lang" data-lang="ar">عربي</button><button class="filter-btn" type="button" data-action="set-lang" data-lang="en">English</button></div>' +
      '</div></div>';
  }

  function footerHTML() {
    const navLink = (href, label) => '<li><a href="' + href + '"><span class="t-ar">' + esc(Y.COPY.ar[label]) + '</span><span class="t-en">' + esc(Y.COPY.en[label]) + '</span></a></li>';
    return '<footer class="site-footer"><div class="container">' +
      '<div class="footer-grid">' +
      '<div class="footer-brand"><a class="brand" href="index.html"><span class="brand-mark">' + Y.brandMark + '</span>' +
      '<span class="brand-text"><span class="brand-name"><span class="t-ar">د. يحيى المرهبي</span><span class="t-en">Yahya Al-Marhabi</span></span>' +
      '<span class="brand-sub"><span class="t-ar">' + esc(Y.COPY.ar.brandSub) + '</span><span class="t-en">' + esc(Y.COPY.en.brandSub) + '</span></span></span></a>' +
      '<p><span class="t-ar">' + esc(Y.COPY.ar.footerAbout) + '</span><span class="t-en">' + esc(Y.COPY.en.footerAbout) + '</span></p>' +
      '<div class="social-row">' + Y.socialLinks() + '</div></div>' +
      '<div class="footer-col"><h4><span class="t-ar">' + esc(Y.COPY.ar.footerExplore) + '</span><span class="t-en">' + esc(Y.COPY.en.footerExplore) + '</span></h4><ul>' +
      navLink('index.html', 'home') + navLink('about.html', 'about') + navLink('books.html', 'books') + navLink('research.html', 'research') + navLink('articles.html', 'articles') + '</ul></div>' +
      '<div class="footer-col"><h4><span class="t-ar">' + esc(Y.COPY.ar.footerLibrary) + '</span><span class="t-en">' + esc(Y.COPY.en.footerLibrary) + '</span></h4><ul>' +
      '<li><a href="books.html?cat=self"><span class="t-ar">رباعية الذات الإنسانية</span><span class="t-en">The Human Self Quartet</span></a></li>' +
      '<li><a href="books.html"><span class="t-ar">جميع الكتب والرسائل</span><span class="t-en">All books & theses</span></a></li>' +
      '<li><a href="research.html"><span class="t-ar">الأبحاث المحكّمة</span><span class="t-en">Peer-reviewed research</span></a></li>' +
      '<li><a href="article.html?id=series-tabashir"><span class="t-ar">تباشير الصباح</span><span class="t-en">Morning Glimpses</span></a></li>' +
      '</ul></div>' +
      '<div class="footer-col"><h4><span class="t-ar">' + esc(Y.COPY.ar.footerConnect) + '</span><span class="t-en">' + esc(Y.COPY.en.footerConnect) + '</span></h4><ul>' +
      '<li><a href="mailto:' + esc(P.email) + '">' + esc(P.email) + '</a></li>' +
      '<li><a href="' + esc(P.scholar) + '" target="_blank" rel="noopener"><span class="t-ar">جوجل سكولار</span><span class="t-en">Google Scholar</span></a></li>' +
      '<li><a href="' + esc(P.aljazeera) + '" target="_blank" rel="noopener"><span class="t-ar">الجزيرة نت</span><span class="t-en">Al Jazeera</span></a></li>' +
      '<li><a href="' + esc(P.hekmah) + '" target="_blank" rel="noopener"><span class="t-ar">حكمة يمانية</span><span class="t-en">Hekmah Yamaniya</span></a></li>' +
      '<li><a href="' + Y.CV_PDF + '" target="_blank" rel="noopener"><span class="t-ar">السيرة الذاتية PDF</span><span class="t-en">CV (PDF)</span></a></li>' +
      '</ul></div></div>' +
      '<div class="footer-counter"><span class="counter-pill" title="' + (Y.lang === 'ar' ? 'إجمالي زيارات الموقع' : 'Total site visits') + '">' +
      I.user + '<span class="t-ar">زوار الموقع:</span><span class="t-en">Site Visitors:</span> <strong id="siteVisitorCount" data-counter="visitors">—</strong></span></div>' +
      '<div class="footer-bottom"><span>© ' + Y.currentYear() + ' ' + esc(P.name_ar || '') + ' — <span class="t-ar">' + esc(Y.COPY.ar.allRights) + '</span><span class="t-en">' + esc(Y.COPY.en.allRights) + '</span></span>' +
      '<span><span class="t-ar">موقع أكاديمي ومكتبة رقمية</span><span class="t-en">Academic portfolio & digital library</span></span></div>' +
      '</div></footer>';
  }

  function renderChrome() {
    const header = document.querySelector('[data-site-header]');
    const footer = document.querySelector('[data-site-footer]');
    if (header) header.innerHTML = headerHTML();
    if (footer) footer.innerHTML = footerHTML();
    updateLangButtons();
    updateThemeButtons();
    syncNavState();
  }

  function updateLangButtons() {
    document.querySelectorAll('[data-action="set-lang"]').forEach((button) => {
      const active = button.dataset.lang === Y.lang;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function updateThemeButtons() {
    document.documentElement.dataset.theme = Y.theme;
    const dark = Y.theme === 'dark';
    const label = dark ? t('themeLight') : t('themeDark');
    document.querySelectorAll('[data-action="toggle-theme"]').forEach((button) => {
      button.innerHTML = dark ? I.sun : I.moon;
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0c1310' : '#0f5b4a');
  }

  function applyPreferences() {
    document.documentElement.lang = Y.lang;
    document.documentElement.dir = Y.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = Y.theme;
    updateLangButtons();
    updateThemeButtons();
  }

  function setLanguage(next) {
    if (next !== 'ar' && next !== 'en') return;
    if (next === Y.lang) return;
    closeAllDialogs();
    Y.setLang(next);
    writePref('yahya-lang', next);
    applyPreferences();
    setPageTitle();
    renderChrome();
    if (typeof Y.__pageRender === 'function') Y.__pageRender();
    updateThemeButtons();
    window.scrollTo({ top: window.scrollY, behavior: 'auto' });
  }

  function setTheme(next) {
    Y.setTheme(next);
    writePref('yahya-theme', next);
    updateThemeButtons();
  }

  function toggleTheme() {
    setTheme(Y.theme === 'dark' ? 'light' : 'dark');
  }

  function setPageTitle() {
    const titles = DETAIL_TITLES[Y.PAGE];
    if (!titles) return;
    document.title = Y.lang === 'ar' ? titles.ar : titles.en;
  }

  /* ------------------------------------------------------------
     Mobile navigation & scroll chrome
     ------------------------------------------------------------ */
  function syncNavState() {
    document.body.classList.toggle('nav-open', navOpen);
    document.querySelectorAll('[data-action="toggle-nav"]').forEach((button) => {
      button.setAttribute('aria-expanded', navOpen ? 'true' : 'false');
    });
  }

  function toggleNav(force) {
    navOpen = typeof force === 'boolean' ? force : !navOpen;
    syncNavState();
  }

  function setupScroll() {
    const onScroll = () => {
      const header = document.querySelector('.site-header');
      if (header) header.classList.toggle('scrolled', window.scrollY > 8);
      updateProgress();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function updateProgress() {
    const bar = document.getElementById('readingBar');
    if (!bar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    bar.style.width = value.toFixed(2) + '%';
  }

  /* ------------------------------------------------------------
     Dialogs
     ------------------------------------------------------------ */
  function ensureDialogs() {
    if (document.getElementById('detailDialog')) return;
    const close = '<button class="modal-close" type="button" data-action="close-dialog" aria-label="' + esc(t('close')) + '">' + I.close + '</button>';
    document.body.insertAdjacentHTML('beforeend',
      '<dialog id="detailDialog" class="detail-dialog"><div class="modal-shell">' + close + '<div id="detailBody"></div></div></dialog>' +
      '<dialog id="pdfDialog" class="pdf-dialog" aria-labelledby="pdfTitle"><div class="modal-shell pdf-shell">' +
      '<div class="pdf-head">' +
      '<div class="pdf-head-info">' +
      '<div class="pdf-head-top"><span class="pdf-badge">' + esc(t('pdfReaderTitle')) + '</span><span id="pdfMeta" class="pdf-meta"></span></div>' +
      '<h3 id="pdfTitle"></h3>' +
      '</div>' +
      '<div class="pdf-actions">' +
      '<a id="pdfDownload" class="btn btn-primary btn-download" href="#" download>' + I.download + '<span>' + esc(t('downloadPdf')) + '</span></a>' +
      '<a id="pdfOpen" class="icon-btn" href="#" target="_blank" rel="noopener" aria-label="' + esc(t('openTab')) + '" title="' + esc(t('openTab')) + '">' + I.external + '</a>' +
      '<button class="icon-btn" type="button" data-action="pdf-fullscreen" aria-label="' + esc(t('fullscreen')) + '" title="' + esc(t('fullscreen')) + '">' + I.maximize + '</button>' +
      '<button class="icon-btn modal-close-btn" type="button" data-action="close-dialog" aria-label="' + esc(t('close')) + '" title="' + esc(t('close')) + '">' + I.close + '</button>' +
      '</div></div>' +
      '<div id="pdfNoticeBanner" style="display:none;padding:10px 18px;background:var(--card-bg,#fff9e6);border-bottom:1px solid var(--border,#e0c57a);align-items:center;justify-content:space-between;gap:12px;font-size:13px;line-height:1.6;flex-wrap:wrap">' +
      '<div style="display:flex;align-items:center;gap:8px"><span style="font-size:16px">🔒</span><span><strong style="color:var(--accent-brass,#996515)">' + (ar() ? 'حقوق الطبع محفوظة:' : 'Copyright Reserved:') + '</strong> ' +
      (ar() ? 'هذا الكتاب متاح للمطالعة المباشرة من الموقع فقط وغير متاح للتحميل التزاماً بحقوق الناشر (جامعة القرآن الكريم والعلوم الإسلامية).' : 'This book is available for online reading only. Direct download is disabled due to publisher copyright.') + '</span></div>' +
      '<a id="pdfNoticeLink" href="" target="_blank" rel="noopener" class="btn btn-sm btn-primary" style="white-space:nowrap;font-size:12px;text-decoration:none">' + I.external + (ar() ? 'اقتناء نسخة ورقية' : 'Order Print Copy') + '</a>' +
      '</div>' +
      '<nav class="pdf-mode-nav" aria-label="' + esc(t('readerEngine')) + '">' +
      '<div class="pdf-mode-tabs" role="tablist">' +
      '<button class="pdf-mode-tab active" type="button" role="tab" data-action="pdf-mode" data-mode="builtin" aria-selected="true"><span class="tab-badge">1</span><span>' + esc(t('modeBuiltin')) + '</span></button>' +
      '<button class="pdf-mode-tab" type="button" role="tab" data-action="pdf-mode" data-mode="flipbook" aria-selected="false"><span class="tab-badge">2</span><span>' + esc(t('modeFlipbook')) + '</span></button>' +
      '<button class="pdf-mode-tab" type="button" role="tab" data-action="pdf-mode" data-mode="google" aria-selected="false"><span class="tab-badge">3</span><span>' + esc(t('modeGoogle')) + '</span></button>' +
      '<button class="pdf-mode-tab" type="button" role="tab" data-action="pdf-mode" data-mode="native" aria-selected="false"><span class="tab-badge">4</span><span>' + esc(t('modeNative')) + '</span></button>' +
      '<button id="pdfChaptersTab" class="pdf-mode-tab" type="button" role="tab" data-action="pdf-mode" data-mode="chapters" aria-selected="false" style="display:none;"><span class="tab-badge">5</span><span>' + esc(t('modeChapters')) + '</span></button>' +
      '</div></nav>' +
      '<div class="pdf-views-container">' +
      '<div id="pdfBuiltinView" class="pdf-view-pane active">' +
      '<div class="pdf-subtoolbar">' +
      '<div class="pdf-subgroup">' +
      '<button class="pdf-pill-btn" type="button" data-action="toggle-scroll-mode" title="' + esc(t('viewMode')) + '"><span id="scrollModeIcon">📜</span><span id="scrollModeLabel">' + esc(t('modeContinuous')) + '</span></button>' +
      '<button class="pdf-pill-btn" type="button" data-action="cycle-theme" title="' + esc(t('themeSepia')) + '"><span id="readerThemeIcon">📜</span><span id="readerThemeLabel">' + esc(t('themeSepia')) + '</span></button>' +
      '</div>' +
      '<div class="pdf-subgroup zoom-group">' +
      '<button class="pdf-icon-tool" type="button" data-action="pdf-zoom-out" aria-label="' + esc(t('zoomOut')) + '" title="' + esc(t('zoomOut')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg></button>' +
      '<button class="pdf-pill-btn" type="button" data-action="pdf-fit-width" title="' + esc(t('zoomFitWidth')) + '"><span id="zoomPercent">' + esc(t('zoomFitWidth')) + '</span></button>' +
      '<button class="pdf-icon-tool" type="button" data-action="pdf-zoom-in" aria-label="' + esc(t('zoomIn')) + '" title="' + esc(t('zoomIn')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></button>' +
      '</div></div>' +
      '<div id="pdfCanvasContainer" class="pdf-canvas-container theme-sepia" tabindex="0">' +
      '<div id="pdfLoadingSpinner" class="pdf-spinner-box"><div class="pdf-spinner"></div><p id="pdfLoadingText">' + esc(t('loadingPdf')) + '</p></div>' +
      '<div id="pdfErrorBox" class="pdf-error-box" style="display:none;"></div>' +
      '<div id="pdfPagesHost" class="pdf-pages-host"></div>' +
      '</div>' +
      '<div id="pdfBottomBar" class="pdf-bottom-bar" style="display:none;">' +
      '<button id="pdfPrevBtn" class="btn btn-sm btn-ghost pdf-page-btn" type="button" data-action="pdf-prev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M15 18l-6-6 6-6"/></svg><span>' + esc(t('pagePrev')) + '</span></button>' +
      '<div class="pdf-page-jump"><span class="pdf-page-lbl">' + esc(t('pageLabel')) + '</span><input id="pdfPageInput" type="number" min="1" max="1" value="1" aria-label="' + esc(t('pageLabel')) + '"><span class="pdf-page-of">' + esc(t('pageOf')) + ' <strong id="pdfTotalPages">1</strong></span></div>' +
      '<button id="pdfNextBtn" class="btn btn-sm btn-ghost pdf-page-btn" type="button" data-action="pdf-next"><span>' + esc(t('pageNext')) + '</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 18l6-6-6-6"/></svg></button>' +
      '</div></div>' +
      '<div id="pdfFlipbookView" class="pdf-view-pane">' +
      '<div class="pdf-subtoolbar flipbook-subtoolbar">' +
      '<div class="pdf-subgroup">' +
      '<button id="flipbookSoundBtn" class="pdf-pill-btn sound-toggle-btn active" type="button" data-action="toggle-flip-sound" title="' + esc(t('flipbookSound')) + '">' +
      '<span class="sound-icon">' + I.volume + '</span>' +
      '<span id="flipbookSoundLabel">' + esc(t('soundOn')) + '</span>' +
      '</button>' +
      '<button id="flipSpreadBtn" class="pdf-pill-btn flip-spread-btn" type="button" data-action="toggle-flip-spread" title="' + esc(t('spreadTwo')) + '">' +
      '<span id="flipSpreadIcon">📖</span>' +
      '<span id="flipSpreadLabel">' + esc(t('spreadTwo')) + '</span>' +
      '</button>' +
      '<button id="flipThumbsBtn" class="pdf-pill-btn flip-thumbs-btn" type="button" data-action="toggle-flip-thumbs" title="' + esc(t('flipThumbs')) + '">' +
      '<span>🗂️</span>' +
      '<span id="flipThumbsLabel">' + esc(t('flipThumbs')) + '</span>' +
      '</button>' +
      '<button id="flipAutoBtn" class="pdf-pill-btn flip-auto-btn" type="button" data-action="toggle-flip-auto" title="' + esc(t('flipAuto')) + '">' +
      '<span id="flipAutoIcon">▶</span>' +
      '<span id="flipAutoLabel">' + esc(t('flipAuto')) + '</span>' +
      '</button>' +
      '<button id="flipBgBtn" class="pdf-pill-btn flip-bg-btn" type="button" data-action="cycle-flip-bg" title="' + esc(t('flipBg')) + '">' +
      '<span id="flipBgIcon">🪵</span>' +
      '<span id="flipBgLabel">' + (ar() ? 'خشبي' : 'Wood') + '</span>' +
      '</button>' +
      '</div>' +
      '<div class="pdf-subgroup">' +
      '<div class="flip-zoom-controls">' +
      '<button class="pdf-icon-tool" type="button" data-action="flip-zoom-out" aria-label="' + esc(t('zoomOut')) + '" title="' + esc(t('zoomOut')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg></button>' +
      '<button id="flipZoomResetBtn" class="pdf-pill-btn flip-zoom-pill" type="button" data-action="flip-zoom-reset" title="100%"><span id="flipZoomLabel">100%</span></button>' +
      '<button class="pdf-icon-tool" type="button" data-action="flip-zoom-in" aria-label="' + esc(t('zoomIn')) + '" title="' + esc(t('zoomIn')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></button>' +
      '<button id="flipWidthBtn" class="pdf-pill-btn flip-width-btn" type="button" data-action="toggle-flip-width" title="' + esc(t('flipWidth')) + '">' +
      '<span>↔️</span>' +
      '<span id="flipWidthLabel">' + esc(t('flipWidth')) + '</span>' +
      '</button>' +
      '</div>' +
      '<div class="pdf-page-jump">' +
      '<span class="pdf-page-lbl">' + esc(t('pageLabel')) + '</span>' +
      '<input id="flipbookPageInput" type="number" min="1" max="1" value="1" aria-label="' + esc(t('pageLabel')) + '">' +
      '<span class="pdf-page-of">' + esc(t('pageOf')) + ' <strong id="flipbookTotalPages">1</strong></span>' +
      '</div></div></div>' +
      '<div class="flipbook-workspace">' +
      '<aside id="flipThumbsDrawer" class="flip-thumbs-drawer" aria-hidden="true">' +
      '<div class="flip-thumbs-head">' +
      '<span>' + esc(t('flipThumbs')) + '</span>' +
      '<button class="icon-btn flip-thumbs-close" type="button" data-action="toggle-flip-thumbs" aria-label="' + esc(t('close')) + '">' + I.close + '</button>' +
      '</div>' +
      '<div id="flipThumbsGrid" class="flip-thumbs-grid"></div>' +
      '</aside>' +
      '<div id="flipbookStage" class="flipbook-stage bg-wood" tabindex="0">' +
      '<div class="flipbook-desk">' +
      '<div id="flipbookBook" class="flipbook-book" dir="ltr" style="direction:ltr;">' +
      '<div id="flipStackLeft" class="flipbook-stack-edge stack-left"></div>' +
      '<div id="flipPagesSurface" class="flip-pages-surface">' +
      '<div id="flipSpine" class="flipbook-spine"></div>' +
      '<div id="flipSlotLeft" class="flipbook-page-wrapper slot-left">' +
      '<div class="flipbook-page-inner"><canvas id="flipCanvasLeft" class="flip-canvas" dir="ltr" style="direction:ltr;"></canvas></div>' +
      '<div class="flip-gutter-shadow gutter-left"></div>' +
      '<div class="flip-corner-badge corner-tl"></div>' +
      '<div class="flip-corner-badge corner-bl"></div>' +
      '</div>' +
      '<div id="flipSlotRight" class="flipbook-page-wrapper slot-right">' +
      '<div class="flipbook-page-inner"><canvas id="flipCanvasRight" class="flip-canvas" dir="ltr" style="direction:ltr;"></canvas></div>' +
      '<div class="flip-gutter-shadow gutter-right"></div>' +
      '<div class="flip-corner-badge corner-tr"></div>' +
      '<div class="flip-corner-badge corner-br"></div>' +
      '</div>' +
      '<canvas id="flipCurlCanvas" class="flip-curl-canvas" aria-hidden="true"></canvas>' +
      '</div>' +
      '<div id="flipStackRight" class="flipbook-stack-edge stack-right"></div>' +
      '<button id="flipArrowLeft" class="flip-nav-arrow arrow-left" type="button" data-action="flip-click-left" aria-label="' + esc(t('flipNext')) + '" title="' + esc(t('flipNext')) + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M15 18l-6-6 6-6"/></svg>' +
      '</button>' +
      '<button id="flipArrowRight" class="flip-nav-arrow arrow-right" type="button" data-action="flip-click-right" aria-label="' + esc(t('flipPrev')) + '" title="' + esc(t('flipPrev')) + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 18l6-6-6-6"/></svg>' +
      '</button>' +
      '</div></div>' +
      '<div id="flipFloatingHint" class="flipbook-floating-hint">💡 ' + esc(t('flipHintCurl')) + '</div>' +
      '</div></div>' +
      '<div class="pdf-bottom-bar flipbook-bottom-bar">' +
      '<div class="flip-nav-cluster">' +
      '<button id="flipFirstBtn" class="icon-btn flip-edge-btn" type="button" data-action="flip-first" aria-label="' + esc(t('flipFirst')) + '" title="' + esc(t('flipFirst')) + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="' + (ar() ? 'M19 5v14M14 18l-6-6 6-6' : 'M5 5v14M10 18l6-6-6-6') + '" transform="' + (ar() ? 'scale(-1,1) translate(-24,0)' : 'scale(-1,1) translate(-24,0)') + '"/></svg>' +
      '</button>' +
      '<button id="flipPrevBtn" class="btn btn-sm btn-ghost pdf-page-btn" type="button" data-action="flip-prev" title="' + esc(t('flipPrev')) + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="' + (ar() ? 'M9 18l6-6-6-6' : 'M15 18l-6-6 6-6') + '"/></svg>' +
      '<span>' + esc(t('flipPrev')) + '</span>' +
      '</button>' +
      '</div>' +
      '<div class="flip-scrubber-wrap">' +
      '<input id="flipbookSlider" class="flip-range" type="range" min="1" max="1" value="1" aria-label="' + esc(t('pageLabel')) + '">' +
      '<div id="flipbookStatus" class="flipbook-status-label"></div>' +
      '</div>' +
      '<div class="flip-nav-cluster">' +
      '<button id="flipNextBtn" class="btn btn-sm btn-ghost pdf-page-btn" type="button" data-action="flip-next" title="' + esc(t('flipNext')) + '">' +
      '<span>' + esc(t('flipNext')) + '</span>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="' + (ar() ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6') + '"/></svg>' +
      '</button>' +
      '<button id="flipLastBtn" class="icon-btn flip-edge-btn" type="button" data-action="flip-last" aria-label="' + esc(t('flipLast')) + '" title="' + esc(t('flipLast')) + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="' + (ar() ? 'M5 5v14M15 18l-6-6 6-6' : 'M19 5v14M9 18l6-6-6-6') + '"/></svg>' +
      '</button>' +
      '</div></div></div>' +
      '<div id="pdfGoogleView" class="pdf-view-pane">' +
      '<div class="pdf-notice-bar"><p>' + esc(t('googleNotice')) + '</p><button class="btn btn-sm btn-ghost" type="button" data-action="reload-google">' + esc(t('retry')) + '</button></div>' +
      '<div class="pdf-frame-wrap"><iframe id="pdfGoogleFrame" title="Google Docs Viewer" loading="lazy"></iframe></div>' +
      '</div>' +
      '<div id="pdfNativeView" class="pdf-view-pane">' +
      '<div class="pdf-notice-bar"><p>' + esc(t('nativeNotice')) + '</p></div>' +
      '<div class="pdf-frame-wrap"><iframe id="pdfFrame" title="Native PDF Viewer" loading="lazy"></iframe></div>' +
      '</div>' +
      '<div id="pdfChaptersView" class="pdf-view-pane">' +
      '<div id="pdfChaptersContent" class="pdf-chapters-scroll"></div>' +
      '</div></div></div></dialog>' +
      '<dialog id="citationDialog" class="citation-dialog"><div class="modal-shell">' + close + '<div id="citationBody"></div></div></dialog>' +
      '<div class="toast" id="toast" role="status" aria-live="polite"><div class="toast-inner"></div></div>'
    );

    const pdfDialog = document.getElementById('pdfDialog');
    pdfDialog.addEventListener('close', () => {
      cleanupPdfReader();
      syncModalState();
    });
    document.querySelectorAll('dialog').forEach((dialog) => {
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) {
          dialog.close();
          syncModalState();
        }
      });
      dialog.addEventListener('close', syncModalState);
      dialog.addEventListener('cancel', () => setTimeout(syncModalState, 0));
    });
    if (window.MutationObserver) {
      const observer = new MutationObserver(syncModalState);
      document.querySelectorAll('dialog').forEach((dialog) => {
        observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
      });
    }
  }

  function syncModalState() {
    const anyOpen = Array.from(document.querySelectorAll('dialog')).some((dialog) => dialog.open);
    document.body.classList.toggle('modal-open', anyOpen);
  }

  function openDialog(dialog) {
    if (!dialog) return;
    lastFocused = document.activeElement;
    if (!dialog.open) dialog.showModal();
    syncModalState();
    const focusTarget = dialog.querySelector('.modal-close, button, a[href], iframe');
    if (focusTarget) setTimeout(() => focusTarget.focus(), 30);
  }

  function closeAllDialogs() {
    if (pdfState._pageObserver) {
      try { pdfState._pageObserver.disconnect(); } catch (e) {}
      pdfState._pageObserver = null;
    }
    document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close());
    syncModalState();
    if (lastFocused && typeof lastFocused.focus === 'function') {
      try { lastFocused.focus(); } catch (e) { /* ignore */ }
    }
  }

  function toast(message) {
    const root = document.getElementById('toast');
    if (!root) return;
    root.querySelector('.toast-inner').textContent = message;
    root.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => root.classList.remove('show'), 2400);
  }

  /* ------------------------------------------------------------
     Books, papers, PDFs
     ------------------------------------------------------------ */
  function openBook(id) {
    ensureDialogs();
    const book = Y.BOOKS.find((item) => item.id === id);
    if (!book) return;
    const chapters = Array.isArray(book.chapters) ? book.chapters : [];
    const links = [];
    if (book.read_url) links.push('<a href="' + esc(book.read_url) + '" target="_blank" rel="noopener" data-action="track-book-read" data-id="' + esc(book.id) + '">' + I.bookOpen + (ar() ? 'رابط المعاينة والقراءة المباشرة (FlipHTML5)' : 'Online Preview & Reader (FlipHTML5)') + '</a>');
    if (book.store_url) links.push('<a href="' + esc(book.store_url) + '" target="_blank" rel="noopener">' + I.external + (ar() ? 'متجر بوك ستور اليمن (اقتناء الكتاب)' : 'Yemen Bookstore (Order Copy)') + '</a>');
    if (book.publisher_url) links.push('<a href="' + esc(book.publisher_url) + '" target="_blank" rel="noopener">' + I.external + (ar() ? 'موقع جامعة القرآن الكريم والعلوم الإسلامية' : 'University Website') + '</a>');
    if (book.external_url && !book.store_url) links.push('<a href="' + esc(book.external_url) + '" target="_blank" rel="noopener">' + I.external + 'فولابوك / Foulabook</a>');
    if (book.noor_url) links.push('<a href="' + esc(book.noor_url) + '" target="_blank" rel="noopener">' + I.bookOpen + 'نور / Noor</a>');
    const body =
      '<div class="book-modal-grid"><div class="book-modal-cover">' + Y.bookCover(book, true) + '</div>' +
      '<div class="book-modal-info"><div class="eyebrow">' + esc(bookTypeLabel(book.typ)) + ' · ' + esc(book.year) + '</div>' +
      '<h2 class="' + (Y.titleIsArabicOnly(book) ? 'ar-text' : '') + '">' + esc(titleOf(book)) + '</h2>' +
      '<p class="book-modal-sub">' + esc(subOf(book)) + '</p>' +
      '<div class="modal-meta"><span class="chip">' + esc(book.year) + '</span>' +
      (book.pages ? '<span class="chip">' + esc(book.pages) + ' ' + esc(t('pages')) + '</span>' : '') +
      '<span class="chip">' + esc(collectionLabel(book.cat)) + '</span>' +
      '<span class="chip">' + esc(publisherOf(book)) + '</span>' +
      '<span class="chip chip--counter" title="' + (Y.lang === 'ar' ? 'عدد القراءات' : 'Total reads') + '">' + I.eye + '<strong id="bookReadCount">' + ((window.YAHYA_COUNTER && window.YAHYA_COUNTER.getBookStats(book.id).reads) || 0).toLocaleString('en-US') + '</strong> <span class="t-ar">قراءة</span><span class="t-en">reads</span></span>' +
      (book.pdf && !book.no_download ? '<span class="chip chip--counter" title="' + (Y.lang === 'ar' ? 'عدد مرات التحميل' : 'Total downloads') + '">' + I.download + '<strong id="bookDownloadCount">' + ((window.YAHYA_COUNTER && window.YAHYA_COUNTER.getBookStats(book.id).downloads) || 0).toLocaleString('en-US') + '</strong> <span class="t-ar">تحميل</span><span class="t-en">downloads</span></span>' : (book.no_download ? '<span class="chip" style="background:#fff3cd;color:#856404;border-color:#ffeeba">🔒 ' + (ar() ? 'متاح للمعاينة والقراءة فقط (حقوق النشر محفوظة)' : 'Online Preview & Read-only') + '</span>' : '')) + '</div>' +
      '<div class="modal-actions">' +
      (book.pdf ? '<button class="btn btn-primary" type="button" data-action="pdf-book" data-id="' + esc(book.id) + '">' + I.bookOpen + esc(t('readNow')) + '</button>' : (book.read_url ? '<a class="btn btn-primary" href="' + esc(book.read_url) + '" target="_blank" rel="noopener" data-action="track-book-read" data-id="' + esc(book.id) + '">' + I.bookOpen + (ar() ? 'معاينة وقراءة الكتاب' : esc(t('readNow'))) + '</a>' : '')) +
      '<button class="btn btn-ghost" type="button" data-action="cite-book" data-id="' + esc(book.id) + '">' + I.quote + esc(t('cite')) + '</button>' +
      '<button class="btn btn-ghost" type="button" data-action="share-book" data-id="' + esc(book.id) + '">' + I.share + esc(t('share')) + '</button>' +
      (book.pdf && !book.no_download ? '<a class="btn btn-ghost" href="' + esc(book.pdf) + '" download data-download-book="' + esc(book.id) + '">' + I.download + esc(t('downloadPdf')) + '</a>' : '') +
      (book.store_url ? '<a class="btn btn-brass" href="' + esc(book.store_url) + '" target="_blank" rel="noopener">' + I.external + (ar() ? 'اقتناء نسخة ورقية' : 'Order Print Copy') + '</a>' : '') +
      '</div>' +
      (book.no_download ? '<div style="margin:14px 0;padding:12px 16px;background:var(--card-bg, #fff9e6);border-right:4px solid var(--accent-brass, #d4af37);border-radius:8px;font-size:14px;line-height:1.7"><strong style="color:var(--accent-brass, #996515)">⚠️ حقوق الطبع محفوظة:</strong> ' + (ar() ? 'هذا الكتاب متاح للمعاينة والقراءة المباشرة فقط عبر رابط القراءة المرفق، وغير متاح للتحميل أو التنزيل التزاماً بحقوق الطبع والنشر الخاصة بالجهة الناشرة (جامعة القرآن الكريم والعلوم الإسلامية). لمن يرغب باقتناء نسخة ورقية معتمدة يمكنه طلبها عبر متجر بوك ستور اليمن أو التواصل المباشر مع الجامعة.' : 'This book is available for online preview and reading only via the attached reader link. Direct download is disabled due to publisher copyright.') + '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' + (book.read_url ? '<a href="' + esc(book.read_url) + '" target="_blank" rel="noopener" data-action="track-book-read" data-id="' + esc(book.id) + '" class="btn btn-sm btn-primary" style="display:inline-flex;align-items:center;gap:6px">' + I.bookOpen + (ar() ? 'معاينة وقراءة الكتاب (للقراءة فقط)' : 'Preview & Read Online') + '</a>' : '') + (book.store_url ? '<a href="' + esc(book.store_url) + '" target="_blank" rel="noopener" class="btn btn-sm btn-brass" style="display:inline-flex;align-items:center;gap:6px">' + I.external + (ar() ? 'رابط اقتناء الكتاب (متجر بوك ستور اليمن)' : 'Acquire Book (Yemen Bookstore)') + '</a>' : '') + (book.publisher_url ? '<a href="' + esc(book.publisher_url) + '" target="_blank" rel="noopener" class="btn btn-sm btn-ghost" style="display:inline-flex;align-items:center;gap:6px">' + I.external + (ar() ? 'موقع الجامعة الناشرة' : 'Publisher Website') + '</a>' : '') + '</div></div>' : '') +
      (book.id === 'book-05' ? '<div style="margin:14px 0;padding:12px 16px;background:var(--green-soft);border-right:4px solid var(--green);border-radius:8px;font-size:14px;line-height:1.7"><strong style="color:var(--green)">📌 تنبيه للقراء:</strong> هذا الكتاب متاح بالكامل (394 صفحة) عبر عارض القراءة المباشر بالموقع أو عبر تحميل ملف الـ PDF كاملاً. إذا كنت تتصفح عبر موقع (نور للكتب) فإن المنصة تقتصر على عينة معاينة لأول 20 صفحة فقط، لذا يُرجى استخدام زر <strong>(اقرأ الآن)</strong> أدناه للمطالعة الكاملة.</div>' : '') +
      '<div class="modal-section"><h3>' + esc(t('summary')) + '</h3><p>' + esc(summaryOf(book)) + '</p></div>' +
      (chapters.length ? '<div class="modal-section"><h3>' + esc(t('contents')) + '</h3><div class="chapter-list">' +
        chapters.map((chapter, index) => '<details class="chapter-item"><summary>' + esc(chapter.title_ar || chapter.title_en || (t('part') + ' ' + (index + 1))) + '</summary><p>' + esc(chapter.text_ar || chapter.text_en || '') + '</p></details>').join('') +
        '</div></div>' : '') +
      (links.length ? '<div class="modal-links">' + links.join('') + '</div>' : '') +
      '</div></div>';
    document.getElementById('detailBody').innerHTML = body;
    openDialog(document.getElementById('detailDialog'));
  }

  function openPaper(id) {
    ensureDialogs();
    const paper = Y.PAPERS.find((item) => item.id === id);
    if (!paper) return;
    const doi = paper.doi || '';
    const body =
      '<div class="book-modal-grid paper-modal-grid">' +
      '<div class="paper-emblem"><div class="eyebrow">' + esc(paperTypeLabel(paper.typ)) + '</div>' +
      '<div class="paper-emblem-icon">' + I.file + '</div><div class="paper-emblem-year">' + esc(paper.year) + '</div>' +
      '<div class="paper-emblem-venue">' + esc(venueOf(paper)) + '</div></div>' +
      '<div class="book-modal-info"><div class="eyebrow">' + esc(paperTypeLabel(paper.typ)) + ' · ' + esc(paper.year) + '</div>' +
      '<h2 class="' + (Y.titleIsArabicOnly(paper) ? 'ar-text' : '') + '">' + esc(titleOf(paper)) + '</h2>' +
      '<p class="book-modal-sub">' + esc(subOf(paper)) + '</p>' +
      '<div class="modal-meta"><span class="chip">' + esc(paper.year) + '</span><span class="chip">' + esc(venueOf(paper)) + '</span>' +
      (placeOf(paper) ? '<span class="chip">' + esc(placeOf(paper)) + '</span>' : '') + (doi ? '<span class="chip chip--green">DOI</span>' : '') +
      '<span class="chip chip--counter" title="' + (Y.lang === 'ar' ? 'عدد القراءات' : 'Total reads') + '">' + I.eye + '<strong id="paperReadCount">' + ((window.YAHYA_COUNTER && window.YAHYA_COUNTER.getPaperStats(paper.id).reads) || 0).toLocaleString('en-US') + '</strong> <span class="t-ar">قراءة</span><span class="t-en">reads</span></span>' +
      (paper.pdf ? '<span class="chip chip--counter" title="' + (Y.lang === 'ar' ? 'عدد مرات التحميل' : 'Total downloads') + '">' + I.download + '<strong id="paperDownloadCount">' + ((window.YAHYA_COUNTER && window.YAHYA_COUNTER.getPaperStats(paper.id).downloads) || 0).toLocaleString('en-US') + '</strong> <span class="t-ar">تحميل</span><span class="t-en">downloads</span></span>' : '') + '</div>' +
      '<div class="modal-actions">' +
      (paper.pdf ? '<button class="btn btn-primary" type="button" data-action="pdf-paper" data-id="' + esc(paper.id) + '">' + I.bookOpen + esc(t('readPdf')) + '</button>' : '') +
      '<button class="btn btn-ghost" type="button" data-action="cite-paper" data-id="' + esc(paper.id) + '">' + I.quote + esc(t('cite')) + '</button>' +
      '<button class="btn btn-ghost" type="button" data-action="share-paper" data-id="' + esc(paper.id) + '">' + I.share + esc(t('share')) + '</button>' +
      (paper.pdf ? '<a class="btn btn-ghost" href="' + esc(paper.pdf) + '" download data-download-paper="' + esc(paper.id) + '">' + I.download + esc(t('downloadPdf')) + '</a>' : '') +
      (doi ? '<a class="btn btn-ghost" href="' + esc(doi) + '" target="_blank" rel="noopener">' + I.link + esc(t('openDoi')) + '</a>' : '') +
      '</div>' +
      '<div class="modal-section"><h3>' + esc(t('abstract')) + '</h3><p>' + esc(abstractOf(paper)) + '</p></div>' +
      (paper.external_url || paper.pdf ? '<div class="modal-links">' +
        (paper.pdf ? '<a href="' + esc(paper.pdf) + '" target="_blank" rel="noopener">' + I.file + esc(t('pdfAvailable')) + '</a>' : '') +
        (paper.external_url ? '<a href="' + esc(paper.external_url) + '" target="_blank" rel="noopener">' + I.external + esc(t('external')) + '</a>' : '') +
        (doi ? '<a href="' + esc(doi) + '" target="_blank" rel="noopener">' + I.link + esc(doi) + '</a>' : '') +
        '</div>' : '') +
      '</div></div>';
    document.getElementById('detailBody').innerHTML = body;
    openDialog(document.getElementById('detailDialog'));
  }

  /* ------------------------------------------------------------
     PDF Reader Engine (Multi-Method & Mobile-Optimized)
     ------------------------------------------------------------ */
  let pdfState = {
    url: '',
    title: '',
    meta: '',
    item: null,
    mode: 'builtin', // 'builtin' | 'flipbook' | 'google' | 'native' | 'chapters'
    doc: null,
    currentLoadedUrl: '',
    currentPage: 1,
    totalPages: 1,
    scaleMode: 'fit-width',
    currentScale: 1,
    scrollMode: 'continuous', // default continuous
    theme: 'sepia',           // default warm / sepia
    soundEnabled: true,       // default sound on
    flipPage: 1,
    flipZoom: 1,
    flipFitWidth: false,
    flipBgTheme: 'wood',
    flipThumbsOpen: false,
    flipAutoPlaying: false,
    flipAutoTimer: null,
    flipPageCache: new Map(),
    flipThumbObserver: null,
    flipCurl: null,
    flipLayout: { pageW: 400, pageH: 560, isSingle: false, isRtl: true, cur: 1 },
    isFlipping: false,
    touchStartX: 0,
    touchStartY: 0,
    touchStartTime: 0,
    renderTask: null,
    pdfJsPromise: null
  };

  function playPageFlipSound() {
    if (!pdfState.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!window._flipAudioCtx) {
        window._flipAudioCtx = new AudioCtx();
      }
      const ctx = window._flipAudioCtx;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      const duration = 0.34;
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        output[i] = (b0 + b1 + b2) * 0.28;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.4;
      filter.frequency.setValueAtTime(2100, now);
      filter.frequency.exponentialRampToValueAtTime(950, now + 0.12);
      filter.frequency.exponentialRampToValueAtTime(320, now + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.32, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.24, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } catch (e) {
      /* AudioContext gesture requirement */
    }
  }

  function toggleFlipSound() {
    pdfState.soundEnabled = !pdfState.soundEnabled;
    const btn = document.getElementById('flipbookSoundBtn');
    const lbl = document.getElementById('flipbookSoundLabel');
    if (btn && lbl) {
      btn.classList.toggle('active', pdfState.soundEnabled);
      lbl.textContent = esc(t(pdfState.soundEnabled ? 'soundOn' : 'soundOff'));
      const iconSpan = btn.querySelector('.sound-icon');
      if (iconSpan) iconSpan.innerHTML = pdfState.soundEnabled ? I.volume : I.volumeMute;
    }
    if (pdfState.soundEnabled) {
      playPageFlipSound();
    }
  }

  function loadPdfJsScript() {
    if (window.pdfjsLib) {
      if (!window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/js/vendor/pdf.worker.min.js';
      }
      return Promise.resolve(window.pdfjsLib);
    }
    if (pdfState.pdfJsPromise) return pdfState.pdfJsPromise;

    pdfState.pdfJsPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/js/vendor/pdf.min.js';
      script.onload = () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/js/vendor/pdf.worker.min.js';
          resolve(window.pdfjsLib);
        } else {
          fallbackCdn();
        }
      };
      script.onerror = () => fallbackCdn();

      function fallbackCdn() {
        const cdnScript = document.createElement('script');
        cdnScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
        cdnScript.onload = () => {
          if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            resolve(window.pdfjsLib);
          } else {
            reject(new Error('PDF.js could not be loaded'));
          }
        };
        cdnScript.onerror = () => reject(new Error('Failed to load PDF engine'));
        document.head.appendChild(cdnScript);
      }

      document.head.appendChild(script);
    });

    return pdfState.pdfJsPromise;
  }

  function openPdf(url, title, meta, item) {
    if (!url) return;
    ensureDialogs();
    pdfState.url = url;
    pdfState.title = title || 'PDF';
    pdfState.meta = meta || '';
    pdfState.item = item || null;
    pdfState.currentPage = 1;
    pdfState.flipPage = 1;
    pdfState.flipZoom = 1;
    pdfState.isFlipping = false;
    stopFlipAuto();
    if (pdfState.flipPageCache) pdfState.flipPageCache.clear();
    if (pdfState.flipThumbObserver) {
      try { pdfState.flipThumbObserver.disconnect(); } catch (e) {}
      pdfState.flipThumbObserver = null;
    }
    const thumbsGrid = document.getElementById('flipThumbsGrid');
    if (thumbsGrid) thumbsGrid.innerHTML = '';
    pdfState.scrollMode = 'continuous'; // default continuous scroll
    pdfState.theme = 'sepia';           // default warm / sepia mode

    document.getElementById('pdfTitle').textContent = pdfState.title;
    document.getElementById('pdfMeta').textContent = pdfState.meta;

    const isNoDownload = Boolean(item && item.no_download);

    const download = document.getElementById('pdfDownload');
    if (download) {
      download.style.display = isNoDownload ? 'none' : '';
      if (!isNoDownload) {
        download.href = url;
        const filename = url.split('/').pop() || 'document.pdf';
        download.setAttribute('download', filename);
      } else {
        download.removeAttribute('href');
      }
    }

    const open = document.getElementById('pdfOpen');
    if (open) {
      open.style.display = isNoDownload ? 'none' : '';
      if (!isNoDownload) {
        open.href = url;
      } else {
        open.removeAttribute('href');
      }
    }

    const noticeBanner = document.getElementById('pdfNoticeBanner');
    if (noticeBanner) {
      if (isNoDownload) {
        noticeBanner.style.display = 'flex';
        const noticeLink = document.getElementById('pdfNoticeLink');
        if (noticeLink && item && item.store_url) {
          noticeLink.href = item.store_url;
          noticeLink.style.display = 'inline-flex';
        } else if (noticeLink) {
          noticeLink.style.display = 'none';
        }
      } else {
        noticeBanner.style.display = 'none';
      }
    }

    // Apply default warm sepia theme
    const container = document.getElementById('pdfCanvasContainer');
    if (container) {
      container.classList.remove('theme-night');
      container.classList.add('theme-sepia');
      container.oncontextmenu = isNoDownload ? function(e) { e.preventDefault(); return false; } : null;
    }
    const themeIcon = document.getElementById('readerThemeIcon');
    const themeLbl = document.getElementById('readerThemeLabel');
    if (themeIcon) themeIcon.textContent = '📜';
    if (themeLbl) themeLbl.textContent = esc(t('themeSepia'));

    const scrollModeLabel = document.getElementById('scrollModeLabel');
    const scrollModeIcon = document.getElementById('scrollModeIcon');
    if (scrollModeLabel) scrollModeLabel.textContent = esc(t('modeContinuous'));
    if (scrollModeIcon) scrollModeIcon.textContent = '📜';

    const bottomBar = document.getElementById('pdfBottomBar');
    if (bottomBar) bottomBar.style.display = 'none';

    // Check if chapters tab should be available
    const chaptersTab = document.getElementById('pdfChaptersTab');
    if (item && Array.isArray(item.chapters) && item.chapters.length > 0) {
      chaptersTab.style.display = '';
    } else {
      chaptersTab.style.display = 'none';
      if (pdfState.mode === 'chapters') pdfState.mode = 'builtin';
    }

    openDialog(document.getElementById('pdfDialog'));
    switchPdfMode(pdfState.mode || 'builtin');
    initPdfTouchEvents();
  }

  function switchPdfMode(mode) {
    pdfState.mode = mode;
    document.querySelectorAll('.pdf-mode-tab').forEach((tab) => {
      const isActive = tab.dataset.mode === mode;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    // Toggle panes
    const builtinView = document.getElementById('pdfBuiltinView');
    const flipbookView = document.getElementById('pdfFlipbookView');
    const googleView = document.getElementById('pdfGoogleView');
    const nativeView = document.getElementById('pdfNativeView');
    const chaptersView = document.getElementById('pdfChaptersView');

    if (builtinView) builtinView.classList.toggle('active', mode === 'builtin');
    if (flipbookView) flipbookView.classList.toggle('active', mode === 'flipbook');
    if (googleView) googleView.classList.toggle('active', mode === 'google');
    if (nativeView) nativeView.classList.toggle('active', mode === 'native');
    if (chaptersView) chaptersView.classList.toggle('active', mode === 'chapters');

    if (mode !== 'flipbook') {
      stopFlipAuto();
    }

    if (mode === 'builtin') {
      if (!pdfState.doc || pdfState.currentLoadedUrl !== pdfState.url) {
        loadBuiltinPdf();
      } else {
        renderCurrentPage();
      }
    } else if (mode === 'flipbook') {
      if (!pdfState.doc || pdfState.currentLoadedUrl !== pdfState.url) {
        loadBuiltinPdf().then(() => {
          requestAnimationFrame(() => renderFlipbookSpread());
        }).catch(() => {});
      } else {
        requestAnimationFrame(() => renderFlipbookSpread());
      }
    } else if (mode === 'google') {
      loadGoogleViewer();
    } else if (mode === 'native') {
      loadNativeViewer();
    } else if (mode === 'chapters') {
      renderChaptersView();
    }
  }

  function loadGoogleViewer() {
    const frame = document.getElementById('pdfGoogleFrame');
    // Ensure URL is absolute for Google's servers
    let absUrl = pdfState.url;
    if (!/^https?:\/\//i.test(absUrl)) {
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.protocol === 'file:') {
        absUrl = 'https://almerhby.github.io/' + absUrl.replace(/^\.\//, '');
      } else {
        absUrl = new URL(absUrl, window.location.href).href;
      }
    }
    frame.src = 'https://docs.google.com/viewer?url=' + encodeURIComponent(absUrl) + '&embedded=true';
  }

  function reloadGoogleViewer() {
    loadGoogleViewer();
  }

  function loadNativeViewer() {
    const frame = document.getElementById('pdfFrame');
    const isNoDownload = Boolean(pdfState.item && pdfState.item.no_download);
    const params = isNoDownload ? '#toolbar=0&navpanes=1&view=FitH' : '#toolbar=1&navpanes=1&view=FitH';
    frame.src = encodeURI(pdfState.url) + params;
  }

  function loadBuiltinPdf() {
    const spinner = document.getElementById('pdfLoadingSpinner');
    const errorBox = document.getElementById('pdfErrorBox');
    const host = document.getElementById('pdfPagesHost');
    if (spinner) spinner.style.display = 'flex';
    if (errorBox) errorBox.style.display = 'none';
    if (host) host.innerHTML = '';

    const cMapUrl = 'assets/js/vendor/cmaps/';
    const standardFontDataUrl = 'assets/js/vendor/standard_fonts/';

    const tryLoad = (useCdnFallback) => {
      return loadPdfJsScript().then((pdfjs) => {
        return pdfjs.getDocument({
          url: encodeURI(pdfState.url),
          cMapUrl: useCdnFallback ? 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/cmaps/' : cMapUrl,
          cMapPacked: true,
          standardFontDataUrl: useCdnFallback ? 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/standard_fonts/' : standardFontDataUrl,
          enableXfa: true
        }).promise;
      });
    };

    return tryLoad(false)
      .catch((err) => {
        console.warn('Retrying PDF with CDN CMaps...', err);
        return tryLoad(true);
      })
      .then((doc) => {
        pdfState.doc = doc;
        pdfState.currentLoadedUrl = pdfState.url;
        pdfState.totalPages = doc.numPages;
        pdfState.currentPage = 1;
        pdfState.flipPage = 1;
        if (spinner) spinner.style.display = 'none';
        const totalPagesEl = document.getElementById('pdfTotalPages');
        if (totalPagesEl) totalPagesEl.textContent = String(doc.numPages);
        const pageInput = document.getElementById('pdfPageInput');
        if (pageInput) {
          pageInput.max = String(doc.numPages);
          pageInput.value = '1';
        }
        const flipTotal = document.getElementById('flipbookTotalPages');
        if (flipTotal) flipTotal.textContent = String(doc.numPages);
        const flipInput = document.getElementById('flipbookPageInput');
        if (flipInput) {
          flipInput.max = String(doc.numPages);
          flipInput.value = '1';
        }
        if (pdfState.mode === 'flipbook') {
          renderFlipbookSpread();
        } else {
          renderCurrentPage();
        }
        return doc;
      })
      .catch((err) => {
        if (spinner) spinner.style.display = 'none';
        if (errorBox) {
          errorBox.style.display = 'block';
          errorBox.innerHTML =
            '<p>' + esc(t('loadError')) + '</p>' +
            '<div class="pdf-error-actions">' +
            '<button class="btn btn-primary" type="button" data-action="pdf-mode" data-mode="google">' + esc(t('modeGoogle')) + '</button>' +
            '<button class="btn btn-ghost" type="button" data-action="pdf-mode" data-mode="native">' + esc(t('modeNative')) + '</button>' +
            '<a class="btn btn-ghost" href="' + esc(pdfState.url) + '" download>' + I.download + esc(t('downloadPdf')) + '</a>' +
            '</div>';
        }
        console.warn('PDF.js loading note:', err);
        throw err;
      });
  }

  function renderCurrentPage() {
    if (!pdfState.doc) return;
    if (pdfState.scrollMode === 'continuous') {
      renderContinuousPages();
      return;
    }
    renderSinglePage(pdfState.currentPage);
  }

  function renderSinglePage(pageNum) {
    if (!pdfState.doc) return;
    pageNum = Math.max(1, Math.min(pageNum, pdfState.totalPages));
    pdfState.currentPage = pageNum;

    // Update UI controls
    const pageInput = document.getElementById('pdfPageInput');
    if (pageInput) pageInput.value = String(pageNum);
    const prevBtn = document.getElementById('pdfPrevBtn');
    if (prevBtn) prevBtn.disabled = pageNum <= 1;
    const nextBtn = document.getElementById('pdfNextBtn');
    if (nextBtn) nextBtn.disabled = pageNum >= pdfState.totalPages;

    if (pdfState.renderTask) {
      try { pdfState.renderTask.cancel(); } catch (e) { /* ignore */ }
      pdfState.renderTask = null;
    }

    const currentDoc = pdfState.doc;
    currentDoc.getPage(pageNum).then(async (page) => {
      if (pdfState.doc !== currentDoc) return;
      const container = document.getElementById('pdfCanvasContainer');
      const host = document.getElementById('pdfPagesHost');
      const containerWidth = Math.max(280, container.clientWidth - 28);
      const unscaledViewport = page.getViewport({ scale: 1 });

      let cssScale;
      if (pdfState.scaleMode === 'fit-width') {
        cssScale = containerWidth / unscaledViewport.width;
        pdfState.currentScale = cssScale;
        const zp = document.getElementById('zoomPercent');
        if (zp) zp.textContent = esc(t('zoomFitWidth'));
      } else {
        cssScale = pdfState.currentScale;
        const zp = document.getElementById('zoomPercent');
        if (zp) zp.textContent = Math.round(cssScale * 100) + '%';
      }

      // High-resolution rasterization multiplier (minimum scale 2.2) eliminates
      // subpixel glyph rounding gaps in Arabic ligatures and kashidas
      const dpr = window.devicePixelRatio || 1;
      const renderScale = Math.max(2.2, cssScale * Math.max(2.5, dpr * 2.0));
      const viewport = page.getViewport({ scale: renderScale });

      let canvas = host.querySelector('#pdfSingleCanvas');
      if (!canvas) {
        host.innerHTML = '';
        canvas = document.createElement('canvas');
        canvas.id = 'pdfSingleCanvas';
        canvas.className = 'pdf-page-canvas';
        host.appendChild(canvas);
      }

      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = Math.floor(unscaledViewport.width * cssScale) + 'px';
      canvas.style.height = Math.floor(unscaledViewport.height * cssScale) + 'px';

      canvas.dir = 'ltr';
      canvas.style.direction = 'ltr';

      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.direction = 'ltr';

      // Ensure page fonts are parsed and ready before painting
      try {
        await page.getOperatorList();
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
      } catch (e) {}

      if (pdfState.doc !== currentDoc || pdfState.currentPage !== pageNum) return;

      if (pdfState.renderTask) {
        try { pdfState.renderTask.cancel(); } catch (e) {}
      }

      const task = page.render({ canvasContext: ctx, viewport });
      pdfState.renderTask = task;
      task.promise.then(() => {
        if (pdfState.renderTask === task) pdfState.renderTask = null;
        container.scrollTop = 0;
      }).catch((err) => {
        if (err && err.name === 'RenderingCancelledException') return;
        console.warn('Render note:', err);
      });
    });
  }

  function renderContinuousPages() {
    if (!pdfState.doc) return;
    const host = document.getElementById('pdfPagesHost');
    if (!host) return;
    host.innerHTML = '';

    if (pdfState._pageObserver) {
      try { pdfState._pageObserver.disconnect(); } catch (e) {}
      pdfState._pageObserver = null;
    }

    const container = document.getElementById('pdfCanvasContainer');
    const containerWidth = Math.max(280, (container ? container.clientWidth : window.innerWidth) - 28);
    const total = pdfState.totalPages;
    const currentDoc = pdfState.doc;

    // Get page 1 aspect ratio to pre-size all page wrappers cleanly
    currentDoc.getPage(1).then((firstPage) => {
      if (pdfState.doc !== currentDoc) return;
      const unscaled1 = firstPage.getViewport({ scale: 1 });
      const cssScale1 = pdfState.scaleMode === 'fit-width' ? (containerWidth / unscaled1.width) : pdfState.currentScale;
      const estWidth = Math.floor(unscaled1.width * cssScale1);
      const estHeight = Math.floor(unscaled1.height * cssScale1);

      // Create placeholders for ALL pages (1 to total)
      for (let i = 1; i <= total; i++) {
        const wrapper = document.createElement('div');
        wrapper.className = 'pdf-continuous-page';
        wrapper.dataset.page = String(i);
        wrapper.style.minHeight = estHeight + 'px';
        wrapper.style.width = '100%';
        wrapper.style.display = 'flex';
        wrapper.style.flexDirection = 'column';
        wrapper.style.alignItems = 'center';
        wrapper.style.marginBottom = '22px';

        const canvas = document.createElement('canvas');
        canvas.className = 'pdf-page-canvas';
        canvas.style.width = estWidth + 'px';
        canvas.style.height = estHeight + 'px';
        canvas.dir = 'ltr';
        canvas.style.direction = 'ltr';
        wrapper.appendChild(canvas);

        const badge = document.createElement('div');
        badge.className = 'pdf-page-num-indicator';
        badge.innerHTML = '<span class="t-ar">صفحة ' + i + ' من ' + total + '</span><span class="t-en">Page ' + i + ' of ' + total + '</span>';
        wrapper.appendChild(badge);

        host.appendChild(wrapper);
      }

      async function renderContinuousItem(pageNum, wrapper, canvas) {
        if (canvas._rendered || canvas._rendering) return;
        if (pdfState.doc !== currentDoc) return;
        canvas._rendering = true;

        try {
          const page = await currentDoc.getPage(pageNum);
          if (pdfState.doc !== currentDoc) return;

          const unscaled = page.getViewport({ scale: 1 });
          const curC = document.getElementById('pdfCanvasContainer');
          const curWidth = Math.max(280, (curC ? curC.clientWidth : window.innerWidth) - 28);
          const curCssScale = pdfState.scaleMode === 'fit-width' ? (curWidth / unscaled.width) : pdfState.currentScale;
          const dpr = window.devicePixelRatio || 1;
          const renderScale = Math.max(2.2, curCssScale * Math.max(2.5, dpr * 2.0));
          const vp = page.getViewport({ scale: renderScale });

          canvas.width = Math.floor(vp.width);
          canvas.height = Math.floor(vp.height);
          canvas.style.width = Math.floor(unscaled.width * curCssScale) + 'px';
          canvas.style.height = Math.floor(unscaled.height * curCssScale) + 'px';
          wrapper.style.minHeight = Math.floor(unscaled.height * curCssScale) + 'px';

          canvas.dir = 'ltr';
          canvas.style.direction = 'ltr';

          const ctx = canvas.getContext('2d', { alpha: false });
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.direction = 'ltr';

          try {
            await page.getOperatorList();
            if (document.fonts && document.fonts.ready) {
              await document.fonts.ready;
            }
          } catch (e) {}

          if (pdfState.doc !== currentDoc) return;

          const task = page.render({ canvasContext: ctx, viewport: vp });
          canvas._renderTask = task;
          await task.promise;
          canvas._rendered = true;
        } catch (err) {
          if (err && err.name === 'RenderingCancelledException') return;
          console.warn('Continuous render note:', err);
        } finally {
          canvas._rendering = false;
          canvas._renderTask = null;
        }
      }

      // Pre-render current page and next 3 pages immediately
      const startP = Math.max(1, pdfState.currentPage || 1);
      const preMax = Math.min(total, startP + 3);
      for (let p = startP; p <= preMax; p++) {
        const wrap = host.querySelector('.pdf-continuous-page[data-page="' + p + '"]');
        if (wrap) {
          const c = wrap.querySelector('canvas');
          if (c) renderContinuousItem(p, wrap, c);
        }
      }

      // IntersectionObserver for lazy-loading all remaining pages
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const pNum = parseInt(entry.target.dataset.page, 10);
              const c = entry.target.querySelector('canvas');
              if (c && !c._rendered && !c._rendering) {
                renderContinuousItem(pNum, entry.target, c);
              }
              // Keep page input updated as user scrolls
              if (entry.boundingClientRect.top >= -200 && entry.boundingClientRect.top < window.innerHeight * 0.5) {
                pdfState.currentPage = pNum;
                const pageInput = document.getElementById('pdfPageInput');
                if (pageInput) pageInput.value = String(pNum);
                const prevBtn = document.getElementById('pdfPrevBtn');
                if (prevBtn) prevBtn.disabled = pNum <= 1;
                const nextBtn = document.getElementById('pdfNextBtn');
                if (nextBtn) nextBtn.disabled = pNum >= pdfState.totalPages;
              }
            }
          });
        }, {
          root: container,
          rootMargin: '1200px 0px 1200px 0px',
          threshold: [0, 0.25]
        });

        pdfState._pageObserver = observer;
        host.querySelectorAll('.pdf-continuous-page').forEach((el) => observer.observe(el));
      }
    }).catch((err) => {
      console.warn('Continuous init note:', err);
    });
  }

  function changePdfPage(delta) {
    if (!pdfState.doc) return;
    setPdfPage(pdfState.currentPage + delta);
  }

  function setPdfPage(num) {
    if (!pdfState.doc || isNaN(num)) return;
    num = Math.max(1, Math.min(num, pdfState.totalPages));
    pdfState.currentPage = num;
    if (pdfState.scrollMode === 'continuous') {
      const targetEl = document.querySelector('.pdf-continuous-page[data-page="' + num + '"]');
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const c = targetEl.querySelector('canvas');
        if (c && !c._rendered && !c._rendering) {
          const wrap = targetEl;
          // Trigger render via observer or immediately
        }
      }
      const pageInput = document.getElementById('pdfPageInput');
      if (pageInput) pageInput.value = String(num);
      const prevBtn = document.getElementById('pdfPrevBtn');
      if (prevBtn) prevBtn.disabled = num <= 1;
      const nextBtn = document.getElementById('pdfNextBtn');
      if (nextBtn) nextBtn.disabled = num >= pdfState.totalPages;
      return;
    }
    renderSinglePage(num);
  }

  function zoomPdf(action) {
    if (action === 'fit-width') {
      pdfState.scaleMode = 'fit-width';
    } else if (typeof action === 'number') {
      pdfState.scaleMode = 'manual';
      pdfState.currentScale = Math.max(0.4, Math.min(3.5, (pdfState.currentScale || 1) + action));
    }
    renderCurrentPage();
  }

  function toggleScrollMode() {
    pdfState.scrollMode = pdfState.scrollMode === 'flip' ? 'continuous' : 'flip';
    const isFlip = pdfState.scrollMode === 'flip';
    document.getElementById('scrollModeLabel').textContent = esc(t(isFlip ? 'modeFlip' : 'modeContinuous'));
    document.getElementById('scrollModeIcon').textContent = isFlip ? '📖' : '📜';
    const bottomBar = document.getElementById('pdfBottomBar');
    if (bottomBar) bottomBar.style.display = isFlip ? 'flex' : 'none';
    renderCurrentPage();
  }

  function cycleReaderTheme() {
    const container = document.getElementById('pdfCanvasContainer');
    if (pdfState.theme === 'default') {
      pdfState.theme = 'night';
      container.classList.remove('theme-sepia');
      container.classList.add('theme-night');
      document.getElementById('readerThemeIcon').textContent = '🌙';
      document.getElementById('readerThemeLabel').textContent = esc(t('themeNight'));
    } else if (pdfState.theme === 'night') {
      pdfState.theme = 'sepia';
      container.classList.remove('theme-night');
      container.classList.add('theme-sepia');
      document.getElementById('readerThemeIcon').textContent = '📜';
      document.getElementById('readerThemeLabel').textContent = esc(t('themeSepia'));
    } else {
      pdfState.theme = 'default';
      container.classList.remove('theme-night', 'theme-sepia');
      document.getElementById('readerThemeIcon').textContent = '☀️';
      document.getElementById('readerThemeLabel').textContent = esc(t('themeDefault'));
    }
  }

  function renderChaptersView() {
    const content = document.getElementById('pdfChaptersContent');
    if (!pdfState.item) {
      content.innerHTML = '<p class="muted center" style="padding:40px">' + esc(t('noResultsText')) + '</p>';
      return;
    }
    const book = pdfState.item;
    const chapters = Array.isArray(book.chapters) ? book.chapters : [];
    content.innerHTML =
      '<div class="pdf-book-brief">' +
      '<div class="brief-head">' +
      '<h3>' + esc(titleOf(book)) + '</h3>' +
      (subOf(book) ? '<p class="brief-sub">' + esc(subOf(book)) + '</p>' : '') +
      '</div>' +
      '<div class="brief-summary"><h4>' + esc(t('summary')) + '</h4><p>' + esc(summaryOf(book)) + '</p></div>' +
      '<div class="brief-chapters"><h4>' + esc(t('contents')) + ' (' + chapters.length + ')</h4>' +
      chapters.map((ch, idx) =>
        '<details class="pdf-ch-item"' + (idx === 0 ? ' open' : '') + '>' +
        '<summary><span class="ch-num">' + (idx + 1) + '</span><span class="ch-title">' + esc(ch.title_ar || ch.title_en || (t('part') + ' ' + (idx + 1))) + '</span></summary>' +
        '<div class="ch-text">' + esc(ch.text_ar || ch.text_en || '').replace(/\n/g, '<br>') + '</div>' +
        '</details>'
      ).join('') +
      '</div></div>';
  }

  /* ------------------------------------------------------------
     FlipHTML5-Grade Interactive 3D Page-Curl Book Engine
     ------------------------------------------------------------ */
  function isFlipBookRtl() {
    return Boolean(ar() || /[\u0600-\u06FF]/.test(pdfState.title || ''));
  }

  function getFlipSpreadLayout(pageNum, total, isSingle, isRtl) {
    const tPages = Math.max(1, total || 1);
    const p = Math.max(1, Math.min(tPages, pageNum || 1));

    if (isSingle) {
      return {
        cur: p,
        leftPage: null,
        rightPage: p,
        isCoverFront: p === 1,
        isCoverBack: false,
        shiftClass: '',
        canPrev: p > 1,
        canNext: p < tPages,
        prevTarget: Math.max(1, p - 1),
        nextTarget: Math.min(tPages, p + 1)
      };
    }

    if (p === 1) {
      return {
        cur: 1,
        leftPage: isRtl ? 1 : null,
        rightPage: isRtl ? null : 1,
        isCoverFront: true,
        isCoverBack: false,
        shiftClass: isRtl ? 'cover-on-left' : 'cover-on-right',
        canPrev: false,
        canNext: tPages > 1,
        prevTarget: 1,
        nextTarget: tPages > 1 ? 2 : 1
      };
    }

    if (p === tPages && tPages % 2 === 0) {
      return {
        cur: tPages,
        leftPage: isRtl ? null : tPages,
        rightPage: isRtl ? tPages : null,
        isCoverFront: false,
        isCoverBack: true,
        shiftClass: isRtl ? 'cover-on-right' : 'cover-on-left',
        canPrev: true,
        canNext: false,
        prevTarget: Math.max(1, tPages - 2),
        nextTarget: tPages
      };
    }

    const cur = (p % 2 === 0) ? p : (p - 1);
    const p1 = cur;
    const p2 = (cur + 1 <= tPages) ? (cur + 1) : null;
    const prevTarget = cur <= 2 ? 1 : cur - 2;
    const canNext = cur + 1 < tPages;
    const nextTarget = Math.min(tPages, cur + 2);

    return {
      cur,
      leftPage: isRtl ? p2 : p1,
      rightPage: isRtl ? p1 : p2,
      isCoverFront: false,
      isCoverBack: false,
      shiftClass: '',
      canPrev: cur > 1,
      canNext,
      prevTarget,
      nextTarget
    };
  }

  function getFlipTurnSpec(direction, layout, total, isSingle, isRtl) {
    const isNext = direction > 0;
    const targetPage = isNext ? layout.nextTarget : layout.prevTarget;
    if (targetPage === layout.cur) return null;

    const nextLayout = getFlipSpreadLayout(targetPage, total, isSingle, isRtl);

    if (isSingle) {
      const side = isRtl ? (isNext ? 'left' : 'right') : (isNext ? 'right' : 'left');
      return {
        direction,
        targetPage,
        isSingle: true,
        reverseSingle: !isNext,
        side: isRtl ? 'left' : 'right',
        visualSide: side,
        frontPage: isNext ? layout.cur : nextLayout.cur,
        underPage: isNext ? nextLayout.cur : layout.cur,
        backPage: null,
        nextLayout
      };
    }

    const side = isRtl ? (isNext ? 'left' : 'right') : (isNext ? 'right' : 'left');
    if (side === 'left') {
      return {
        direction,
        targetPage,
        isSingle: false,
        reverseSingle: false,
        side: 'left',
        visualSide: 'left',
        frontPage: layout.leftPage,
        underPage: nextLayout.leftPage,
        backPage: nextLayout.rightPage,
        nextLayout
      };
    }

    return {
      direction,
      targetPage,
      isSingle: false,
      reverseSingle: false,
      side: 'right',
      visualSide: 'right',
      frontPage: layout.rightPage,
      underPage: nextLayout.rightPage,
      backPage: nextLayout.leftPage,
      nextLayout
    };
  }

  function computeFlipPageBox(stage, isSingle) {
    const isMobile = stage.clientWidth < 740;
    const hReserve = isSingle ? 36 : 128;
    const vReserve = isMobile ? 96 : 120;
    const stageW = Math.max(260, stage.clientWidth - hReserve);
    const stageH = Math.max(320, stage.clientHeight - vReserve);
    const zoom = Math.max(0.75, Math.min(2.5, pdfState.flipZoom || 1));
    const isFitWidth = Boolean(pdfState.flipFitWidth);

    const availableW = stageW - (isSingle ? 12 : 20);
    let basePageW, basePageH;

    if (isFitWidth) {
      basePageW = isSingle ? Math.min(availableW, 980) : Math.min(Math.floor(availableW / 2), 820);
      basePageH = Math.round(basePageW * 1.42);
    } else {
      const targetW = isSingle ? Math.min(availableW, 820) : Math.floor(availableW / 2);
      const targetH = Math.max(340, stageH);
      const maxWFromH = Math.floor(targetH / 1.38);
      basePageW = Math.min(targetW, maxWFromH);
      basePageH = Math.round(basePageW * 1.414);
      if (basePageH > targetH) {
        basePageH = targetH;
        basePageW = Math.round(basePageH / 1.414);
      }
    }

    return {
      pageW: Math.max(160, Math.round(basePageW * zoom)),
      pageH: Math.max(220, Math.round(basePageH * zoom)),
      isMobile,
      zoom
    };
  }

  function getOrRenderFlipPage(pageNum, pageW, pageH) {
    if (!pdfState.doc || !pageNum || pageNum < 1 || pageNum > pdfState.totalPages) {
      return Promise.resolve(null);
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetPxW = Math.max(320, Math.round(pageW * Math.max(1.8, dpr * 1.5)));
    const cacheKey = pdfState.url + '|' + pageNum + '|' + Math.round(targetPxW / 40);

    if (pdfState.flipPageCache && pdfState.flipPageCache.has(cacheKey)) {
      const cached = pdfState.flipPageCache.get(cacheKey);
      // Refresh LRU position
      pdfState.flipPageCache.delete(cacheKey);
      pdfState.flipPageCache.set(cacheKey, cached);
      return Promise.resolve(cached);
    }

    if (!pdfState._flipPending) pdfState._flipPending = new Map();
    if (pdfState._flipPending.has(cacheKey)) {
      return pdfState._flipPending.get(cacheKey);
    }

    const currentDoc = pdfState.doc;
    const promise = currentDoc.getPage(pageNum).then(async (page) => {
      if (pdfState.doc !== currentDoc) return null;
      const unscaled = page.getViewport({ scale: 1 });
      const scale = Math.max(1.6, targetPxW / unscaled.width);
      const vp = page.getViewport({ scale });

      const off = document.createElement('canvas');
      off.width = Math.floor(vp.width);
      off.height = Math.floor(vp.height);
      const ctx = off.getContext('2d', { alpha: false });
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, off.width, off.height);

      try {
        await page.getOperatorList();
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
      } catch (e) {}

      if (pdfState.doc !== currentDoc) return null;
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      if (pdfState.flipPageCache) {
        pdfState.flipPageCache.set(cacheKey, off);
        if (pdfState.flipPageCache.size > 18) {
          const oldestKey = pdfState.flipPageCache.keys().next().value;
          pdfState.flipPageCache.delete(oldestKey);
        }
      }
      return off;
    }).catch((err) => {
      if (err && err.name !== 'RenderingCancelledException') {
        console.warn('Flip page raster note:', err);
      }
      return null;
    }).finally(() => {
      if (pdfState._flipPending) pdfState._flipPending.delete(cacheKey);
    });

    pdfState._flipPending.set(cacheKey, promise);
    return promise;
  }

  function paintCachedToSlot(pageNum, canvas, pageW, pageH) {
    if (!canvas) return Promise.resolve();
    canvas._targetPage = pageNum;
    if (!pageNum) {
      canvas.width = 2;
      canvas.height = 2;
      canvas.style.width = pageW + 'px';
      canvas.style.height = pageH + 'px';
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, 2, 2);
      return Promise.resolve();
    }

    canvas.style.width = pageW + 'px';
    canvas.style.height = pageH + 'px';

    return getOrRenderFlipPage(pageNum, pageW, pageH).then((off) => {
      if (!off || canvas._targetPage !== pageNum) return;
      canvas.width = off.width;
      canvas.height = off.height;
      canvas.style.width = pageW + 'px';
      canvas.style.height = pageH + 'px';
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(off, 0, 0);
    });
  }

  function prefetchFlipNeighbors(cur, total, pageW, pageH) {
    const candidates = [cur + 1, cur + 2, cur + 3, cur + 4, cur - 1, cur - 2];
    candidates.forEach((p, idx) => {
      if (p >= 1 && p <= total) {
        setTimeout(() => {
          if (pdfState.doc && pdfState.mode === 'flipbook') {
            getOrRenderFlipPage(p, pageW, pageH);
          }
        }, 50 + idx * 45);
      }
    });
  }

  function updateFlipStackEdges(cur, total, isSingle, isRtl) {
    const stackL = document.getElementById('flipStackLeft');
    const stackR = document.getElementById('flipStackRight');
    if (!stackL || !stackR) return;
    if (isSingle || total <= 2) {
      stackL.style.setProperty('--stack-w', '0px');
      stackR.style.setProperty('--stack-w', '0px');
      return;
    }
    const progress = Math.max(0, Math.min(1, (cur - 1) / Math.max(1, total - 1)));
    const minW = 2;
    const maxW = Math.min(14, Math.max(5, Math.round(total / 18)));
    const readSideW = Math.round(minW + progress * (maxW - minW));
    const unreadSideW = Math.round(minW + (1 - progress) * (maxW - minW));

    if (isRtl) {
      stackR.style.setProperty('--stack-w', readSideW + 'px');
      stackL.style.setProperty('--stack-w', unreadSideW + 'px');
    } else {
      stackL.style.setProperty('--stack-w', readSideW + 'px');
      stackR.style.setProperty('--stack-w', unreadSideW + 'px');
    }
  }

  function buildFlipThumbsIfNeeded() {
    const grid = document.getElementById('flipThumbsGrid');
    const drawer = document.getElementById('flipThumbsDrawer');
    if (!grid || !drawer || !pdfState.doc) return;
    const total = pdfState.totalPages || 1;
    if (grid.dataset.builtUrl === pdfState.url && grid.children.length === total) {
      return;
    }
    grid.dataset.builtUrl = pdfState.url;
    grid.innerHTML = '';

    if (pdfState.flipThumbObserver) {
      try { pdfState.flipThumbObserver.disconnect(); } catch (e) {}
    }

    const frag = document.createDocumentFragment();
    for (let i = 1; i <= total; i++) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'flip-thumb-card';
      card.dataset.page = String(i);
      card.setAttribute('aria-label', (ar() ? 'صفحة ' : 'Page ') + i);

      const cvs = document.createElement('canvas');
      cvs.className = 'flip-thumb-canvas';
      cvs.width = 140;
      cvs.height = 198;

      const lbl = document.createElement('span');
      lbl.className = 'flip-thumb-num';
      lbl.textContent = String(i);

      card.appendChild(cvs);
      card.appendChild(lbl);
      card.addEventListener('click', () => {
        jumpFlipPage(i);
      });
      frag.appendChild(card);
    }
    grid.appendChild(frag);

    pdfState.flipThumbObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const card = entry.target;
        pdfState.flipThumbObserver.unobserve(card);
        if (card.dataset.rendered === '1') return;
        card.dataset.rendered = '1';
        const pNum = parseInt(card.dataset.page, 10);
        const cvs = card.querySelector('canvas');
        if (!cvs || !pdfState.doc) return;
        pdfState.doc.getPage(pNum).then((page) => {
          const vp = page.getViewport({ scale: 0.32 });
          cvs.width = Math.floor(vp.width);
          cvs.height = Math.floor(vp.height);
          const ctx = cvs.getContext('2d', { alpha: false });
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cvs.width, cvs.height);
          page.render({ canvasContext: ctx, viewport: vp });
        }).catch(() => {});
      });
    }, { root: grid, rootMargin: '220px 0px' });

    grid.querySelectorAll('.flip-thumb-card').forEach((card) => {
      pdfState.flipThumbObserver.observe(card);
    });
  }

  function highlightActiveFlipThumbs(layout) {
    const grid = document.getElementById('flipThumbsGrid');
    if (!grid) return;
    grid.querySelectorAll('.flip-thumb-card').forEach((card) => {
      const p = parseInt(card.dataset.page, 10);
      const isAct = (p === layout.leftPage || p === layout.rightPage || p === layout.cur);
      card.classList.toggle('active', isAct);
    });
  }

  function updateFlipStatusText(layout, total, isSingle) {
    const statusEl = document.getElementById('flipbookStatus');
    if (!statusEl) return;
    if (isSingle || layout.isCoverFront || layout.isCoverBack || !layout.leftPage || !layout.rightPage) {
      statusEl.textContent = (ar() ? 'صفحة ' : 'Page ') + layout.cur + ' ' + (ar() ? 'من ' : 'of ') + total;
    } else {
      const pLow = Math.min(layout.leftPage, layout.rightPage);
      const pHigh = Math.max(layout.leftPage, layout.rightPage);
      statusEl.textContent = (ar() ? 'صفحتان ' : 'Pages ') + pLow + ' – ' + pHigh + ' ' + (ar() ? 'من ' : 'of ') + total;
    }
  }

  function renderFlipbookSpread() {
    if (!pdfState.doc) return;
    const stage = document.getElementById('flipbookStage');
    if (!stage) return;
    const bookEl = document.getElementById('flipbookBook');
    const surfaceEl = document.getElementById('flipPagesSurface');
    const total = pdfState.totalPages || 1;
    const isRtl = isFlipBookRtl();

    const isExplicitSingle = pdfState.flipSpreadMode === 'single';
    const isExplicitDouble = pdfState.flipSpreadMode === 'double';
    const probeW = Math.max(280, stage.clientWidth - 28);
    const isMobile = probeW < 740;
    const isSingle = isMobile || isExplicitSingle || (!isExplicitDouble && isMobile);

    const spreadBtn = document.getElementById('flipSpreadBtn');
    if (spreadBtn) spreadBtn.style.display = isMobile ? 'none' : 'inline-flex';

    const layout = getFlipSpreadLayout(pdfState.flipPage || 1, total, isSingle, isRtl);
    pdfState.flipPage = layout.cur;

    const box = computeFlipPageBox(stage, isSingle);
    pdfState.flipLayout = {
      pageW: box.pageW,
      pageH: box.pageH,
      isSingle,
      isRtl,
      cur: layout.cur,
      layout
    };

    stage.classList.toggle('is-fit-width', Boolean(pdfState.flipFitWidth));
    stage.classList.toggle('is-zoomed', box.zoom > 1.02);
    stage.classList.remove('bg-wood', 'bg-slate', 'bg-light');
    stage.classList.add('bg-' + (pdfState.flipBgTheme || 'wood'));

    if (bookEl) {
      bookEl.classList.toggle('is-single-page', isSingle);
      bookEl.classList.toggle('is-cover-front', layout.isCoverFront);
      bookEl.classList.toggle('is-cover-back', layout.isCoverBack);
      bookEl.classList.remove('cover-on-left', 'cover-on-right');
      if (layout.shiftClass) bookEl.classList.add(layout.shiftClass);
    }

    const slotL = document.getElementById('flipSlotLeft');
    const slotR = document.getElementById('flipSlotRight');
    if (slotL) {
      slotL.style.width = box.pageW + 'px';
      slotL.style.height = box.pageH + 'px';
      slotL.style.visibility = '';
      slotL.classList.toggle('slot-empty', !layout.leftPage);
      slotL.classList.toggle('slot-active', Boolean(layout.leftPage));
    }
    if (slotR) {
      slotR.style.width = box.pageW + 'px';
      slotR.style.height = box.pageH + 'px';
      slotR.style.visibility = '';
      slotR.classList.toggle('slot-empty', !layout.rightPage);
      slotR.classList.toggle('slot-active', Boolean(layout.rightPage));
    }

    const curlCanvas = document.getElementById('flipCurlCanvas');
    if (curlCanvas && surfaceEl) {
      const bookW = isSingle ? box.pageW : box.pageW * 2;
      const pad = 36;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      curlCanvas.style.width = (bookW + pad * 2) + 'px';
      curlCanvas.style.height = (box.pageH + pad * 2) + 'px';
      curlCanvas.width = Math.round((bookW + pad * 2) * dpr);
      curlCanvas.height = Math.round((box.pageH + pad * 2) * dpr);
    }

    updateFlipStackEdges(layout.cur, total, isSingle, isRtl);

    // Update toolbar & scrubber state
    const flipInput = document.getElementById('flipbookPageInput');
    if (flipInput) {
      flipInput.value = String(layout.cur);
      flipInput.max = String(total);
    }
    const flipTotal = document.getElementById('flipbookTotalPages');
    if (flipTotal) flipTotal.textContent = String(total);

    const slider = document.getElementById('flipbookSlider');
    if (slider) {
      slider.dir = isRtl ? 'rtl' : 'ltr';
      slider.min = '1';
      slider.max = String(total);
      slider.value = String(layout.cur);
    }

    const canTurnLeft = isRtl ? layout.canNext : layout.canPrev;
    const canTurnRight = isRtl ? layout.canPrev : layout.canNext;
    const arrowL = document.getElementById('flipArrowLeft');
    const arrowR = document.getElementById('flipArrowRight');
    if (arrowL) arrowL.disabled = !canTurnLeft;
    if (arrowR) arrowR.disabled = !canTurnRight;

    const firstBtn = document.getElementById('flipFirstBtn');
    const prevBtn = document.getElementById('flipPrevBtn');
    const nextBtn = document.getElementById('flipNextBtn');
    const lastBtn = document.getElementById('flipLastBtn');
    if (firstBtn) firstBtn.disabled = !layout.canPrev;
    if (prevBtn) prevBtn.disabled = !layout.canPrev;
    if (nextBtn) nextBtn.disabled = !layout.canNext;
    if (lastBtn) lastBtn.disabled = !layout.canNext;

    updateFlipStatusText(layout, total, isSingle);

    const zoomLbl = document.getElementById('flipZoomLabel');
    if (zoomLbl) zoomLbl.textContent = Math.round(box.zoom * 100) + '%';

    const widthBtn = document.getElementById('flipWidthBtn');
    const widthLbl = document.getElementById('flipWidthLabel');
    if (widthBtn) widthBtn.classList.toggle('active', Boolean(pdfState.flipFitWidth));
    if (widthLbl) widthLbl.textContent = pdfState.flipFitWidth ? (ar() ? 'ملاءمة الشاشة' : 'Fit Screen') : (ar() ? 'تكبير العرض' : 'Fit Width');

    const spreadIcon = document.getElementById('flipSpreadIcon');
    const spreadLbl = document.getElementById('flipSpreadLabel');
    if (spreadIcon) spreadIcon.textContent = isSingle ? '📄' : '📖';
    if (spreadLbl) spreadLbl.textContent = isSingle ? (ar() ? 'صفحة واحدة' : 'Single Page') : (ar() ? 'صفحتان' : 'Two Pages');

    const canvasL = document.getElementById('flipCanvasLeft');
    const canvasR = document.getElementById('flipCanvasRight');
    if (!isSingle && layout.leftPage) {
      paintCachedToSlot(layout.leftPage, canvasL, box.pageW, box.pageH);
    } else if (canvasL) {
      paintCachedToSlot(null, canvasL, box.pageW, box.pageH);
    }

    if (layout.rightPage) {
      paintCachedToSlot(layout.rightPage, canvasR, box.pageW, box.pageH);
    } else if (canvasR) {
      paintCachedToSlot(null, canvasR, box.pageW, box.pageH);
    }

    prefetchFlipNeighbors(layout.cur, total, box.pageW, box.pageH);
    if (pdfState.flipThumbsOpen) {
      buildFlipThumbsIfNeeded();
      highlightActiveFlipThumbs(layout);
    }
    initFlipbookInteractions();
  }

  /* Geometric Half-Plane Clip + Reflected Curl Renderer (60fps) */
  function clipPolyHalfPlane(poly, mx, my, nx, ny, keepNegative) {
    const out = [];
    const len = poly.length;
    if (len === 0) return out;
    for (let i = 0; i < len; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % len];
      const da = ((a[0] - mx) * nx + (a[1] - my) * ny) * (keepNegative ? 1 : -1);
      const db = ((b[0] - mx) * nx + (b[1] - my) * ny) * (keepNegative ? 1 : -1);
      if (da <= 0 && db <= 0) {
        out.push(b);
      } else if (da <= 0 && db > 0) {
        const t = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      } else if (da > 0 && db <= 0) {
        const t = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        out.push(b);
      }
    }
    return out;
  }

  function tracePoly(ctx, poly) {
    if (!poly || poly.length < 3) return;
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (let i = 1; i < poly.length; i++) {
      ctx.lineTo(poly[i][0], poly[i][1]);
    }
    ctx.closePath();
  }

  function constrainCornerToSpine(px, py, cx, cy, spineX, pageW, pageH) {
    const sSameX = spineX, sSameY = cy;
    const dx1 = px - sSameX, dy1 = py - sSameY;
    const dist1 = Math.hypot(dx1, dy1);
    if (dist1 > pageW && dist1 > 0.001) {
      px = sSameX + (dx1 / dist1) * pageW;
      py = sSameY + (dy1 / dist1) * pageW;
    }

    const sOppX = spineX, sOppY = pageH - cy;
    const maxR2 = Math.hypot(pageW, pageH);
    const dx2 = px - sOppX, dy2 = py - sOppY;
    const dist2 = Math.hypot(dx2, dy2);
    if (dist2 > maxR2 && dist2 > 0.001) {
      px = sOppX + (dx2 / dist2) * maxR2;
      py = sOppY + (dy2 / dist2) * maxR2;
    }
    return [px, py];
  }

  function clearFlipCurlCanvas() {
    const c = document.getElementById('flipCurlCanvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
    }
  }

  function drawPageCurl(opts) {
    const c = document.getElementById('flipCurlCanvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const { pageW, pageH, isSingle, side, cornerX, cornerY, dragX, dragY, frontCanvas, underCanvas, backCanvas, drawStationaryFront } = opts;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pad = 36;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);

    const slotX = isSingle ? 0 : (side === 'left' ? 0 : pageW);
    const spineX = isSingle ? (side === 'left' ? pageW : 0) : pageW;
    const clamped = constrainCornerToSpine(dragX, dragY, cornerX, cornerY, spineX, pageW, pageH);
    const px = clamped[0], py = clamped[1];

    const vx = px - cornerX;
    const vy = py - cornerY;
    const dist = Math.hypot(vx, vy);
    if (dist < 1.5) return;

    const nx = vx / dist;
    const ny = vy / dist;
    const mx = (cornerX + px) * 0.5;
    const my = (cornerY + py) * 0.5;

    const rect = [
      [slotX, 0],
      [slotX + pageW, 0],
      [slotX + pageW, pageH],
      [slotX, pageH]
    ];

    const polyFold = clipPolyHalfPlane(rect, mx, my, nx, ny, true);
    const polyKeep = clipPolyHalfPlane(rect, mx, my, nx, ny, false);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.translate(pad, pad);

    // 1. Draw stationary un-folded portion of turning page (if requested)
    if (drawStationaryFront && polyKeep.length >= 3 && frontCanvas) {
      ctx.save();
      tracePoly(ctx, polyKeep);
      ctx.clip();
      ctx.drawImage(frontCanvas, slotX, 0, pageW, pageH);
      ctx.restore();
    }

    // 2. Draw uncovered page underneath polyFold + cast shadow along fold line
    if (polyFold.length >= 3) {
      if (underCanvas) {
        ctx.save();
        tracePoly(ctx, polyFold);
        ctx.clip();
        ctx.drawImage(underCanvas, slotX, 0, pageW, pageH);

        // Soft curved shadow cast onto underlying page along fold crease
        const shadowDepth = Math.min(72, Math.max(24, dist * 0.25));
        const grad = ctx.createLinearGradient(mx, my, mx - nx * shadowDepth, my - ny * shadowDepth);
        grad.addColorStop(0, 'rgba(0,0,0,0.42)');
        grad.addColorStop(0.35, 'rgba(0,0,0,0.16)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(-pad, -pad, (isSingle ? pageW : pageW * 2) + pad * 2, pageH + pad * 2);
        ctx.restore();
      }

      // Reflection transform matrix across fold line
      const a = 1 - 2 * nx * nx;
      const b = -2 * nx * ny;
      const cm = -2 * nx * ny;
      const d = 1 - 2 * ny * ny;
      const dotM = mx * nx + my * ny;
      const e = 2 * dotM * nx;
      const f = 2 * dotM * ny;

      const polyReflected = polyFold.map(([x, y]) => [a * x + cm * y + e, b * x + d * y + f]);

      // 3. Outer drop shadow beneath the lifted curled flap
      ctx.save();
      tracePoly(ctx, polyReflected);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
      ctx.shadowBlur = Math.min(28, 10 + dist * 0.08);
      ctx.shadowOffsetX = nx * 4;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = '#f8f4ea';
      ctx.fill();
      ctx.restore();

      // 4. Draw reflected back face of the turning leaf
      ctx.save();
      ctx.transform(a, b, cm, d, e, f);
      tracePoly(ctx, polyFold);
      ctx.clip();

      if (backCanvas) {
        ctx.save();
        ctx.translate(slotX + pageW, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(backCanvas, 0, 0, pageW, pageH);
        ctx.restore();
      } else {
        const paperGrad = ctx.createLinearGradient(slotX, 0, slotX + pageW, pageH);
        paperGrad.addColorStop(0, '#fbf8f0');
        paperGrad.addColorStop(1, '#f0e7d6');
        ctx.fillStyle = paperGrad;
        ctx.fillRect(slotX, 0, pageW, pageH);
      }

      // 3D cylindrical curl lighting sheen & fold shadow across the back face
      const curlWidth = Math.min(64, Math.max(22, dist * 0.28));
      const sheen = ctx.createLinearGradient(mx, my, mx - nx * curlWidth, my - ny * curlWidth);
      sheen.addColorStop(0, 'rgba(0,0,0,0.20)');
      sheen.addColorStop(0.18, 'rgba(255,255,255,0.34)');
      sheen.addColorStop(0.48, 'rgba(0,0,0,0.03)');
      sheen.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(slotX - 40, -40, pageW + 80, pageH + 80);

      // Subtle paper edge outline on curled edge
      ctx.strokeStyle = 'rgba(130,110,85,0.28)';
      ctx.lineWidth = 1;
      tracePoly(ctx, polyFold);
      ctx.stroke();

      ctx.restore();
    }
  }

  function animateCurlTrajectory(opts) {
    if (pdfState.flipCurl && pdfState.flipCurl.animId) {
      cancelAnimationFrame(pdfState.flipCurl.animId);
    }
    const { startX, startY, endX, endY, duration, onDone, drawStationaryFront, ...rest } = opts;
    const t0 = performance.now();

    return new Promise((resolve) => {
      function step(now) {
        const raw = Math.min(1, (now - t0) / Math.max(80, duration || 520));
        // Smooth cubic ease-in-out
        const ease = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
        const arcLift = Math.sin(raw * Math.PI) * (rest.arcY || 0);
        const curX = startX + (endX - startX) * ease;
        const curY = startY + (endY - startY) * ease + arcLift;

        drawPageCurl({
          ...rest,
          dragX: curX,
          dragY: curY,
          drawStationaryFront
        });

        if (raw < 1) {
          const id = requestAnimationFrame(step);
          if (!pdfState.flipCurl) pdfState.flipCurl = {};
          pdfState.flipCurl.animId = id;
        } else {
          clearFlipCurlCanvas();
          if (onDone) onDone();
          resolve();
        }
      }
      const id = requestAnimationFrame(step);
      if (!pdfState.flipCurl) pdfState.flipCurl = {};
      pdfState.flipCurl.animId = id;
    });
  }

  async function flipbookTurn(direction, originCornerY) {
    if (!pdfState.doc || pdfState.isFlipping) return;
    const fl = pdfState.flipLayout;
    if (!fl || !fl.layout) return;

    const total = pdfState.totalPages || 1;
    const spec = getFlipTurnSpec(direction, fl.layout, total, fl.isSingle, fl.isRtl);
    if (!spec) return;

    pdfState.isFlipping = true;
    playPageFlipSound();

    const { pageW, pageH } = fl;
    const isCoverTransition = fl.layout.isCoverFront || spec.nextLayout.isCoverFront || fl.layout.isCoverBack || spec.nextLayout.isCoverBack;

    // Fetch required canvases before starting animation so there is zero white flash
    const [frontCanvas, underCanvas, backCanvas] = await Promise.all([
      getOrRenderFlipPage(spec.frontPage, pageW, pageH),
      getOrRenderFlipPage(spec.underPage, pageW, pageH),
      getOrRenderFlipPage(spec.backPage, pageW, pageH)
    ]);

    const slotL = document.getElementById('flipSlotLeft');
    const slotR = document.getElementById('flipSlotRight');
    const bookEl = document.getElementById('flipbookBook');

    // Coordinate endpoints for the corner trajectory
    const cy = typeof originCornerY === 'number' ? originCornerY : pageH;
    let cornerX, startX, endX;

    if (spec.isSingle) {
      // Single page RTL has spine on right (pageW), open edge on left (0); LTR vice versa
      const spineRight = fl.isRtl;
      cornerX = spineRight ? 0 : pageW;
      if (spec.reverseSingle) {
        startX = spineRight ? pageW * 0.96 : pageW * 0.04;
        endX = cornerX;
      } else {
        startX = cornerX;
        endX = spineRight ? pageW : 0;
      }
    } else if (spec.side === 'left') {
      cornerX = 0;
      startX = 0;
      endX = pageW * 2;
    } else {
      cornerX = pageW * 2;
      startX = pageW * 2;
      endX = 0;
    }

    // Hide turning slot underneath while curl canvas owns full turning rectangle (clean cover open/close!)
    if (!spec.isSingle && isCoverTransition && bookEl) {
      bookEl.classList.remove('is-cover-front', 'is-cover-back', 'cover-on-left', 'cover-on-right');
      if (spec.nextLayout.shiftClass) bookEl.classList.add(spec.nextLayout.shiftClass);
    }
    if (spec.isSingle && slotR) {
      slotR.style.visibility = 'hidden';
    } else if (spec.side === 'left' && slotL) {
      slotL.style.visibility = 'hidden';
    } else if (spec.side === 'right' && slotR) {
      slotR.style.visibility = 'hidden';
    }

    await animateCurlTrajectory({
      pageW,
      pageH,
      isSingle: spec.isSingle,
      side: spec.side,
      cornerX,
      cornerY: cy,
      startX,
      startY: cy,
      endX,
      endY: cy,
      arcY: cy >= pageH * 0.5 ? -Math.min(54, pageH * 0.08) : Math.min(54, pageH * 0.08),
      duration: 560,
      frontCanvas,
      underCanvas,
      backCanvas,
      drawStationaryFront: true
    });

    pdfState.flipPage = spec.targetPage;
    pdfState.isFlipping = false;
    renderFlipbookSpread();
  }

  function jumpFlipPage(target) {
    if (!pdfState.doc) return;
    const total = pdfState.totalPages || 1;
    const val = Math.max(1, Math.min(total, parseInt(target, 10) || 1));
    const fl = pdfState.flipLayout;
    if (fl && fl.layout && !pdfState.isFlipping) {
      if (val === fl.layout.nextTarget) { flipbookTurn(1); return; }
      if (val === fl.layout.prevTarget) { flipbookTurn(-1); return; }
    }
    pdfState.flipPage = val;
    renderFlipbookSpread();
  }

  function toggleFlipWidth() {
    pdfState.flipFitWidth = !pdfState.flipFitWidth;
    if (pdfState.flipFitWidth) pdfState.flipZoom = 1;
    renderFlipbookSpread();
  }

  function zoomFlipBook(deltaOrReset) {
    if (deltaOrReset === 'reset') {
      pdfState.flipZoom = 1;
    } else {
      pdfState.flipFitWidth = false;
      pdfState.flipZoom = Math.max(0.75, Math.min(2.25, Number(((pdfState.flipZoom || 1) + deltaOrReset).toFixed(2))));
    }
    renderFlipbookSpread();
  }

  function toggleFlipSpread() {
    if (!pdfState.flipSpreadMode || pdfState.flipSpreadMode === 'double') {
      pdfState.flipSpreadMode = 'single';
    } else {
      pdfState.flipSpreadMode = 'double';
    }
    renderFlipbookSpread();
  }

  function toggleFlipThumbs() {
    pdfState.flipThumbsOpen = !pdfState.flipThumbsOpen;
    const drawer = document.getElementById('flipThumbsDrawer');
    const btn = document.getElementById('flipThumbsBtn');
    if (drawer) {
      drawer.classList.toggle('open', pdfState.flipThumbsOpen);
      drawer.setAttribute('aria-hidden', pdfState.flipThumbsOpen ? 'false' : 'true');
    }
    if (btn) btn.classList.toggle('active', pdfState.flipThumbsOpen);
    if (pdfState.flipThumbsOpen) {
      buildFlipThumbsIfNeeded();
      if (pdfState.flipLayout && pdfState.flipLayout.layout) {
        highlightActiveFlipThumbs(pdfState.flipLayout.layout);
      }
    }
    setTimeout(() => {
      if (pdfState.mode === 'flipbook') renderFlipbookSpread();
    }, 300);
  }

  function stopFlipAuto() {
    pdfState.flipAutoPlaying = false;
    if (pdfState.flipAutoTimer) {
      clearInterval(pdfState.flipAutoTimer);
      pdfState.flipAutoTimer = null;
    }
    const btn = document.getElementById('flipAutoBtn');
    const icon = document.getElementById('flipAutoIcon');
    const lbl = document.getElementById('flipAutoLabel');
    if (btn) btn.classList.remove('active');
    if (icon) icon.textContent = '▶';
    if (lbl) lbl.textContent = esc(t('flipAuto'));
  }

  function toggleFlipAuto() {
    if (pdfState.flipAutoPlaying) {
      stopFlipAuto();
      return;
    }
    pdfState.flipAutoPlaying = true;
    const btn = document.getElementById('flipAutoBtn');
    const icon = document.getElementById('flipAutoIcon');
    const lbl = document.getElementById('flipAutoLabel');
    if (btn) btn.classList.add('active');
    if (icon) icon.textContent = '⏸';
    if (lbl) lbl.textContent = esc(t('flipAutoStop'));

    pdfState.flipAutoTimer = setInterval(() => {
      if (!pdfState.doc || pdfState.mode !== 'flipbook') {
        stopFlipAuto();
        return;
      }
      const fl = pdfState.flipLayout;
      if (!fl || !fl.layout || !fl.layout.canNext) {
        stopFlipAuto();
        return;
      }
      flipbookTurn(1);
    }, 4200);
  }

  function cycleFlipBg() {
    const order = ['wood', 'slate', 'light'];
    const curIdx = order.indexOf(pdfState.flipBgTheme || 'wood');
    const next = order[(curIdx + 1) % order.length];
    pdfState.flipBgTheme = next;

    const stage = document.getElementById('flipbookStage');
    if (stage) {
      stage.classList.remove('bg-wood', 'bg-slate', 'bg-light');
      stage.classList.add('bg-' + next);
    }
    const icon = document.getElementById('flipBgIcon');
    const lbl = document.getElementById('flipBgLabel');
    const meta = {
      wood: ['🪵', ar() ? 'خشبي' : 'Wood'],
      slate: ['🌌', ar() ? 'كلاسيكي' : 'Slate'],
      light: ['☀️', ar() ? 'نهاري' : 'Daylight']
    }[next];
    if (icon) icon.textContent = meta[0];
    if (lbl) lbl.textContent = meta[1];
  }

  function initFlipbookInteractions() {
    const surface = document.getElementById('flipPagesSurface');
    const stage = document.getElementById('flipbookStage');
    const slider = document.getElementById('flipbookSlider');

    if (slider && !slider.dataset.bound) {
      slider.dataset.bound = 'true';
      let sliderTimer = null;
      slider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        const total = pdfState.totalPages || 1;
        const fl = pdfState.flipLayout || {};
        const previewLayout = getFlipSpreadLayout(val, total, Boolean(fl.isSingle), Boolean(fl.isRtl));
        updateFlipStatusText(previewLayout, total, Boolean(fl.isSingle));
        clearTimeout(sliderTimer);
        sliderTimer = setTimeout(() => {
          jumpFlipPage(val);
        }, 90);
      });
      slider.addEventListener('change', (e) => {
        clearTimeout(sliderTimer);
        jumpFlipPage(parseInt(e.target.value, 10));
      });
    }

    if (surface && !surface.dataset.curlBound) {
      surface.dataset.curlBound = 'true';
      let dragState = null;
      let panState = null;

      surface.addEventListener('dblclick', (e) => {
        e.preventDefault();
        if (pdfState.isFlipping) return;
        zoomFlipBook((pdfState.flipZoom || 1) > 1.05 ? 'reset' : 0.55);
      });

      surface.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        const fl = pdfState.flipLayout;
        if (!fl || !fl.layout || pdfState.isFlipping) return;

        // If zoomed in, pan stage instead of page curl
        if (fl.zoom > 1.02 && stage) {
          panState = {
            x: e.clientX,
            y: e.clientY,
            sl: stage.scrollLeft,
            st: stage.scrollTop
          };
          stage.classList.add('is-panning');
          try { surface.setPointerCapture(e.pointerId); } catch (err) {}
          return;
        }

        const rect = surface.getBoundingClientRect();
        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;
        const totalW = rect.width;
        const isLeftHalf = fl.isSingle ? true : (lx < totalW * 0.5);

        // Determine turn direction from side clicked/dragged
        let direction = 0;
        if (fl.isSingle) {
          // Single page: left third -> Next (RTL) / Prev (LTR); right third -> Prev (RTL) / Next (LTR)
          if (lx < totalW * 0.42) direction = fl.isRtl ? 1 : -1;
          else if (lx > totalW * 0.58) direction = fl.isRtl ? -1 : 1;
        } else {
          if (isLeftHalf) direction = fl.isRtl ? 1 : -1;
          else direction = fl.isRtl ? -1 : 1;
        }

        const spec = direction ? getFlipTurnSpec(direction, fl.layout, pdfState.totalPages, fl.isSingle, fl.isRtl) : null;
        const cornerY = ly < fl.pageH * 0.5 ? 0 : fl.pageH;

        dragState = {
          pointerId: e.pointerId,
          startX: lx,
          startY: ly,
          curX: lx,
          curY: ly,
          startTime: Date.now(),
          dragging: false,
          direction,
          spec,
          cornerY,
          frontCanvas: null,
          underCanvas: null,
          backCanvas: null
        };

        if (spec && !spec.reverseSingle) {
          Promise.all([
            getOrRenderFlipPage(spec.frontPage, fl.pageW, fl.pageH),
            getOrRenderFlipPage(spec.underPage, fl.pageW, fl.pageH),
            getOrRenderFlipPage(spec.backPage, fl.pageW, fl.pageH)
          ]).then(([fc, uc, bc]) => {
            if (dragState && dragState.spec === spec) {
              dragState.frontCanvas = fc;
              dragState.underCanvas = uc;
              dragState.backCanvas = bc;
            }
          });
        }
      });

      surface.addEventListener('pointermove', (e) => {
        const fl = pdfState.flipLayout;
        if (!fl || !fl.layout) return;

        if (panState && stage) {
          stage.scrollLeft = panState.sl - (e.clientX - panState.x);
          stage.scrollTop = panState.st - (e.clientY - panState.y);
          return;
        }

        const rect = surface.getBoundingClientRect();
        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;

        // Live drag curl
        if (dragState && dragState.spec && !dragState.spec.reverseSingle) {
          const dx = lx - dragState.startX;
          const dy = ly - dragState.startY;
          if (!dragState.dragging && Math.hypot(dx, dy) > 8 && Math.abs(dx) > Math.abs(dy) * 0.6) {
            dragState.dragging = true;
            pdfState.isFlipping = true;
            try { surface.setPointerCapture(e.pointerId); } catch (err) {}
            const slotL = document.getElementById('flipSlotLeft');
            const slotR = document.getElementById('flipSlotRight');
            if (dragState.spec.isSingle && slotR) slotR.style.visibility = 'hidden';
            else if (dragState.spec.side === 'left' && slotL) slotL.style.visibility = 'hidden';
            else if (dragState.spec.side === 'right' && slotR) slotR.style.visibility = 'hidden';
          }

          if (dragState.dragging) {
            dragState.curX = lx;
            dragState.curY = ly;
            const cornerX = dragState.spec.side === 'left' ? 0 : (fl.isSingle ? fl.pageW : fl.pageW * 2);
            drawPageCurl({
              pageW: fl.pageW,
              pageH: fl.pageH,
              isSingle: fl.isSingle,
              side: dragState.spec.side,
              cornerX,
              cornerY: dragState.cornerY,
              dragX: lx,
              dragY: ly,
              frontCanvas: dragState.frontCanvas,
              underCanvas: dragState.underCanvas,
              backCanvas: dragState.backCanvas,
              drawStationaryFront: true
            });
            return;
          }
        }

        // Hover corner peel preview (desktop mouse when idle & unzoomed)
        if (!dragState && e.pointerType === 'mouse' && !pdfState.isFlipping && fl.zoom <= 1.02) {
          const w = rect.width, h = rect.height;
          const cornerZone = Math.min(96, fl.pageW * 0.25);
          const nearTop = ly < cornerZone;
          const nearBottom = ly > h - cornerZone;
          const nearLeft = lx < cornerZone;
          const nearRight = lx > w - cornerZone;

          if ((nearLeft || nearRight) && (nearTop || nearBottom)) {
            const dir = nearLeft ? (fl.isRtl ? 1 : -1) : (fl.isRtl ? -1 : 1);
            const spec = getFlipTurnSpec(dir, fl.layout, pdfState.totalPages, fl.isSingle, fl.isRtl);
            if (spec && !spec.reverseSingle) {
              const cx = nearLeft ? 0 : w;
              const cy = nearTop ? 0 : h;
              const peelDistX = nearLeft ? 28 : -28;
              const peelDistY = nearTop ? 18 : -18;
              Promise.all([
                getOrRenderFlipPage(spec.frontPage, fl.pageW, fl.pageH),
                getOrRenderFlipPage(spec.underPage, fl.pageW, fl.pageH),
                getOrRenderFlipPage(spec.backPage, fl.pageW, fl.pageH)
              ]).then(([fc, uc, bc]) => {
                if (dragState || pdfState.isFlipping) return;
                drawPageCurl({
                  pageW: fl.pageW,
                  pageH: fl.pageH,
                  isSingle: fl.isSingle,
                  side: spec.side,
                  cornerX: cx,
                  cornerY: cy,
                  dragX: cx + peelDistX,
                  dragY: cy + peelDistY,
                  frontCanvas: fc,
                  underCanvas: uc,
                  backCanvas: bc,
                  drawStationaryFront: false
                });
              });
              return;
            }
          }
          clearFlipCurlCanvas();
        }
      });

      function endPointer(e) {
        if (panState && stage) {
          stage.classList.remove('is-panning');
          panState = null;
          return;
        }
        if (!dragState) return;
        const d = dragState;
        dragState = null;

        const fl = pdfState.flipLayout;
        if (!fl) { pdfState.isFlipping = false; return; }

        if (d.dragging && d.spec) {
          const cornerX = d.spec.side === 'left' ? 0 : (fl.isSingle ? fl.pageW : fl.pageW * 2);
          const targetEndX = d.spec.isSingle
            ? (d.spec.side === 'left' ? fl.pageW : 0)
            : (d.spec.side === 'left' ? fl.pageW * 2 : 0);

          const movedFrac = Math.abs(d.curX - cornerX) / fl.pageW;
          const dt = Math.max(1, Date.now() - d.startTime);
          const velocity = Math.abs(d.curX - d.startX) / dt;
          const commit = movedFrac > 0.34 || (movedFrac > 0.14 && velocity > 0.35);

          if (commit) {
            playPageFlipSound();
            animateCurlTrajectory({
              pageW: fl.pageW,
              pageH: fl.pageH,
              isSingle: d.spec.isSingle,
              side: d.spec.side,
              cornerX,
              cornerY: d.cornerY,
              startX: d.curX,
              startY: d.curY,
              endX: targetEndX,
              endY: d.cornerY,
              duration: 300,
              frontCanvas: d.frontCanvas,
              underCanvas: d.underCanvas,
              backCanvas: d.backCanvas,
              drawStationaryFront: true
            }).then(() => {
              pdfState.flipPage = d.spec.targetPage;
              pdfState.isFlipping = false;
              renderFlipbookSpread();
            });
          } else {
            animateCurlTrajectory({
              pageW: fl.pageW,
              pageH: fl.pageH,
              isSingle: d.spec.isSingle,
              side: d.spec.side,
              cornerX,
              cornerY: d.cornerY,
              startX: d.curX,
              startY: d.curY,
              endX: cornerX,
              endY: d.cornerY,
              duration: 240,
              frontCanvas: d.frontCanvas,
              underCanvas: d.underCanvas,
              backCanvas: d.backCanvas,
              drawStationaryFront: true
            }).then(() => {
              pdfState.isFlipping = false;
              renderFlipbookSpread();
            });
          }
          return;
        }

        // Quick tap/click -> trigger animated curl turn from clicked corner
        const dtTap = Date.now() - d.startTime;
        if (dtTap < 400 && d.direction && Math.hypot(d.curX - d.startX, d.curY - d.startY) <= 8) {
          flipbookTurn(d.direction, d.cornerY);
        }
      }

      surface.addEventListener('pointerup', endPointer);
      surface.addEventListener('pointercancel', endPointer);
      surface.addEventListener('mouseleave', () => {
        if (!dragState && !pdfState.isFlipping) clearFlipCurlCanvas();
      });
    }
  }

  function initPdfTouchEvents() {
    const container = document.getElementById('pdfCanvasContainer');
    if (container && !container.dataset.touchBound) {
      container.dataset.touchBound = 'true';

      container.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          pdfState.touchStartX = e.touches[0].clientX;
          pdfState.touchStartY = e.touches[0].clientY;
          pdfState.touchStartTime = Date.now();
        }
      }, { passive: true });

      container.addEventListener('touchend', (e) => {
        if (pdfState.scrollMode !== 'flip') return;
        if (!e.changedTouches || e.changedTouches.length === 0) return;
        const dx = e.changedTouches[0].clientX - pdfState.touchStartX;
        const dy = e.changedTouches[0].clientY - pdfState.touchStartY;
        const dt = Date.now() - pdfState.touchStartTime;
        if (dt < 600 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 2.2) {
          if (dx < 0) {
            changePdfPage(1); // Swipe left -> Next page
          } else {
            changePdfPage(-1); // Swipe right -> Previous page
          }
        }
      }, { passive: true });
    }

    const pageInput = document.getElementById('pdfPageInput');
    if (pageInput && !pageInput.dataset.bound) {
      pageInput.dataset.bound = 'true';
      pageInput.addEventListener('change', (e) => {
        setPdfPage(parseInt(e.target.value, 10));
      });
      pageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          setPdfPage(parseInt(e.target.value, 10));
          pageInput.blur();
        }
      });
    }

    const flipInput = document.getElementById('flipbookPageInput');
    if (flipInput && !flipInput.dataset.bound) {
      flipInput.dataset.bound = 'true';
      flipInput.addEventListener('change', (e) => {
        jumpFlipPage(parseInt(e.target.value, 10));
      });
      flipInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          jumpFlipPage(parseInt(e.target.value, 10));
          flipInput.blur();
        }
      });
    }

    if (!window._pdfEventsBound) {
      window._pdfEventsBound = true;
      // Keyboard navigation when dialog is open
      window.addEventListener('keydown', (e) => {
        const dialog = document.getElementById('pdfDialog');
        if (!dialog || !dialog.open) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          closeAllDialogs();
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (pdfState.mode === 'flipbook') {
            flipbookTurn(isFlipBookRtl() ? -1 : 1);
          } else {
            changePdfPage(ar() ? -1 : 1);
          }
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (pdfState.mode === 'flipbook') {
            flipbookTurn(isFlipBookRtl() ? 1 : -1);
          } else {
            changePdfPage(ar() ? 1 : -1);
          }
        }
      });

      window.addEventListener('resize', () => {
        const dialog = document.getElementById('pdfDialog');
        if (dialog && dialog.open) {
          if (pdfState.mode === 'builtin' && pdfState.scaleMode === 'fit-width') {
            renderCurrentPage();
          } else if (pdfState.mode === 'flipbook') {
            renderFlipbookSpread();
          }
        }
      }, { passive: true });
    }
  }

  function cleanupPdfReader() {
    stopFlipAuto();
    if (pdfState.flipCurl && pdfState.flipCurl.animId) {
      cancelAnimationFrame(pdfState.flipCurl.animId);
      pdfState.flipCurl.animId = null;
    }
    clearFlipCurlCanvas();
    if (pdfState.flipPageCache) pdfState.flipPageCache.clear();
    if (pdfState.flipThumbObserver) {
      try { pdfState.flipThumbObserver.disconnect(); } catch (e) {}
      pdfState.flipThumbObserver = null;
    }
    if (pdfState.renderTask) {
      try { pdfState.renderTask.cancel(); } catch (e) { /* ignore */ }
      pdfState.renderTask = null;
    }
    const canvasR = document.getElementById('flipCanvasRight');
    if (canvasR) {
      if (canvasR._renderTask) {
        try { canvasR._renderTask.cancel(); } catch (e) {}
        canvasR._renderTask = null;
      }
      canvasR.width = 0;
      canvasR.height = 0;
    }
    const canvasL = document.getElementById('flipCanvasLeft');
    if (canvasL) {
      if (canvasL._renderTask) {
        try { canvasL._renderTask.cancel(); } catch (e) {}
        canvasL._renderTask = null;
      }
      canvasL.width = 0;
      canvasL.height = 0;
    }
    const frame = document.getElementById('pdfFrame');
    if (frame) frame.src = 'about:blank';
    const googleFrame = document.getElementById('pdfGoogleFrame');
    if (googleFrame) googleFrame.src = 'about:blank';
    const host = document.getElementById('pdfPagesHost');
    if (host) {
      host.querySelectorAll('canvas').forEach((c) => {
        if (c._renderTask) { try { c._renderTask.cancel(); } catch (e) {} }
        c.width = 0;
        c.height = 0;
      });
      host.innerHTML = '';
    }
    const shell = document.querySelector('.pdf-shell');
    if (shell) shell.classList.remove('is-fullscreen');
    pdfState.isFlipping = false;
    if (pdfState.doc) {
      try { pdfState.doc.cleanup(); } catch (e) {}
    }
  }

  function openBookPdf(id) {
    const book = Y.BOOKS.find((item) => item.id === id);
    if (!book || !book.pdf) return;
    if (window.YAHYA_COUNTER) { window.YAHYA_COUNTER.trackBookRead(book.id, titleOf(book)); }
    const meta = [book.year, bookTypeLabel(book.typ), book.pages ? book.pages + ' ' + t('pages') : '', publisherOf(book)].filter(Boolean).join(' · ');
    openPdf(book.pdf, titleOf(book), meta, book);
  }

  function openPaperPdf(id) {
    const paper = Y.PAPERS.find((item) => item.id === id);
    if (!paper || !paper.pdf) return;
    if (window.YAHYA_COUNTER) { window.YAHYA_COUNTER.trackPaperRead(paper.id, titleOf(paper)); }
    const meta = [paper.year, paperTypeLabel(paper.typ), venueOf(paper)].filter(Boolean).join(' · ');
    openPdf(paper.pdf, titleOf(paper), meta, paper);
  }

  function openCvPdf() {
    const title = ar() ? 'السيرة الذاتية — د. يحيى أحمد المرهبي' : 'Academic CV — Dr. Yahya Al-Marhabi';
    const meta = ar() ? 'نسخة 2026 · عربية وإنجليزية' : '2026 Edition · Arabic & English';
    openPdf(Y.CV_PDF, title, meta, null);
  }

  function togglePdfFullscreen() {
    const dialog = document.getElementById('pdfDialog');
    const shell = dialog && dialog.querySelector('.modal-shell');
    if (!shell) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      shell.classList.remove('is-fullscreen');
    } else if (shell.requestFullscreen) {
      shell.requestFullscreen().catch(() => {
        shell.classList.toggle('is-fullscreen');
      });
    } else {
      shell.classList.toggle('is-fullscreen');
    }
  }

  /* ------------------------------------------------------------
     Citation engine
     ------------------------------------------------------------ */
  function bibSafe(value) {
    return String(value || '').replace(/\\/g, '\\textbackslash{}').replace(/[{}]/g, '').replace(/&/g, '\\&').replace(/%/g, '\\%').replace(/_/g, '\\_').replace(/#/g, '\\#');
  }

  function bibUrlSafe(value) {
    return String(value || '').replace(/\\/g, '').replace(/[{}]/g, '').replace(/\s+/g, '');
  }

  function asciiKey(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 18);
  }

  function citationParts(kind, item) {
    const ar = Y.lang === 'ar';
    const year = item.year || (item.date ? String(item.date).slice(0, 4) : '');
    const title = ar ? item.title_ar || item.title_en || '' : item.title_en || item.title_ar || '';
    const titleOther = ar ? item.title_en || item.title_ar || '' : item.title_ar || item.title_en || '';
    let published = '';
    let source = '';
    let url = '';
    let extra = '';
    if (kind === 'book') {
      source = publisherOf(item);
      url = absolute(bookUrl(item.id));
      extra = item.doi || '';
    } else if (kind === 'paper') {
      source = venueOf(item);
      url = item.doi || item.external_url || absolute(paperUrl(item.id));
      extra = item.doi || '';
    } else {
      source = sourceLabel(item.source);
      url = item.source_url || absolute(articleUrl(item.id));
      published = item.date || '';
      extra = '';
    }
    return { ar, year, title, titleOther, source, url, published, extra };
  }

  function apaCitation(kind, item) {
    const p = citationParts(kind, item);
    const author = p.ar ? 'المرهبي، يحيى أحمد.' : 'Al-Marhabi, Y. A.';
    if (kind === 'book') {
      return p.ar
        ? author + ' (' + p.year + '). ' + p.title + '. ' + p.source + '. ' + p.url
        : author + ' (' + p.year + '). ' + p.title + '. ' + p.source + '. ' + p.url;
    }
    if (kind === 'paper') {
      const tail = p.extra ? ' ' + p.extra : '';
      return p.ar
        ? author + ' (' + p.year + '). ' + p.title + '. ' + p.source + '.' + tail
        : author + ' (' + p.year + '). ' + p.title + '. ' + p.source + '.' + tail;
    }
    const d = Y.dateObj(p.published);
    let date = p.year;
    if (d) {
      date = p.ar ? p.year + '، ' + d.getDate() + ' ' + ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][d.getMonth()] : p.year + ', ' + ['January','February','March','April','May','June','July','August','September','October','November','December'][d.getMonth()] + ' ' + d.getDate();
    }
    return p.ar
      ? author + ' (' + date + '). ' + p.title + '. ' + p.source + '. ' + p.url
      : author + ' (' + date + '). ' + p.title + '. ' + p.source + '. ' + p.url;
  }

  function mlaCitation(kind, item) {
    const p = citationParts(kind, item);
    const author = p.ar ? 'المرهبي، يحيى أحمد.' : 'Al-Marhabi, Yahya Ahmed.';
    const title = p.ar ? '«' + p.title + '».' : '"' + p.title + '."';
    if (kind === 'book') {
      return p.ar
        ? author + ' ' + title + ' ' + p.source + '، ' + p.year + '. ' + p.url
        : author + ' ' + title + ' ' + p.source + ', ' + p.year + '. ' + p.url;
    }
    if (kind === 'paper') {
      return p.ar
        ? author + ' ' + title + ' ' + p.source + '، ' + p.year + '.' + (p.extra ? ' ' + p.extra : '')
        : author + ' ' + title + ' ' + p.source + ', ' + p.year + '.' + (p.extra ? ' ' + p.extra : '');
    }
    const d = Y.dateObj(p.published);
    const date = d ? (p.ar ? d.getDate() + ' ' + ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][d.getMonth()] + ' ' + d.getFullYear() : ['January','February','March','April','May','June','July','August','September','October','November','December'][d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear()) : p.year;
    return p.ar
      ? author + ' ' + title + ' ' + p.source + '، ' + date + '، ' + p.url + '.'
      : author + ' ' + title + ' ' + p.source + ', ' + date + ', ' + p.url + '.';
  }

  function bibtexCitation(kind, item) {
    const p = citationParts(kind, item);
    const titleEn = item.title_en || item.title_ar || item.id;
    let type = 'misc';
    let fields = [];
    if (kind === 'book') {
      type = 'book';
      fields = [['author', 'Al-Marhabi, Yahya Ahmed'], ['title', titleEn], ['year', p.year], ['publisher', item.pub_en || item.pub_ar || ''], ['address', 'Yemen']];
    } else if (kind === 'paper') {
      type = item.typ === 'conference' ? 'inproceedings' : 'article';
      fields = [['author', 'Al-Marhabi, Yahya Ahmed'], ['title', titleEn], ['year', p.year], [item.typ === 'conference' ? 'booktitle' : 'journal', item.venue_en || item.venue_ar || ''], ['address', item.place_en || item.place_ar || '']];
      if (item.doi) fields.push(['doi', String(item.doi).replace(/^https?:\/\/doi.org\//, '')]);
    } else {
      type = 'misc';
      fields = [['author', 'Al-Marhabi, Yahya Ahmed'], ['title', titleEn], ['year', p.year], ['howpublished', item.source === 'hekmah' ? 'Hekmah Yamaniya' : item.source === 'aljazeera' ? 'Al Jazeera Net' : 'Facebook'], ['note', 'Arabic essay']];
    }
    fields.push(['language', 'Arabic']);
    fields.push(['url', p.url]);
    fields.push(['urldate', Y.isoToday()]);
    const key = 'almarhabi' + p.year + asciiKey(titleEn) || item.id;
    const lines = fields.filter((f) => f[1]).map((f) => {
      const safe = (f[0] === 'url' || f[0] === 'doi') ? bibUrlSafe(f[1]) : bibSafe(f[1]);
      return '  ' + f[0] + ' = {' + safe + '}';
    });
    return '@' + type + '{' + key.replace(/[^a-zA-Z0-9]/g, '') + ',\n' + lines.join(',\n') + '\n}';
  }

  function citationText(format) {
    if (!currentCitation) return '';
    const { kind, item } = currentCitation;
    if (format === 'mla') return mlaCitation(kind, item);
    if (format === 'bibtex') return bibtexCitation(kind, item);
    return apaCitation(kind, item);
  }

  function citationUrl(kind, item) {
    if (kind === 'book') return absolute(bookUrl(item.id));
    if (kind === 'paper') return item.doi || item.external_url || absolute(paperUrl(item.id));
    return item.source_url || absolute(articleUrl(item.id));
  }

  function openCitation(kind, id) {
    let item = null;
    if (kind === 'book') item = Y.BOOKS.find((x) => x.id === id);
    else if (kind === 'paper') item = Y.PAPERS.find((x) => x.id === id);
    else item = Y.INDEX.find((x) => x.id === id);
    if (!item) return;
    currentCitation = { kind, item };
    currentCitationFormat = 'apa';
    renderCitationDialog();
    openDialog(document.getElementById('citationDialog'));
  }

  function renderCitationDialog() {
    if (!currentCitation) return;
    const { kind, item } = currentCitation;
    const tabs = Y.citationTabLabels().map(([key, label]) =>
      '<button class="citation-tab" type="button" role="tab" data-action="set-citation" data-format="' + key + '" aria-selected="false">' + esc(label) + '</button>'
    ).join('');
    document.getElementById('citationBody').innerHTML =
      '<div class="citation-inner"><h2>' + esc(t('citeThis')) + '</h2>' +
      '<p class="sub">' + esc(titleOf(item)) + ' · ' + esc(item.year || (item.date || '').slice(0, 4)) + '</p>' +
      '<div class="citation-tabs" role="tablist">' + tabs + '</div>' +
      '<div class="citation-box"><div class="citation-text" id="citationText"></div>' +
      '<button class="copy-btn" type="button" data-action="copy-citation">' + I.copy + '<span>' + esc(t('copy')) + '</span></button></div>' +
      '<div class="citation-foot"><span>' + esc(P.name_ar || '') + ' · ' + esc(t('accessed')) + ' ' + esc(formatDate(Y.isoToday())) + '</span>' +
      '<a href="' + esc(citationUrl(kind, item)) + '" target="_blank" rel="noopener">' + esc(t('originalSource')) + ' ' + I.external + '</a></div></div>';
    setCitationFormat('apa');
  }

  function setCitationFormat(format) {
    currentCitationFormat = format;
    const text = citationText(format);
    const box = document.getElementById('citationText');
    if (box) {
      box.textContent = text;
      box.classList.toggle('ar', format !== 'bibtex' && Y.lang === 'ar');
    }
    document.querySelectorAll('[data-action="set-citation"]').forEach((button) => {
      const active = button.dataset.format === format;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  /* ------------------------------------------------------------
     Copy, share, toast
     ------------------------------------------------------------ */
  function copyText(text) {
    return new Promise((resolve) => {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(resolve).catch(() => resolve(fallbackCopy(text)));
      } else {
        resolve(fallbackCopy(text));
      }
    });
  }

  function fallbackCopy(text) {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch (e) {
      return false;
    }
  }

  function shareItem(kind, id) {
    let item = null;
    let url = '';
    if (kind === 'book') {
      item = Y.BOOKS.find((x) => x.id === id);
      url = absolute(bookUrl(id));
    } else if (kind === 'paper') {
      item = Y.PAPERS.find((x) => x.id === id);
      url = item && item.doi ? item.doi : absolute(paperUrl(id));
    } else {
      item = Y.INDEX.find((x) => x.id === id);
      url = absolute(articleUrl(id));
    }
    if (!item) return;
    const title = titleOf(item);
    if (navigator.share && window.isSecureContext) {
      navigator.share({ title, text: title, url }).catch(() => {});
      return;
    }
    copyText(url).then((ok) => toast(ok ? t('linkCopied') : t('copyFailed')));
  }

  /* ------------------------------------------------------------
     Global event handlers
     ------------------------------------------------------------ */
  function handleAction(event) {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    const modifier = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

    if (['open-book', 'open-paper', 'pdf-book', 'pdf-paper'].includes(action) && modifier) return;

    switch (action) {
      case 'toggle-nav':
        event.preventDefault();
        toggleNav();
        break;
      case 'set-lang':
        event.preventDefault();
        setLanguage(el.dataset.lang);
        break;
      case 'toggle-theme':
        event.preventDefault();
        toggleTheme();
        break;
      case 'open-book':
        event.preventDefault();
        openBook(el.dataset.id);
        break;
      case 'open-paper':
        event.preventDefault();
        openPaper(el.dataset.id);
        break;
      case 'pdf-book':
        event.preventDefault();
        openBookPdf(el.dataset.id);
        break;
      case 'track-book-read': {
        const b = Y.BOOKS.find((item) => item.id === el.dataset.id);
        if (b && window.YAHYA_COUNTER) {
          window.YAHYA_COUNTER.trackBookRead(b.id, titleOf(b));
        }
        break;
      }
      case 'pdf-paper':
        event.preventDefault();
        openPaperPdf(el.dataset.id);
        break;
      case 'pdf-cv':
        event.preventDefault();
        openCvPdf();
        break;
      case 'pdf-mode':
        event.preventDefault();
        switchPdfMode(el.dataset.mode);
        break;
      case 'toggle-flip-sound':
        event.preventDefault();
        toggleFlipSound();
        break;
      case 'toggle-flip-width':
        event.preventDefault();
        toggleFlipWidth();
        break;
      case 'toggle-flip-spread':
        event.preventDefault();
        toggleFlipSpread();
        break;
      case 'toggle-flip-thumbs':
        event.preventDefault();
        toggleFlipThumbs();
        break;
      case 'toggle-flip-auto':
        event.preventDefault();
        toggleFlipAuto();
        break;
      case 'cycle-flip-bg':
        event.preventDefault();
        cycleFlipBg();
        break;
      case 'flip-zoom-in':
        event.preventDefault();
        zoomFlipBook(0.25);
        break;
      case 'flip-zoom-out':
        event.preventDefault();
        zoomFlipBook(-0.25);
        break;
      case 'flip-zoom-reset':
        event.preventDefault();
        zoomFlipBook('reset');
        break;
      case 'flip-first':
        event.preventDefault();
        jumpFlipPage(1);
        break;
      case 'flip-last':
        event.preventDefault();
        jumpFlipPage(pdfState.totalPages || 1);
        break;
      case 'flip-prev':
        event.preventDefault();
        flipbookTurn(-1);
        break;
      case 'flip-next':
        event.preventDefault();
        flipbookTurn(1);
        break;
      case 'flip-click-left':
        event.preventDefault();
        flipbookTurn(isFlipBookRtl() ? 1 : -1);
        break;
      case 'flip-click-right':
        event.preventDefault();
        flipbookTurn(isFlipBookRtl() ? -1 : 1);
        break;
      case 'pdf-prev':
        event.preventDefault();
        changePdfPage(-1);
        break;
      case 'pdf-next':
        event.preventDefault();
        changePdfPage(1);
        break;
      case 'pdf-zoom-in':
        event.preventDefault();
        zoomPdf(0.25);
        break;
      case 'pdf-zoom-out':
        event.preventDefault();
        zoomPdf(-0.25);
        break;
      case 'pdf-fit-width':
        event.preventDefault();
        zoomPdf('fit-width');
        break;
      case 'toggle-scroll-mode':
        event.preventDefault();
        toggleScrollMode();
        break;
      case 'cycle-theme':
        event.preventDefault();
        cycleReaderTheme();
        break;
      case 'reload-google':
        event.preventDefault();
        reloadGoogleViewer();
        break;
      case 'pdf-fullscreen':
        event.preventDefault();
        togglePdfFullscreen();
        break;
      case 'cite-book':
        event.preventDefault();
        openCitation('book', el.dataset.id);
        break;
      case 'cite-paper':
        event.preventDefault();
        openCitation('paper', el.dataset.id);
        break;
      case 'cite-article':
        event.preventDefault();
        openCitation('article', el.dataset.id);
        break;
      case 'share-book':
        event.preventDefault();
        shareItem('book', el.dataset.id);
        break;
      case 'share-paper':
        event.preventDefault();
        shareItem('paper', el.dataset.id);
        break;
      case 'share-article':
        event.preventDefault();
        shareItem('article', el.dataset.id);
        break;
      case 'copy-citation':
        event.preventDefault();
        copyText(citationText(currentCitationFormat)).then((ok) => {
          toast(ok ? t('copied') : t('copyFailed'));
          if (ok) {
            const span = el.querySelector('span');
            if (span) {
              const previous = span.textContent;
              span.textContent = t('copied');
              setTimeout(() => { span.textContent = previous; }, 1600);
            }
          }
        });
        break;
      case 'set-citation':
        event.preventDefault();
        setCitationFormat(el.dataset.format);
        break;
      case 'close-dialog':
        event.preventDefault();
        {
          const dialog = el.closest('dialog');
          if (dialog) dialog.close();
          syncModalState();
        }
        break;
      case 'print':
        event.preventDefault();
        window.print();
        break;
      case 'font-sm':
        event.preventDefault();
        adjustArticleFont(-1);
        break;
      case 'font-lg':
        event.preventDefault();
        adjustArticleFont(1);
        break;
      default:
        break;
    }
  }

  function adjustArticleFont(delta) {
    const current = Number(readPref('yahya-article-size', '19')) || 19;
    const next = Math.max(16, Math.min(26, current + delta));
    writePref('yahya-article-size', String(next));
    document.documentElement.style.setProperty('--article-size', next + 'px');
  }

  function applyArticleFont() {
    const size = Number(readPref('yahya-article-size', '19')) || 19;
    document.documentElement.style.setProperty('--article-size', Math.max(16, Math.min(26, size)) + 'px');
  }

  function bindEvents() {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      handleAction(event);
    });

    document.addEventListener('click', (event) => {
      const link = event.target.closest('.mobile-nav a, .main-nav a');
      if (link) toggleNav(false);
    });

    // Download analytics tracking
    document.addEventListener('click', (event) => {
      // 1. Toolbar PDF download button
      const toolbarDl = event.target.closest('#pdfDownload');
      if (toolbarDl && pdfState.item && window.YAHYA_COUNTER) {
        if (pdfState.item.cat) {
          window.YAHYA_COUNTER.trackBookDownload(pdfState.item.id, titleOf(pdfState.item), pdfState.url);
        } else if (pdfState.item.venue_ar) {
          window.YAHYA_COUNTER.trackPaperDownload(pdfState.item.id, titleOf(pdfState.item), pdfState.url);
        }
        return;
      }

      // 2. Book modal or card download
      const bookDl = event.target.closest('[data-download-book], a.card-btn--download, a[download][href*=".pdf"]');
      if (bookDl && window.YAHYA_COUNTER) {
        const bookId = bookDl.dataset.downloadBook || (bookDl.closest('.book-card') && bookDl.closest('.book-card').dataset.id);
        if (bookId) {
          const b = Y.BOOKS && Y.BOOKS.find((x) => x.id === bookId);
          window.YAHYA_COUNTER.trackBookDownload(bookId, b ? titleOf(b) : bookId, bookDl.getAttribute('href'));
        }
      }

      // 3. Paper modal or card download
      const paperDl = event.target.closest('[data-download-paper], .btn-download');
      if (paperDl && window.YAHYA_COUNTER) {
        const paperRowEl = paperDl.closest('.paper-row');
        const paperId = paperDl.dataset.downloadPaper || (paperRowEl && paperRowEl.querySelector('[data-action="open-paper"]') && paperRowEl.querySelector('[data-action="open-paper"]').dataset.id);
        if (paperId) {
          const p = Y.PAPERS && Y.PAPERS.find((x) => x.id === paperId);
          window.YAHYA_COUNTER.trackPaperDownload(paperId, p ? titleOf(p) : paperId, paperDl.getAttribute('href'));
        }
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navOpen) toggleNav(false);
      if (event.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        const search = document.querySelector('[data-site-search]');
        if (search) {
          event.preventDefault();
          search.focus();
        }
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 920 && navOpen) toggleNav(false);
    });
  }

  /* ------------------------------------------------------------
     Boot
     ------------------------------------------------------------ */
  function boot() {
    applyPreferences();
    document.documentElement.style.setProperty('--article-size', Math.max(16, Math.min(26, Number(readPref('yahya-article-size', '19')) || 19)) + 'px');
    renderChrome();
    ensureDialogs();
    bindEvents();
    setupScroll();
    setPageTitle();
    const render = Y.pages && Y.pages[Y.PAGE];
    if (typeof render === 'function') {
      Y.__pageRender = render;
      render();
    }
    updateThemeButtons();
    updateLangButtons();
    updateProgress();
  }

  function startSite() {
    boot();
    if (window.YAHYA_COUNTER) { window.YAHYA_COUNTER.init(); }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startSite);
  } else {
    startSite();
  }

  /* expose a few helpers pages may need */
  Y.ui = {
    renderChrome, openBook, openPaper, openPdf, openCitation, toast, setPageTitle,
    setLanguage, setTheme, toggleTheme, copyText, shareItem, openDialog, closeAllDialogs,
    applyArticleFont, adjustArticleFont, updateProgress, updateLangButtons, updateThemeButtons
  };
})();
