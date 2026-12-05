/* ============================================================
   Fonds WhatsApp — script local (offline-first)
   - Délégation document pour survivre à menu.js qui réécrit innerHTML du header
   - Thème clair/sombre, sélecteur 5 polices, lightbox, lecteur musique popup
   ============================================================ */
(function () {
  'use strict';

  /* -------------------------------------------
     Restauration thème + police AVANT rendu
     (déjà fait inline en <head>, ici fallback)
     ------------------------------------------- */
  try {
    var t = localStorage.getItem('bb_theme');
    if (t && !document.documentElement.getAttribute('data-theme')) {
      document.documentElement.setAttribute('data-theme', t);
    }
    var f = localStorage.getItem('bb_font');
    if (f) applyFont(parseInt(f, 10) || 0);
  } catch (e) {}

  /* -------------------------------------------
     Polices : 1 calligraphique + 4 autres
     ------------------------------------------- */
  var FONTS = [
    '"Dancing Script", "Brush Script MT", "Lucida Handwriting", cursive',
    'Georgia, "Times New Roman", serif',
    '"Trebuchet MS", "Lucida Sans Unicode", sans-serif',
    '"Courier New", Courier, monospace',
    '"Comic Sans MS", "Comic Sans", cursive'
  ];
  function applyFont(idx) {
    if (idx < 0 || idx >= FONTS.length) idx = 0;
    document.documentElement.style.setProperty('--font-app', FONTS[idx]);
    try { localStorage.setItem('bb_font', String(idx)); } catch (e) {}
  }
  function cycleFont() {
    var cur = 0;
    try { cur = parseInt(localStorage.getItem('bb_font') || '0', 10) || 0; } catch (e) {}
    applyFont((cur + 1) % FONTS.length);
  }

  /* -------------------------------------------
     Thème clair/sombre
     ------------------------------------------- */
  function toggleTheme() {
    var html = document.documentElement;
    var cur = html.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    var next = (cur === 'light') ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    try { localStorage.setItem('bb_theme', next); } catch (e) {}
  }

  /* -------------------------------------------
     Accueil : calcul chemin relatif via meta bb-depth
     ------------------------------------------- */
  function computeHome() {
    var meta = document.querySelector('meta[name="bb-depth"]');
    var depth = meta ? parseInt(meta.getAttribute('content') || '0', 10) : 0;
    if (isNaN(depth) || depth < 0) depth = 0;
    var prefix = depth === 0 ? './' : new Array(depth + 1).join('../');
    return prefix + 'index.html';
  }

  /* -------------------------------------------
     Lecteur musique : popup persistant
     ------------------------------------------- */
  var musicWin = null;
  function openMusicWindow() {
    var meta = document.querySelector('meta[name="bb-depth"]');
    var depth = meta ? parseInt(meta.getAttribute('content') || '0', 10) : 0;
    if (isNaN(depth) || depth < 0) depth = 0;
    var prefix = depth === 0 ? './' : new Array(depth + 1).join('../');
    var url = prefix + 'musique/player.html';

    if (musicWin && !musicWin.closed) {
      try { musicWin.focus(); return; } catch (e) {}
    }
    musicWin = window.open(
      url,
      'bb_music_player',
      'width=460,height=640,menubar=no,toolbar=no,location=no,status=no,scrollbars=yes,resizable=yes'
    );
    if (musicWin) { try { musicWin.focus(); } catch (e) {} }
  }

  /* -------------------------------------------
     Délégation : survit à menu.js qui réécrit innerHTML
     ------------------------------------------- */
  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest) return;
    var btn = e.target.closest('#btn-music, #btn-font, #btn-home, #btn-theme');
    if (btn) {
      e.preventDefault();
      switch (btn.id) {
        case 'btn-music': openMusicWindow(); break;
        case 'btn-font':  cycleFont();        break;
        case 'btn-home':  window.location.href = computeHome(); break;
        case 'btn-theme': toggleTheme();      break;
      }
      return;
    }
    /* bouton musique rectangulaire de l'index racine */
    var bigMusic = e.target.closest('.btn-music-rect');
    if (bigMusic) {
      e.preventDefault();
      openMusicWindow();
      return;
    }
    /* miniatures lightbox */
    var lb = e.target.closest('[data-lb-full]');
    if (lb) {
      e.preventDefault();
      openLightboxFromTarget(lb);
    }
  }, false);

  /* -------------------------------------------
     Lightbox
     ------------------------------------------- */
  var lbEl = null;
  var lbList = [];
  var lbIndex = 0;

  function collectLightboxList() {
    lbList = Array.prototype.slice.call(document.querySelectorAll('[data-lb-full]'));
  }
  function ensureLightboxDom() {
    if (lbEl) return lbEl;
    lbEl = document.createElement('div');
    lbEl.className = 'lightbox';
    lbEl.innerHTML =
      '<button class="lightbox-close" type="button" aria-label="Fermer">&times;</button>' +
      '<button class="lightbox-prev"  type="button" aria-label="Précédent">&#9664;</button>' +
      '<button class="lightbox-next"  type="button" aria-label="Suivant">&#9654;</button>' +
      '<img alt="" />' +
      '<div class="lightbox-caption"></div>';
    document.body.appendChild(lbEl);

    lbEl.addEventListener('click', function (ev) {
      if (ev.target === lbEl) closeLightbox();
      else if (ev.target.classList.contains('lightbox-close')) closeLightbox();
      else if (ev.target.classList.contains('lightbox-prev'))  navLightbox(-1);
      else if (ev.target.classList.contains('lightbox-next'))  navLightbox(1);
    });
    return lbEl;
  }
  function openLightboxFromTarget(el) {
    collectLightboxList();
    var idx = lbList.indexOf(el);
    if (idx < 0) idx = 0;
    showLightbox(idx);
  }
  function showLightbox(idx) {
    ensureLightboxDom();
    if (!lbList.length) return;
    if (idx < 0) idx = lbList.length - 1;
    if (idx >= lbList.length) idx = 0;
    lbIndex = idx;
    var el = lbList[idx];
    var full = el.getAttribute('data-lb-full');
    var name = el.getAttribute('data-lb-name') || '';
    var info = el.getAttribute('data-lb-info') || '';
    var img = lbEl.querySelector('img');
    var cap = lbEl.querySelector('.lightbox-caption');
    img.src = full;
    img.alt = name;
    cap.textContent = name + (info ? '  —  ' + info : '');
    lbEl.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function navLightbox(delta) { showLightbox(lbIndex + delta); }
  function closeLightbox() {
    if (lbEl) lbEl.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.addEventListener('keydown', function (e) {
    if (!lbEl || !lbEl.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft')  navLightbox(-1);
    else if (e.key === 'ArrowRight') navLightbox(1);
  });

  /* -------------------------------------------
     Méta auto-remplissage : dimensions images, taille fichier
     (taille fichier déjà imprimée en HTML, dimensions via onload)
     ------------------------------------------- */
  function fillImageDims() {
    var cards = document.querySelectorAll('.media-card img[data-dim-target]');
    cards.forEach(function (img) {
      function update() {
        var target = document.getElementById(img.getAttribute('data-dim-target'));
        if (!target) return;
        if (img.naturalWidth && img.naturalHeight) {
          target.textContent = img.naturalWidth + ' × ' + img.naturalHeight + ' px';
        }
      }
      if (img.complete) update();
      else img.addEventListener('load', update);
    });
  }

  /* -------------------------------------------
     Init au DOM prêt
     ------------------------------------------- */
  function init() {
    fillImageDims();
    collectLightboxList();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
