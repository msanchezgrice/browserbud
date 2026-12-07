/* global URL, document, navigator, window */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') {
    return;
  }

  var loader = document.currentScript;
  var gaId = (loader && loader.dataset && loader.dataset.gaId) || 'G-ZFQ1VLWGMM';
  var posthogToken = 'phc_zkaB5Sv2va8knZhcxmkJk756jfRmRZPXPmBzqeiFs42v';
  var posthogHost = 'https://us.i.posthog.com';

  if (!window.__browserBudGa4Installed) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId, {
      send_page_view: true,
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });

    if (!document.querySelector('script[data-ga4-loader="true"]')) {
      var gaScript = document.createElement('script');
      gaScript.async = true;
      gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId);
      gaScript.dataset.ga4Loader = 'true';
      document.head.appendChild(gaScript);
    }
    window.__browserBudGa4Installed = true;
  }

  (function (doc, ph) {
    var methods;
    var index;
    var script;
    var firstScript;

    if (ph.__SV) {
      return;
    }
    window.posthog = ph;
    ph._i = [];
    ph.init = function (token, options, name) {
      function queue(target, method) {
        var parts = method.split('.');
        if (parts.length === 2) {
          target = target[parts[0]];
          method = parts[1];
        }
        target[method] = function () {
          target.push([method].concat(Array.prototype.slice.call(arguments, 0)));
        };
      }

      script = doc.createElement('script');
      script.type = 'text/javascript';
      script.async = true;
      script.src = options.api_host + '/static/array.js';
      firstScript = doc.getElementsByTagName('script')[0];
      if (firstScript && firstScript.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
      } else {
        doc.head.appendChild(script);
      }

      var instance = ph;
      if (name !== undefined) {
        instance = ph[name] = [];
      } else {
        name = 'posthog';
      }
      instance.people = instance.people || [];
      methods = 'capture identify alias people.set people.set_once people.unset people.increment people.append people.remove people.group set_group add_group remove_group register register_once unregister opt_out_capturing opt_in_capturing has_opted_out_capturing reset'.split(' ');
      for (index = 0; index < methods.length; index += 1) {
        queue(instance, methods[index]);
      }
      ph._i.push([token, options, name]);
    };
    ph.__SV = 1;
  })(document, window.posthog || []);

  if (!window.__browserBudPostHogInstalled) {
    window.posthog.init(posthogToken, {
      api_host: posthogHost,
      ui_host: 'https://us.posthog.com',
      defaults: '2026-05-30',
      autocapture: false,
      capture_exceptions: true,
      capture_pageview: true,
      disable_session_recording: true,
      person_profiles: 'identified_only',
      respect_dnt: true,
    });
    window.posthog.register({
      site_id: 'browserbud.com',
      site_name: 'BrowserBud',
      page_surface: 'static',
    });
    window.__browserBudPostHogInstalled = true;
  }

  document.addEventListener('click', function (event) {
    var target = event.target && event.target.closest ? event.target.closest('a[href^="/app"], a[href^="/?"], a[data-agent-action="open-app"], a.editorial-button') : null;
    if (!target) {
      return;
    }

    var destination;
    try {
      destination = new URL(target.href, window.location.origin);
    } catch {
      return;
    }

    var props = {
      site_id: 'browserbud.com',
      cta_id: target.dataset.testid || target.dataset.analyticsCta || target.dataset.agentAction || 'editorial_cta',
      source_path: window.location.pathname,
      target_path: destination.pathname,
    };

    try {
      if (window.posthog && typeof window.posthog.capture === 'function') {
        window.posthog.capture('cta_clicked', props);
      }
    } catch {
      // Ignore analytics errors.
    }

    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'cta_clicked', props);
      }
    } catch {
      // Ignore analytics errors.
    }
  });
})();
