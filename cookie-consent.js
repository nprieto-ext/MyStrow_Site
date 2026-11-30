/* MyStrow - Cookie Consent (RGPD / GDPR) */
(function () {
  'use strict';
  var KEY = 'mystrow_consent';
  /* ID de projet Microsoft Clarity (clarity.microsoft.com) */
  var CLARITY_ID = 'xemsgh2nyg';

  function _gtag() {
    if (typeof window.gtag === 'function') {
      window.gtag.apply(null, arguments);
    }
  }

  /* ── Analytics activées seulement après consentement ──────────────── */
  var _analyticsOn = false;

  function _loadClarity() {
    if (!CLARITY_ID || CLARITY_ID === 'XXXXXXXXXX' || window.clarity) return;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
  }

  /* Liens Stripe → offre (les 5 derniers caractères du lien suffisent).
     ⚠ À compléter à chaque nouveau lien de paiement, sinon il remonte en « autre ». */
  var STRIPE_OFFRES = {
    '08g03': 'pro_mensuel', '08g05': 'pro_annuel', '08g09': 'lifetime',
    '08g0a': 'pack_2m', '08g0b': 'pack_1a', '08g0c': 'pack_vie', '08g0d': 'boitier'
  };

  function _offre(href) {
    var m = /buy\.stripe\.com\/[A-Za-z0-9]*?(08g[0-9a-z]{2})(?:[?#]|$)/.exec(href);
    return (m && STRIPE_OFFRES[m[1]]) || 'autre';
  }

  function _trackConversions() {
    document.addEventListener('click', function (e) {
      if (!e.target.closest) return;

      /* Boutique : choix dans le sélecteur du Pack */
      var opt = e.target.closest('.pk-opt');
      if (opt && opt.dataset.plan) {
        _gtag('event', 'select_item', {
          item_list_id: 'pack',
          items: [{ item_id: opt.dataset.plan, price: Number(opt.dataset.price) || undefined }]
        });
        return;
      }
      /* Boutique : agrandissement des photos, question de FAQ ouverte */
      if (e.target.closest('.pk-visual')) { _gtag('event', 'gallery_open', {}); return; }
      var faq = e.target.closest('.faq-q');
      if (faq) {
        if (!faq.parentElement.classList.contains('open')) {
          _gtag('event', 'faq_open', { faq_question: (faq.textContent || '').trim().replace(/\s*[+−×]$/, '').slice(0, 100) });
        }
        return;
      }

      var a = e.target.closest('a');
      if (!a || !a.href) return;
      /* Lien interne à suivre : <a data-ga-event="nom_evenement"> */
      if (a.dataset.gaEvent) { _gtag('event', a.dataset.gaEvent, { link_url: a.href }); return; }
      var href = a.href;
      if (href.indexOf('download_redirect') !== -1) {
        var plat = /p=mac/.test(href) ? 'mac' : (/p=win/.test(href) ? 'windows' : 'autre');
        _gtag('event', 'download_click', { platform: plat, link_url: href });
      } else if (href.indexOf('buy.stripe.com') !== -1) {
        var offre = _offre(href);
        _gtag('event', 'begin_checkout', { plan: offre, link_url: href, items: [{ item_id: offre }] });
      } else if (/^https?:\/\/([a-z]+\.)?(amazon\.[a-z.]+|amzn\.to)\//.test(href)
                 && !e.target.closest('.win-only')) {
        /* fiches Amazon du Pack + liens affiliés amzn.to ; le badge « Windows uniquement »
           ouvre une infobulle au lieu de suivre le lien, ce n'est pas un clic sortant */
        _gtag('event', 'amazon_click', { link_url: href });
      } else if (href.indexOf('mailto:') === 0) {
        _gtag('event', 'contact_click', {});
      }
    }, true);

    /* Boutique : estimation de livraison par code postal */
    document.addEventListener('submit', function (e) {
      if (e.target && e.target.id === 'pk-cp') {
        var pays = document.getElementById('pk-cp-pays');
        _gtag('event', 'shipping_estimate', { country: pays ? pays.value : '' });
      }
    }, true);
  }

  function _enableAnalytics() {
    if (_analyticsOn) return;
    _analyticsOn = true;
    _loadClarity();
    _trackConversions();
  }

  function _grantAll() {
    _gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'granted' });
  }

  function _denyAll() {
    _gtag('consent', 'update', { analytics_storage: 'denied', ad_storage: 'denied' });
  }

  function _hideBanner() {
    var el = document.getElementById('_mst_cb');
    if (el) { el.style.opacity = '0'; setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 300); }
  }

  function _accept() {
    try { localStorage.setItem(KEY, 'granted'); } catch(e) {}
    _grantAll();
    _enableAnalytics();
    _hideBanner();
  }

  function _decline() {
    try { localStorage.setItem(KEY, 'denied'); } catch(e) {}
    _denyAll();
    _hideBanner();
  }

  /* Langue de la page : /en/ /de/ /es/ /pt/ /it/, sinon français (30/11/2026). */
  function _lang() {
    var m = window.location.pathname.match(/^\/(en|de|es|pt|it)\//);
    return m ? m[1] : 'fr';
  }

  function _privacyUrl() {
    var l = _lang();
    return l === 'fr' ? '/confidentialite.html' : '/' + l + '/privacy';
  }

  var _TXT = {
    fr: ['Nous utilisons Google Analytics et Microsoft Clarity pour mesurer l\'audience du site, dans le respect de votre vie privée.', 'Politique de confidentialité', 'Refuser', 'Accepter'],
    en: ['We use Google Analytics and Microsoft Clarity to measure the site\'s audience, while respecting your privacy.', 'Privacy policy', 'Decline', 'Accept'],
    de: ['Wir verwenden Google Analytics und Microsoft Clarity, um die Besucherzahlen der Website zu messen, unter Wahrung Ihrer Privatsphäre.', 'Datenschutzerklärung', 'Ablehnen', 'Akzeptieren'],
    es: ['Usamos Google Analytics y Microsoft Clarity para medir la audiencia del sitio, respetando tu privacidad.', 'Política de privacidad', 'Rechazar', 'Aceptar'],
    pt: ['Utilizamos o Google Analytics e o Microsoft Clarity para medir a audiência do site, respeitando a sua privacidade.', 'Política de privacidade', 'Recusar', 'Aceitar'],
    it: ['Usiamo Google Analytics e Microsoft Clarity per misurare il pubblico del sito, nel rispetto della tua privacy.', 'Informativa sulla privacy', 'Rifiuta', 'Accetta']
  };

  function _showBanner() {
    if (document.getElementById('_mst_cb')) return;
    var b = document.createElement('div');
    b.id = '_mst_cb';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Consentement cookies');
    b.innerHTML =
      '<style>' +
      '#_mst_cb{' +
        'position:fixed;bottom:0;left:0;right:0;z-index:99999;' +
        'background:#0d0c09;border-top:1px solid rgba(226,206,22,.22);' +
        'padding:14px 24px;display:flex;align-items:center;gap:16px;' +
        'font-family:Inter,system-ui,sans-serif;font-size:13px;' +
        'color:#999;box-shadow:0 -8px 40px rgba(0,0,0,.7);' +
        'transition:opacity .3s;' +
      '}' +
      '#_mst_cb p{flex:1;line-height:1.55;margin:0;}' +
      '#_mst_cb a{color:#E2CE16;text-decoration:underline;text-underline-offset:3px;}' +
      '#_mst_cb .cc-btns{display:flex;gap:8px;flex-shrink:0;}' +
      '#_mst_cb_ok{background:#E2CE16;color:#0c0b00;border:none;padding:9px 22px;border-radius:7px;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap;transition:opacity .18s;}' +
      '#_mst_cb_ok:hover{opacity:.85;}' +
      '#_mst_cb_no{background:transparent;color:#777;border:1px solid rgba(255,255,255,.14);padding:9px 16px;border-radius:7px;font-size:13px;cursor:pointer;white-space:nowrap;transition:border-color .18s,color .18s;}' +
      '#_mst_cb_no:hover{border-color:#aaa;color:#ccc;}' +
      '@media(max-width:600px){' +
        '#_mst_cb{flex-direction:column;align-items:stretch;padding:16px;gap:12px;}' +
        '#_mst_cb p{font-size:12px;}' +
        '#_mst_cb .cc-btns{flex-direction:row;}' +
        '#_mst_cb_ok,#_mst_cb_no{flex:1;padding:13px 10px;font-size:14px;text-align:center;}' +
      '}' +
      '</style>' +
      '<p>🍪 ' + _TXT[_lang()][0] +
      ' <a href="' + _privacyUrl() + '" target="_blank" rel="noopener noreferrer">' + _TXT[_lang()][1] + '</a></p>' +
      '<div class="cc-btns">' +
        '<button id="_mst_cb_no">' + _TXT[_lang()][2] + '</button>' +
        '<button id="_mst_cb_ok">' + _TXT[_lang()][3] + '</button>' +
      '</div>';
    document.body.appendChild(b);
    document.getElementById('_mst_cb_ok').addEventListener('click', _accept);
    document.getElementById('_mst_cb_no').addEventListener('click', _decline);
  }

  /* ── Init ─────────────────────────────────────────────────────── */
  var stored;
  try { stored = localStorage.getItem(KEY); } catch(e) {}

  if (stored === 'granted') {
    _grantAll();
    _enableAnalytics();
  } else if (stored === 'denied') {
    /* rester en denied - déjà configuré en default */
  } else {
    /* aucun choix → afficher la bannière */
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', _showBanner);
    } else {
      _showBanner();
    }
  }

  window.MyStrowConsent = { accept: _accept, decline: _decline };
})();
