/**
 * Cookie / tracker consent management
 *
 * No tracker (Google Analytics, Umami) is loaded before the visitor gives
 * explicit consent. The choice is saved in localStorage and reused on every
 * page of the site.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'night-rush-cookie-consent';
  var config = window.consentConfig || {};
  var gtagId = config.gtagId || null;
  var umamiId = config.umamiId || null;

  /* --- Deferred loading of Google Analytics --- */
  function loadGoogleAnalytics() {
    if (!gtagId) return;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    window.gtag('js', new Date());
    window.gtag('config', gtagId, { anonymize_ip: true });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gtagId);
    document.head.appendChild(s);
  }

  /* --- Loading of Umami (cookie-free audience measurement) --- */
  function loadUmami() {
    if (!umamiId) return;
    var s = document.createElement('script');
    s.defer = true;
    s.src = 'https://cloud.umami.is/script.js';
    s.setAttribute('data-website-id', umamiId);
    document.head.appendChild(s);
  }

  function loadTrackers() {
    loadGoogleAnalytics();
    loadUmami();
  }

  /* --- Consent banner --- */
  function showBanner() {
    var banner = document.createElement('div');
    banner.id = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-label', 'Cookie management');
    banner.innerHTML =
      '<div class="cookie-banner-content">' +
        '<p><strong>🍪 Respecting your privacy</strong><br>' +
        'We use cookies and audience measurement trackers (Google Analytics, Umami) to understand ' +
        'how the site is used. They are enabled only with your consent.' +
        '</p>' +
        '<div class="cookie-banner-actions">' +
          '<button type="button" id="consent-accept">Accept</button>' +
          '<button type="button" id="consent-refuse">Decline</button>' +
        '</div>' +
        '<a href="cookie-policy.html" rel="noopener noreferrer">Learn more</a>' +
      '</div>';

    document.body.appendChild(banner);

    document.getElementById('consent-accept').addEventListener('click', function () {
      try { localStorage.setItem(STORAGE_KEY, 'accepted'); } catch (e) { /* storage unavailable */ }
      banner.remove();
      loadTrackers();
    });

    document.getElementById('consent-refuse').addEventListener('click', function () {
      try { localStorage.setItem(STORAGE_KEY, 'refused'); } catch (e) { /* storage unavailable */ }
      banner.remove();
    });
  }

  /* --- Main logic --- */
  var saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* storage unavailable */ }

  if (saved === 'accepted') {
    loadTrackers();
  } else if (saved !== 'refused') {
    showBanner();
  }
})();
