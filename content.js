(() => {
  'use strict';

  // Single config object: inspect and update these selectors/patterns if CVS changes its DOM.
  const SELECTORS = {
    // URL matching
    allowedHostPattern: /(^|\.)cvs\.com$/i,
    allowedPathPatterns: [
      /^\/extracare(\/|$)/i,
      /^\/(deals|coupons|savings|loyalty)(\/|$)/i,
    ],
    loginUrlPatterns: [
      /\/account\/login/i,
      /\/sign-?in/i,
      /\/login/i,
      /\/auth\//i,
      /\/idp\//i,
    ],

    // Coupon buttons
    buttonCandidates:
      'button, [role="button"], a[role="button"], input[type="button"], input[type="submit"]',
    sendToCardPattern: /\bsend\s+to\s+card\b/i,
    alreadyClippedPattern:
      /\b(on\s+(your\s+)?card|sent\s+to\s+card|added\s+to\s+card|clipped)\b/i,
    alreadyClippedBadgeSelector: '.oncard-text, .sc-on-card',
    tabExcludeSelector: '[role="tab"], [role="tablist"], [class*="tabs-label" i]',

    // Load more / Show more buttons
    loadMoreSelectors: [
      'button[data-testid*="load-more" i]',
      'button[data-testid*="show-more" i]',
      'button[class*="load-more" i]',
      'button[class*="show-more" i]',
      'button[class*="view-more" i]',
    ],
    loadMoreTextPattern:
      /\b(load|show|view|see)\s+more(\s+(deals|coupons|offers|items))?\b/i,
    loadMoreExcludePattern:
      /\b(details?|terms?|info|exclusions?|stores?|products?|qualifying|about|faq)\b/i,

    // Stop condition: coupon limit banners
    limitBannerSelectors: [
      '[role="alert"]',
      '[role="status"]',
      '[aria-live="assertive"]',
      '[aria-live="polite"]',
      '[class*="alert" i]',
      '[class*="banner" i]',
      '[class*="toast" i]',
      '[class*="notification" i]',
      '[class*="limit" i]',
      '[role="dialog"]',
      '[role="alertdialog"]',
    ],
    limitTextPatterns: [
      /\bcoupon\s+limit\b/i,
      /\blimit\s+(has\s+been\s+)?(reached|exceeded)\b/i,
      /\bmax(imum)?\s+(number\s+of\s+)?(coupons?|offers?|deals?)\b/i,
      /\bcard\s+is\s+full\b/i,
      /\bcannot\s+(send|add|clip)\s+(any\s+)?more\b/i,
      /\btoo\s+many\s+(coupons?|offers?|requests?)\b/i,
      /\brate\s+limit\b/i,
    ],

    // Stop condition: login prompts / modals
    loginModalSelectors: [
      '[role="dialog"]',
      '[role="alertdialog"]',
      '[aria-modal="true"]',
      'form[action*="login" i]',
      'form[action*="signin" i]',
    ],
    loginPasswordInput: 'input[type="password"]',
    loginPromptPatterns: [
      /\bsign\s+in\s+to\s+(your\s+)?(cvs|extracare|account)\b/i,
      /\blog\s+in\s+to\s+(your\s+)?(cvs|extracare|account)\b/i,
      /\bsession\s+(has\s+)?expired\b/i,
      /\bplease\s+(sign|log)\s+in\b/i,
    ],

    // Stop condition: CAPTCHA / security checks
    captchaSelectors: [
      'iframe[src*="recaptcha" i]',
      'iframe[src*="hcaptcha" i]',
      'iframe[src*="turnstile" i]',
      'iframe[src*="captcha" i]',
      'iframe[src*="arkoselabs" i]',
      'iframe[src*="perimeterx" i]',
      'iframe[src*="datadome" i]',
      '[id*="captcha" i]',
      '[class*="captcha" i]',
      '.g-recaptcha',
      '.h-captcha',
      '.cf-turnstile',
      '#px-captcha',
    ],
    // Ignore passive invisible reCAPTCHA v3 badge so normal CVS pages do not false-positive
    captchaIgnoreSelector: '.grecaptcha-badge',
    captchaTextPatterns: [
      /\bverify\s+you\s+are\s+human\b/i,
      /\bpress\s+and\s+hold\b/i,
      /\bcomplete\s+the\s+captcha\b/i,
      /\bsecurity\s+(check|challenge|verification)\b/i,
      /\baccess\s+denied\b/i,
      /\bunusual\s+activity\b/i,
      /\brobot\s+or\s+human\b/i,
    ],

    // Stop condition: error modals
    errorModalSelectors: [
      '[role="dialog"]',
      '[role="alertdialog"]',
      '[aria-modal="true"]',
      '[class*="error-modal" i]',
      '[class*="modal" i][class*="error" i]',
    ],
    errorModalPatterns: [
      /\bsomething\s+went\s+wrong\b/i,
      /\bunable\s+to\s+(process|complete|send|add|clip)\b/i,
      /\btemporarily\s+unavailable\b/i,
      /\btry\s+again\s+later\b/i,
      /\btechnical\s+difficult(y|ies)\b/i,
      /\bservice\s+unavailable\b/i,
      /\b403\s+forbidden\b/i,
    ],

    // Stop condition: per-deal / transient error banners
    dealErrorSelectors: [
      '[role="alert"]',
      '[role="status"]',
      '[aria-live="assertive"]',
      '[aria-live="polite"]',
      '[class*="alert" i]',
      '[class*="banner" i]',
      '[class*="toast" i]',
      '[class*="notification" i]',
      '[class*="error" i]',
      '[role="dialog"]',
      '[role="alertdialog"]',
    ],
    dealErrorPatterns: [
      /fixing\s+an\s+issue\s+with\s+this\s+(deal|reward|offer|coupon)/i,
      /currently\s+fixing\s+an\s+issue/i,
      /issue\s+with\s+this\s+(deal|reward|offer|coupon)/i,
      /could\s+not\s+(be\s+)?(sent|added|clipped)/i,
    ],

    // Toast & timing (event-driven discovery + AIMD adaptive pacing)
    toastHostId: 'cvs-coupon-clipper-toast-host',

    // Adaptive AIMD pacing
    adaptiveInitialGapMs: 150,
    adaptiveMinGapMs: 80,
    adaptiveMaxGapMs: 2500,
    adaptiveJitterRatio: 0.25,
    adaptiveTightenStreak: 6,
    adaptiveTightenStepMs: 30,
    adaptiveBackoffMultiplier: 2,
    errorCooldownMs: 3000,
    maxConsecutiveErrors: 3,

    // Button state confirmation
    confirmTimeoutMs: 1500,
    confirmPollIntervalMs: 50,

    // Fast discovery (growth-triggered scroll jumps + MutationObserver on load-more)
    scrollStepRatio: 2.2,
    scrollStepWaitMs: 80,
    scrollGrowthSettleMs: 180,
    bottomSettleMs: 150,
    loadMoreMinWaitMs: 150,
    loadMoreQuietMs: 200,
    loadMoreMaxWaitMs: 1800,
    maxDiscoveryPasses: 20,
    maxScrollStepsPerPass: 60,
    maxLoadMoreClicks: 40,
  };

  // Toggle-to-stop guard for re-injections on subsequent toolbar clicks
  if (window.__cvsCouponClipper && window.__cvsCouponClipper.running) {
    window.__cvsCouponClipper.abort('Stopped by user.');
    return;
  }

  const runState = {
    running: true,
    aborted: false,
    abortReason: '',
    abortListeners: new Set(),
    abort(reason) {
      if (this.aborted) return;
      this.aborted = true;
      this.abortReason = reason || 'Stopped by user.';
      for (const fn of this.abortListeners) {
        try {
          fn();
        } catch {
          // Ignore listener cleanup errors
        }
      }
      this.abortListeners.clear();
    },
  };
  window.__cvsCouponClipper = runState;

  // --- Utilities ---

  function normalizeText(value) {
    return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
  }

  function randomInRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function jitteredGapMs(baseGapMs) {
    const jitter = Math.round(baseGapMs * SELECTORS.adaptiveJitterRatio);
    return Math.max(
      SELECTORS.adaptiveMinGapMs,
      randomInRange(baseGapMs - jitter, baseGapMs + jitter)
    );
  }

  function countOpenShadowRoots(root = document) {
    let count = 0;
    const walk = (node) => {
      if (!node || typeof node.querySelectorAll !== 'function') return;
      if (node.id === SELECTORS.toastHostId) return;
      let allElements;
      try {
        allElements = node.querySelectorAll('*');
      } catch {
        allElements = [];
      }
      for (const el of allElements) {
        if (el.id === SELECTORS.toastHostId) continue;
        if (el.shadowRoot) {
          count += 1;
          walk(el.shadowRoot);
        }
      }
    };
    walk(root);
    return count;
  }

  function waitForDomSettle({ minWaitMs, quietMs, maxWaitMs }) {
    if (runState.aborted) return Promise.resolve();
    if (typeof MutationObserver !== 'function') {
      return sleep(minWaitMs);
    }

    return new Promise((resolve) => {
      const start = Date.now();
      let lastMutationAt = start;
      let done = false;
      const observers = [];
      const observedRoots = new Set();

      const cleanup = () => {
        if (done) return;
        done = true;
        clearInterval(checkTimer);
        clearTimeout(maxTimer);
        runState.abortListeners.delete(onAbort);
        for (const obs of observers) {
          try {
            obs.disconnect();
          } catch {
            // Ignore disconnect errors
          }
        }
        resolve();
      };

      const onAbort = () => cleanup();
      runState.abortListeners.add(onAbort);

      const attachTo = (target) => {
        if (!target || observedRoots.has(target)) return;
        observedRoots.add(target);
        try {
          const obs = new MutationObserver((records) => {
            for (const rec of records) {
              if (!isInsideToast(rec.target)) {
                lastMutationAt = Date.now();
                break;
              }
            }
          });
          obs.observe(target, { childList: true, subtree: true });
          observers.push(obs);
        } catch {
          // Ignore unobservable nodes
        }
      };

      attachTo(document.body || document.documentElement);
      const walkShadow = (node) => {
        if (!node || typeof node.querySelectorAll !== 'function') return;
        if (node.id === SELECTORS.toastHostId) return;
        let allElements;
        try {
          allElements = node.querySelectorAll('*');
        } catch {
          allElements = [];
        }
        for (const el of allElements) {
          if (el.id === SELECTORS.toastHostId) continue;
          if (el.shadowRoot) {
            attachTo(el.shadowRoot);
            walkShadow(el.shadowRoot);
          }
        }
      };
      walkShadow(document);

      const check = () => {
        if (done || runState.aborted) {
          cleanup();
          return;
        }
        const now = Date.now();
        if (now - start >= minWaitMs && now - lastMutationAt >= quietMs) {
          cleanup();
        }
      };

      const checkTimer = setInterval(check, 40);
      const maxTimer = setTimeout(cleanup, maxWaitMs);
    });
  }

  function waitForButtonConfirmation(btn) {
    const start = Date.now();
    if (didButtonClip(btn)) {
      return Promise.resolve({
        confirmed: true,
        confirmMs: 0,
        stoppedCondition: null,
      });
    }

    return new Promise((resolve) => {
      let done = false;
      let lastStopCheckAt = start;
      let pollTimer = null;
      let observer = null;

      const finishWait = (confirmed, stoppedCondition) => {
        if (done) return;
        done = true;
        if (pollTimer !== null) clearTimeout(pollTimer);
        runState.abortListeners.delete(onAbort);
        if (observer) {
          try {
            observer.disconnect();
          } catch {
            // Ignore disconnect errors
          }
        }
        resolve({
          confirmed,
          confirmMs: Date.now() - start,
          stoppedCondition: stoppedCondition || null,
        });
      };

      const onAbort = () => finishWait(false, null);
      runState.abortListeners.add(onAbort);

      const evaluate = (forceStopCheck = false) => {
        if (done) return;
        if (runState.aborted) {
          finishWait(false, null);
          return;
        }
        if (didButtonClip(btn)) {
          finishWait(true, null);
          return;
        }
        const now = Date.now();
        if (forceStopCheck || now - lastStopCheckAt >= 200) {
          lastStopCheckAt = now;
          const stop = detectStopCondition();
          if (stop) {
            finishWait(false, stop);
            return;
          }
        }
        if (now - start >= SELECTORS.confirmTimeoutMs) {
          const stop = detectStopCondition();
          finishWait(didButtonClip(btn), stop);
          return;
        }
        pollTimer = setTimeout(() => evaluate(false), SELECTORS.confirmPollIntervalMs);
      };

      if (typeof MutationObserver === 'function') {
        try {
          observer = new MutationObserver(() => {
            if (done || runState.aborted) return;
            if (didButtonClip(btn)) {
              finishWait(true, null);
            }
          });
          observer.observe(btn, {
            attributes: true,
            characterData: true,
            childList: true,
            subtree: true,
          });
          if (btn.parentNode && !isInsideToast(btn.parentNode)) {
            observer.observe(btn.parentNode, {
              attributes: true,
              characterData: true,
              childList: true,
              subtree: true,
            });
          }
        } catch {
          observer = null;
        }
      }

      pollTimer = setTimeout(() => evaluate(false), SELECTORS.confirmPollIntervalMs);
    });
  }

  function didButtonClip(btn) {
    return !btn.isConnected || !isSendToCardButton(btn);
  }

  function hasVisibleDealErrorBanner() {
    for (const el of queryAllDeep(SELECTORS.dealErrorSelectors)) {
      const text = normalizeText(el.textContent || '');
      if (!matchesAnyPattern(text, SELECTORS.dealErrorPatterns)) continue;
      if (isElementVisible(el)) return true;
    }
    return false;
  }

  function sleep(ms) {
    if (runState.aborted || ms <= 0) return Promise.resolve();
    return new Promise((resolve) => {
      const onAbort = () => {
        clearTimeout(timer);
        runState.abortListeners.delete(onAbort);
        resolve();
      };
      const timer = setTimeout(() => {
        runState.abortListeners.delete(onAbort);
        resolve();
      }, ms);
      runState.abortListeners.add(onAbort);
    });
  }

  function isInsideToast(el) {
    if (!el) return false;
    let node = el;
    while (node) {
      if (node.id === SELECTORS.toastHostId) return true;
      if (node.parentNode) {
        node = node.parentNode;
      } else if (node.host) {
        node = node.host;
      } else {
        break;
      }
    }
    return false;
  }

  function isHiddenByAncestor(el) {
    let node = el;
    while (node && node.nodeType === 1) {
      if (node.id === SELECTORS.toastHostId) return true;
      if (node.hasAttribute && node.hasAttribute('hidden')) return true;
      if (node.getAttribute && node.getAttribute('aria-hidden') === 'true') {
        return true;
      }
      node = node.parentElement || (node.getRootNode && node.getRootNode().host) || null;
    }
    return false;
  }

  let cachedRoots = null;
  let cachedRootsAt = 0;
  const ROOT_CACHE_TTL_MS = 400;

  function getSearchRoots(forceRefresh = false) {
    const now = Date.now();
    if (!forceRefresh && cachedRoots && now - cachedRootsAt < ROOT_CACHE_TTL_MS) {
      return cachedRoots;
    }

    const roots = [document];
    const seen = new Set(roots);

    const walk = (node) => {
      if (!node || typeof node.querySelectorAll !== 'function') return;
      if (node.id === SELECTORS.toastHostId) return;
      let allElements;
      try {
        allElements = node.querySelectorAll('*');
      } catch {
        allElements = [];
      }
      for (const el of allElements) {
        if (el.id === SELECTORS.toastHostId) continue;
        if (el.shadowRoot && !seen.has(el.shadowRoot)) {
          seen.add(el.shadowRoot);
          roots.push(el.shadowRoot);
          walk(el.shadowRoot);
        }
      }
    };

    walk(document);
    cachedRoots = roots;
    cachedRootsAt = now;
    return roots;
  }

  function queryAllDeep(selector, root = document) {
    const results = [];
    const seen = new Set();
    const isArray = Array.isArray(selector);
    const combined = isArray ? selector.join(', ') : selector;
    const roots = root === document ? getSearchRoots(false) : [root];

    for (const r of roots) {
      if (!r || typeof r.querySelectorAll !== 'function') continue;
      if (r.id === SELECTORS.toastHostId) continue;

      let matches;
      try {
        matches = r.querySelectorAll(combined);
      } catch {
        if (isArray) {
          matches = [];
          for (const sel of selector) {
            try {
              for (const m of r.querySelectorAll(sel)) matches.push(m);
            } catch {
              // Ignore unsupported selector
            }
          }
        } else {
          matches = [];
        }
      }

      for (const el of matches) {
        if (!seen.has(el) && !isInsideToast(el)) {
          seen.add(el);
          results.push(el);
        }
      }
    }

    return results;
  }

  function isElementVisible(el) {
    if (!el || el.nodeType !== 1 || !el.isConnected) return false;
    if (isInsideToast(el)) return false;

    const rect = el.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return false;

    const style = window.getComputedStyle(el);
    if (!style) return false;
    if (style.display === 'none') return false;
    if (style.visibility === 'hidden' || style.visibility === 'collapse') return false;
    const opacity = parseFloat(style.opacity);
    if (!Number.isNaN(opacity) && opacity <= 0) return false;

    if (isHiddenByAncestor(el)) return false;
    return true;
  }

  function getButtonLabel(el) {
    const tag = (el.tagName || '').toUpperCase();
    const textSource = tag === 'INPUT' ? el.value || '' : el.textContent || '';
    const text = normalizeText(textSource);
    const ariaLabel = normalizeText(
      el.getAttribute ? el.getAttribute('aria-label') || '' : ''
    );
    const combined = normalizeText(`${text} ${ariaLabel}`);
    return { text, ariaLabel, combined };
  }

  function isButtonDisabled(el) {
    if (!el) return true;
    if (el.disabled === true) return true;
    if (el.getAttribute) {
      if (el.getAttribute('aria-disabled') === 'true') return true;
      if (el.getAttribute('aria-pressed') === 'true') return true;
    }
    return false;
  }

  function isInsideTabControl(el) {
    if (!el || el.nodeType !== 1) return false;
    if (typeof el.closest === 'function' && el.closest(SELECTORS.tabExcludeSelector)) {
      return true;
    }
    if (typeof el.querySelector === 'function') {
      try {
        if (el.querySelector('[class*="tabs-label" i]')) return true;
      } catch {
        // Ignore invalid selector errors
      }
    }
    return false;
  }

  function isAlreadyClippedButton(el) {
    if (!isElementVisible(el)) return false;
    if (isInsideTabControl(el)) return false;
    const { text, ariaLabel } = getButtonLabel(el);
    return (
      SELECTORS.alreadyClippedPattern.test(text) ||
      SELECTORS.alreadyClippedPattern.test(ariaLabel)
    );
  }

  function isSendToCardButton(el) {
    if (isButtonDisabled(el)) return false;
    const { text, ariaLabel } = getButtonLabel(el);
    if (
      !SELECTORS.sendToCardPattern.test(text) &&
      !SELECTORS.sendToCardPattern.test(ariaLabel)
    ) {
      return false;
    }
    if (
      SELECTORS.alreadyClippedPattern.test(text) ||
      SELECTORS.alreadyClippedPattern.test(ariaLabel)
    ) {
      return false;
    }
    if (isInsideTabControl(el)) return false;
    return isElementVisible(el);
  }

  function findVisibleSendToCardButtons() {
    return queryAllDeep(SELECTORS.buttonCandidates).filter(isSendToCardButton);
  }

  function countAlreadyClippedButtons() {
    const badges = queryAllDeep(SELECTORS.alreadyClippedBadgeSelector).filter((el) => {
      const { text, ariaLabel } = getButtonLabel(el);
      if (
        !SELECTORS.alreadyClippedPattern.test(text) &&
        !SELECTORS.alreadyClippedPattern.test(ariaLabel)
      ) {
        return false;
      }
      if (isInsideTabControl(el)) return false;
      return isElementVisible(el);
    });

    if (badges.length > 0) {
      const badgeSet = new Set(badges);
      let uniqueCount = 0;
      for (const el of badges) {
        let hasMatchedAncestor = false;
        let p = el.parentElement;
        while (p) {
          if (badgeSet.has(p)) {
            hasMatchedAncestor = true;
            break;
          }
          p = p.parentElement;
        }
        if (!hasMatchedAncestor) uniqueCount += 1;
      }
      return uniqueCount;
    }

    return queryAllDeep(SELECTORS.buttonCandidates).filter(isAlreadyClippedButton)
      .length;
  }

  function findVisibleLoadMoreButtons() {
    const combined = new Set();
    for (const el of queryAllDeep(SELECTORS.loadMoreSelectors)) {
      combined.add(el);
    }
    for (const el of queryAllDeep(SELECTORS.buttonCandidates)) {
      combined.add(el);
    }

    const result = [];
    for (const el of combined) {
      if (isButtonDisabled(el)) continue;
      const { text, ariaLabel, combined: fullLabel } = getButtonLabel(el);
      if (!fullLabel) continue;
      if (
        SELECTORS.sendToCardPattern.test(text) ||
        SELECTORS.sendToCardPattern.test(ariaLabel)
      ) {
        continue;
      }
      if (SELECTORS.loadMoreExcludePattern.test(fullLabel)) continue;
      if (!SELECTORS.loadMoreTextPattern.test(fullLabel)) continue;
      if (isElementVisible(el)) {
        result.push(el);
      }
    }
    return result;
  }

  function matchesAnyPattern(text, patterns) {
    if (!text) return false;
    for (const pattern of patterns) {
      if (pattern.test(text)) return true;
    }
    return false;
  }

  function isInsideIgnoredCaptcha(el) {
    if (!SELECTORS.captchaIgnoreSelector) return false;
    if (typeof el.closest === 'function' && el.closest(SELECTORS.captchaIgnoreSelector)) {
      return true;
    }
    return false;
  }

  function detectStopCondition() {
    const href = String(window.location.href || '');

    // 1. Login redirect URL
    if (matchesAnyPattern(href, SELECTORS.loginUrlPatterns)) {
      return {
        code: 'login',
        message: 'Login redirect detected. Please sign in to CVS ExtraCare.',
      };
    }

    // 2. Visible CAPTCHA / anti-bot challenge
    for (const el of queryAllDeep(SELECTORS.captchaSelectors)) {
      if (isInsideIgnoredCaptcha(el)) continue;
      if (!isElementVisible(el)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width >= 40 && rect.height >= 30) {
        return {
          code: 'captcha',
          message: 'CAPTCHA or security check detected. Stopped cleanly.',
        };
      }
    }

    const overlaySelectors = '[role="dialog"], [role="alertdialog"], [aria-modal="true"]';
    for (const el of queryAllDeep(overlaySelectors)) {
      const text = normalizeText(el.textContent || '');
      if (!matchesAnyPattern(text, SELECTORS.captchaTextPatterns)) continue;
      if (isElementVisible(el)) {
        return {
          code: 'captcha',
          message: 'CAPTCHA or security check detected. Stopped cleanly.',
        };
      }
    }

    // 3. Visible login prompt / password field
    for (const el of queryAllDeep(SELECTORS.loginPasswordInput)) {
      if (isElementVisible(el)) {
        return {
          code: 'login',
          message: 'Login prompt detected. Please sign in to CVS ExtraCare.',
        };
      }
    }
    for (const el of queryAllDeep(SELECTORS.loginModalSelectors)) {
      const text = normalizeText(el.textContent || '');
      if (!matchesAnyPattern(text, SELECTORS.loginPromptPatterns)) continue;
      if (isElementVisible(el)) {
        return {
          code: 'login',
          message: 'Login prompt detected. Please sign in to CVS ExtraCare.',
        };
      }
    }

    // 4. Coupon limit banner
    for (const el of queryAllDeep(SELECTORS.limitBannerSelectors)) {
      const text = normalizeText(el.textContent || '');
      if (!matchesAnyPattern(text, SELECTORS.limitTextPatterns)) continue;
      if (isElementVisible(el)) {
        return {
          code: 'limit',
          message: 'CVS coupon limit reached. Stopped cleanly.',
        };
      }
    }

    // 5. Error modal
    for (const el of queryAllDeep(SELECTORS.errorModalSelectors)) {
      const text = normalizeText(el.textContent || '');
      if (!matchesAnyPattern(text, SELECTORS.errorModalPatterns)) continue;
      if (isElementVisible(el)) {
        return {
          code: 'error',
          message: 'CVS error modal detected. Stopped cleanly.',
        };
      }
    }

    return null;
  }

  function isElementInViewport(el) {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    const vw = window.innerWidth || document.documentElement.clientWidth || 0;
    return rect.top >= 0 && rect.left >= 0 && rect.bottom <= vh && rect.right <= vw;
  }

  // --- Floating Shadow DOM Toast ---

  function createToast() {
    let host = document.getElementById(SELECTORS.toastHostId);
    if (host) {
      host.remove();
    }

    host = document.createElement('div');
    host.id = SELECTORS.toastHostId;
    host.style.cssText =
      'position:fixed;bottom:20px;right:20px;z-index:2147483647;margin:0;padding:0;border:0;background:transparent;';

    const shadow = host.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = `
      :host {
        all: initial;
      }
      .card {
        box-sizing: border-box;
        width: 320px;
        max-width: calc(100vw - 32px);
        background: #18181b;
        color: #f4f4f5;
        border: 1px solid #3f3f46;
        border-radius: 10px;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 13px;
        line-height: 1.4;
        padding: 12px 14px;
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 6px;
      }
      .title-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .dot {
        width: 9px;
        height: 9px;
        border-radius: 999px;
        background: #3b82f6;
        flex-shrink: 0;
      }
      .dot.done { background: #22c55e; }
      .dot.warn { background: #f59e0b; }
      .dot.error { background: #ef4444; }
      .title {
        font-size: 13px;
        font-weight: 600;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .btn {
        appearance: none;
        border: 1px solid #52525b;
        background: #27272a;
        color: #f4f4f5;
        border-radius: 6px;
        font-family: inherit;
        font-size: 11px;
        font-weight: 600;
        padding: 3px 8px;
        cursor: pointer;
        line-height: 1.2;
      }
      .btn:hover {
        background: #3f3f46;
      }
      .btn.stop {
        border-color: #991b1b;
        background: #7f1d1d;
        color: #fecaca;
      }
      .btn.stop:hover {
        background: #991b1b;
      }
      .btn.close {
        padding: 2px 7px;
        font-size: 14px;
      }
      .hidden {
        display: none;
      }
      .status {
        color: #d4d4d8;
        font-size: 12px;
        margin-bottom: 8px;
      }
      .progress-track {
        width: 100%;
        height: 6px;
        background: #27272a;
        border-radius: 999px;
        overflow: hidden;
        margin-bottom: 10px;
      }
      .progress-fill {
        height: 100%;
        width: 0%;
        background: #cc0000;
        border-radius: 999px;
        transition: width 150ms ease;
      }
      .progress-fill.done { background: #22c55e; }
      .progress-fill.warn { background: #f59e0b; }
      .progress-fill.error { background: #ef4444; }
      .stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        text-align: center;
      }
      .stat {
        background: #27272a;
        border-radius: 6px;
        padding: 5px 4px;
      }
      .stat-value {
        display: block;
        font-size: 15px;
        font-weight: 700;
        color: #ffffff;
        font-variant-numeric: tabular-nums;
      }
      .stat-label {
        display: block;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: #a1a1aa;
      }
      .summary {
        margin-top: 8px;
        padding-top: 7px;
        border-top: 1px solid #3f3f46;
        font-size: 11px;
        color: #a1a1aa;
      }
    `;

    const card = document.createElement('div');
    card.className = 'card';
    card.setAttribute('role', 'status');
    card.setAttribute('aria-live', 'polite');

    const header = document.createElement('div');
    header.className = 'header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'title-wrap';

    const dot = document.createElement('span');
    dot.className = 'dot';

    const title = document.createElement('span');
    title.className = 'title';
    title.textContent = 'ExtraClip for CVS Coupons';

    titleWrap.appendChild(dot);
    titleWrap.appendChild(title);

    const actions = document.createElement('div');
    actions.className = 'actions';

    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.className = 'btn stop';
    stopBtn.textContent = 'Stop';
    stopBtn.addEventListener('click', () => {
      runState.abort('Stopped by user.');
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn close hidden';
    closeBtn.setAttribute('aria-label', 'Close status toast');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => {
      host.remove();
    });

    actions.appendChild(stopBtn);
    actions.appendChild(closeBtn);
    header.appendChild(titleWrap);
    header.appendChild(actions);

    const statusEl = document.createElement('div');
    statusEl.className = 'status';
    statusEl.textContent = 'Initializing...';

    const progressTrack = document.createElement('div');
    progressTrack.className = 'progress-track';
    const progressFill = document.createElement('div');
    progressFill.className = 'progress-fill';
    progressTrack.appendChild(progressFill);

    const stats = document.createElement('div');
    stats.className = 'stats';

    const makeStat = (label) => {
      const box = document.createElement('div');
      box.className = 'stat';
      const val = document.createElement('span');
      val.className = 'stat-value';
      val.textContent = '0';
      const lbl = document.createElement('span');
      lbl.className = 'stat-label';
      lbl.textContent = label;
      box.appendChild(val);
      box.appendChild(lbl);
      return { box, val };
    };

    const clippedStat = makeStat('Clipped');
    const remainingStat = makeStat('Remaining');
    const failedStat = makeStat('Failed');

    stats.appendChild(clippedStat.box);
    stats.appendChild(remainingStat.box);
    stats.appendChild(failedStat.box);

    const summaryEl = document.createElement('div');
    summaryEl.className = 'summary hidden';

    card.appendChild(header);
    card.appendChild(statusEl);
    card.appendChild(progressTrack);
    card.appendChild(stats);
    card.appendChild(summaryEl);

    shadow.appendChild(style);
    shadow.appendChild(card);

    const root = document.documentElement || document.body;
    root.appendChild(host);

    let pendingState = null;
    let rafScheduled = false;

    const flush = () => {
      rafScheduled = false;
      if (!pendingState) return;
      const s = pendingState;
      pendingState = null;

      if (typeof s.status === 'string') {
        statusEl.textContent = s.status;
      }
      if (typeof s.clipped === 'number') {
        clippedStat.val.textContent = String(s.clipped);
      }
      if (typeof s.remaining === 'number') {
        remainingStat.val.textContent = String(Math.max(0, s.remaining));
      }
      if (typeof s.failed === 'number') {
        failedStat.val.textContent = String(s.failed);
      }

      if (typeof s.progress === 'number') {
        const pct = Math.max(0, Math.min(100, s.progress));
        progressFill.style.width = `${pct}%`;
      }

      if (s.tone) {
        dot.className = `dot ${s.tone === 'running' ? '' : s.tone}`.trim();
        progressFill.className =
          `progress-fill ${s.tone === 'running' ? '' : s.tone}`.trim();
      }

      if (s.finished) {
        stopBtn.classList.add('hidden');
        closeBtn.classList.remove('hidden');
      } else {
        stopBtn.classList.remove('hidden');
        closeBtn.classList.add('hidden');
      }

      if (s.summary) {
        summaryEl.textContent = s.summary;
        summaryEl.classList.remove('hidden');
      }
    };

    const update = (next) => {
      pendingState = { ...(pendingState || {}), ...next };
      if (!rafScheduled) {
        rafScheduled = true;
        if (typeof window.requestAnimationFrame === 'function') {
          window.requestAnimationFrame(flush);
        } else {
          flush();
        }
      }
    };

    return { update, host };
  }

  // --- Main Execution ---

  async function run() {
    const startTime = Date.now();
    const toast = createToast();

    let clipped = 0;
    let remaining = 0;
    let failed = 0;
    let currentGapMs = SELECTORS.adaptiveInitialGapMs;

    const metrics = {
      discoveryMs: 0,
      scrollSteps: 0,
      loadMoreClicks: 0,
      couponsAddedByScroll: 0,
      couponsAddedByLoadMore: 0,
      shadowRootCount: 0,
      alreadyOnCard: 0,
      dealErrors: 0,
      backoffCount: 0,
      confirmTimesMs: [],
      minGapMs: SELECTORS.adaptiveInitialGapMs,
      maxGapMs: SELECTORS.adaptiveInitialGapMs,
    };

    const elapsedSeconds = () => ((Date.now() - startTime) / 1000).toFixed(1);

    const computeProgress = () => {
      const total = clipped + remaining;
      if (total <= 0) return 0;
      return Math.round((clipped / total) * 100);
    };

    const buildBenchmarkReport = (tone, statusText) => {
      const times = metrics.confirmTimesMs;
      const avgConfirmMs =
        times.length > 0
          ? Math.round(times.reduce((sum, t) => sum + t, 0) / times.length)
          : null;
      const minConfirmMs = times.length > 0 ? Math.min(...times) : null;
      const maxConfirmMs = times.length > 0 ? Math.max(...times) : null;

      return {
        url: String(window.location.href || ''),
        outcome: tone,
        status: statusText,
        totalSec: Number(elapsedSeconds()),
        discovery: {
          durationMs: metrics.discoveryMs,
          scrollSteps: metrics.scrollSteps,
          loadMoreClicks: metrics.loadMoreClicks,
          couponsAddedByScroll: metrics.couponsAddedByScroll,
          couponsAddedByLoadMore: metrics.couponsAddedByLoadMore,
          shadowRootCount: metrics.shadowRootCount,
        },
        clipping: {
          clipped,
          remaining,
          failed,
          alreadyOnCard: metrics.alreadyOnCard,
          dealErrors: metrics.dealErrors,
          backoffCount: metrics.backoffCount,
          avgConfirmMs,
          minConfirmMs,
          maxConfirmMs,
          finalGapMs: currentGapMs,
          minGapMs: metrics.minGapMs,
          maxGapMs: metrics.maxGapMs,
        },
      };
    };

    const finish = (tone, statusText, summaryText) => {
      const report = buildBenchmarkReport(tone, statusText);
      window.__cvsCouponClipperLastReport = report;
      try {
        console.info('[ExtraClip for CVS Coupons] Run benchmark:', report);
      } catch {
        // Ignore console errors
      }

      const avg = report.clipping.avgConfirmMs;
      const timingNote =
        avg !== null
          ? ` (avg ${avg}ms confirm, pace ${currentGapMs}ms)`
          : metrics.discoveryMs > 0
            ? ` (scan ${(metrics.discoveryMs / 1000).toFixed(1)}s, ${metrics.scrollSteps} scrolls, ${metrics.loadMoreClicks} load-more)`
            : '';

      const summary =
        summaryText ||
        `Done in ${elapsedSeconds()}s: ${clipped} clipped, ${remaining} remaining, ${failed} failed${timingNote}.`;
      toast.update({
        tone,
        status: statusText,
        clipped,
        remaining,
        failed,
        progress: tone === 'done' ? 100 : computeProgress(),
        finished: true,
        summary,
      });
    };

    try {
      toast.update({
        tone: 'running',
        status: 'Checking page...',
        clipped: 0,
        remaining: 0,
        failed: 0,
        progress: 0,
        finished: false,
      });

      // Validate URL first (login redirect gets a specific message)
      const href = String(window.location.href || '');
      if (matchesAnyPattern(href, SELECTORS.loginUrlPatterns)) {
        finish(
          'error',
          'Login redirect detected. Please sign in to CVS ExtraCare.',
          'Stopped before making any clicks.'
        );
        return;
      }

      const hostname = String(window.location.hostname || '');
      const pathname = String(window.location.pathname || '');
      const isAllowedHost = SELECTORS.allowedHostPattern.test(hostname);
      const isAllowedPath = SELECTORS.allowedPathPatterns.some((p) =>
        p.test(pathname)
      );

      if (!isAllowedHost || !isAllowedPath) {
        finish(
          'warn',
          'Open https://www.cvs.com/extracare/home/ (or a CVS ExtraCare deals/coupons page) first.',
          'No scrolling or clicking was performed on this page.'
        );
        return;
      }

      const initialStop = detectStopCondition();
      if (initialStop) {
        finish(
          initialStop.code === 'limit' ? 'warn' : 'error',
          initialStop.message,
          `Stopped after ${elapsedSeconds()}s before clipping any coupons.`
        );
        return;
      }

      // Phase 1: Fast discovery (instant jump scroll + cached shadow roots + "Load more")
      const discoveryStart = Date.now();
      let stoppedCondition = null;

      getSearchRoots(true);

      const tryClickVisibleLoadMore = async () => {
        const loadMoreButtons = findVisibleLoadMoreButtons();
        if (
          loadMoreButtons.length === 0 ||
          metrics.loadMoreClicks >= SELECTORS.maxLoadMoreClicks
        ) {
          return false;
        }
        const btn = loadMoreButtons[0];
        if (typeof btn.scrollIntoView === 'function') {
          btn.scrollIntoView({ behavior: 'instant', block: 'center' });
          await sleep(40);
          if (runState.aborted) return false;
          stoppedCondition = detectStopCondition();
          if (stoppedCondition) return false;
        }
        if (!isElementVisible(btn) || isButtonDisabled(btn)) {
          return false;
        }
        const beforeSend = findVisibleSendToCardButtons().length;
        try {
          btn.click();
          metrics.loadMoreClicks += 1;
          toast.update({
            tone: 'running',
            status: `Loading more coupons (${metrics.loadMoreClicks})...`,
            remaining: beforeSend,
            failed,
          });
          await waitForDomSettle({
            minWaitMs: SELECTORS.loadMoreMinWaitMs,
            quietMs: SELECTORS.loadMoreQuietMs,
            maxWaitMs: SELECTORS.loadMoreMaxWaitMs,
          });
          getSearchRoots(true);
          const afterSend = findVisibleSendToCardButtons().length;
          if (afterSend > beforeSend) {
            metrics.couponsAddedByLoadMore += afterSend - beforeSend;
          }
          return true;
        } catch {
          return false;
        }
      };

      toast.update({
        tone: 'running',
        status: 'Scanning page & loading coupons...',
        remaining: findVisibleSendToCardButtons().length,
        failed,
      });

      for (let pass = 0; pass < SELECTORS.maxDiscoveryPasses; pass++) {
        if (runState.aborted) break;

        const startHeight = document.documentElement
          ? document.documentElement.scrollHeight
          : 0;
        const startSendCount = findVisibleSendToCardButtons().length;
        let clickedLoadMoreThisPass = false;

        // If "Load more" is already visible before scrolling, click it directly
        if (await tryClickVisibleLoadMore()) {
          clickedLoadMoreThisPass = true;
        }
        if (runState.aborted || stoppedCondition) break;

        for (let step = 0; step < SELECTORS.maxScrollStepsPerPass; step++) {
          if (runState.aborted) break;

          const vh = window.innerHeight || document.documentElement.clientHeight || 800;
          const scrollStep = Math.max(600, Math.round(vh * SELECTORS.scrollStepRatio));
          const beforeHeight = document.documentElement
            ? document.documentElement.scrollHeight
            : 0;
          const beforeScrollSend = findVisibleSendToCardButtons().length;

          if (typeof window.scrollBy === 'function') {
            window.scrollBy({ top: scrollStep, behavior: 'instant' });
          }
          metrics.scrollSteps += 1;

          await sleep(SELECTORS.scrollStepWaitMs);
          if (runState.aborted) break;

          const afterHeight = document.documentElement
            ? document.documentElement.scrollHeight
            : 0;
          if (afterHeight > beforeHeight) {
            await sleep(SELECTORS.scrollGrowthSettleMs);
            if (runState.aborted) break;
            getSearchRoots(true);
          }

          const afterScrollSend = findVisibleSendToCardButtons().length;
          if (afterScrollSend > beforeScrollSend) {
            metrics.couponsAddedByScroll += afterScrollSend - beforeScrollSend;
          }

          stoppedCondition = detectStopCondition();
          if (stoppedCondition) break;

          if (await tryClickVisibleLoadMore()) {
            clickedLoadMoreThisPass = true;
            if (runState.aborted || stoppedCondition) break;
          }

          const currentScrollY = window.scrollY || window.pageYOffset || 0;
          const scrollHeight = document.documentElement
            ? document.documentElement.scrollHeight
            : 0;
          if (currentScrollY + vh >= scrollHeight - 40) {
            break;
          }
        }

        if (runState.aborted || stoppedCondition) break;

        // Settle briefly at the bottom for any lazy-loaded coupons
        await sleep(SELECTORS.bottomSettleMs);
        if (runState.aborted) break;
        getSearchRoots(true);
        stoppedCondition = detectStopCondition();
        if (stoppedCondition) break;

        const endHeight = document.documentElement
          ? document.documentElement.scrollHeight
          : 0;
        const endSendCount = findVisibleSendToCardButtons().length;

        toast.update({
          tone: 'running',
          status: `Scanning page & loading coupons (${endSendCount} found)...`,
          remaining: endSendCount,
          failed,
        });

        if (
          !clickedLoadMoreThisPass &&
          endHeight <= startHeight &&
          endSendCount <= startSendCount
        ) {
          break;
        }
      }

      metrics.discoveryMs = Date.now() - discoveryStart;
      metrics.shadowRootCount = Math.max(0, getSearchRoots(true).length - 1);
      metrics.alreadyOnCard = countAlreadyClippedButtons();

      if (runState.aborted) {
        remaining = findVisibleSendToCardButtons().length;
        finish('warn', runState.abortReason || 'Stopped by user.');
        return;
      }

      if (stoppedCondition) {
        remaining = findVisibleSendToCardButtons().length;
        finish(
          stoppedCondition.code === 'limit' ? 'warn' : 'error',
          stoppedCondition.message
        );
        return;
      }

      // Jump back to top before clipping
      if (typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      await sleep(80);

      if (runState.aborted) {
        remaining = findVisibleSendToCardButtons().length;
        finish('warn', runState.abortReason || 'Stopped by user.');
        return;
      }

      // Phase 2: Confirmation-driven AIMD clipping
      const attempted = new WeakSet();
      let consecutiveErrors = 0;
      let cleanStreak = 0;

      const getUnattemptedQueue = () =>
        findVisibleSendToCardButtons().filter((btn) => !attempted.has(btn));

      let queue = getUnattemptedQueue();
      remaining = queue.length;

      if (remaining === 0) {
        finish(
          'done',
          "No unclipped 'Send to card' coupons found.",
          `Finished in ${elapsedSeconds()}s: 0 clipped, 0 remaining, ${failed} failed (scan ${(metrics.discoveryMs / 1000).toFixed(1)}s, ${metrics.scrollSteps} scrolls, ${metrics.loadMoreClicks} load-more).`
        );
        return;
      }

      let rescansLeft = 1;
      while (queue.length > 0 && !runState.aborted && !stoppedCondition) {
        for (const btn of queue) {
          if (runState.aborted) break;

          stoppedCondition = detectStopCondition();
          if (stoppedCondition) break;

          if (attempted.has(btn)) continue;
          attempted.add(btn);

          if (!btn.isConnected || !isSendToCardButton(btn)) {
            failed += 1;
            remaining = getUnattemptedQueue().length;
            toast.update({
              tone: 'running',
              status: `Clipping coupons (${currentGapMs}ms pace)...`,
              clipped,
              remaining,
              failed,
              progress: computeProgress(),
            });
            continue;
          }

          if (!isElementInViewport(btn) && typeof btn.scrollIntoView === 'function') {
            btn.scrollIntoView({ behavior: 'auto', block: 'center' });
            await sleep(40);
            if (runState.aborted) break;
            stoppedCondition = detectStopCondition();
            if (stoppedCondition) break;
          }

          if (!btn.isConnected || !isSendToCardButton(btn)) {
            failed += 1;
            remaining = getUnattemptedQueue().length;
            toast.update({
              tone: 'running',
              status: `Clipping coupons (${currentGapMs}ms pace)...`,
              clipped,
              remaining,
              failed,
              progress: computeProgress(),
            });
            continue;
          }

          let clickedOk = false;
          try {
            btn.click();
            clickedOk = true;
          } catch {
            failed += 1;
          }

          if (!clickedOk) {
            remaining = getUnattemptedQueue().length;
            toast.update({
              tone: 'running',
              status: `Clipping coupons (${currentGapMs}ms pace)...`,
              clipped,
              remaining,
              failed,
              progress: computeProgress(),
            });
            continue;
          }

          remaining = getUnattemptedQueue().length;
          toast.update({
            tone: 'running',
            status: `Clipping coupons (${currentGapMs}ms pace)...`,
            clipped,
            remaining,
            failed,
            progress: computeProgress(),
          });

          // Wait for actual DOM confirmation (MutationObserver + fast polling)
          const confirmResult = await waitForButtonConfirmation(btn);
          if (runState.aborted) break;
          if (confirmResult.stoppedCondition) {
            stoppedCondition = confirmResult.stoppedCondition;
            break;
          }

          if (confirmResult.confirmed) {
            metrics.confirmTimesMs.push(confirmResult.confirmMs);
            clipped += 1;
            consecutiveErrors = 0;
            cleanStreak += 1;

            if (cleanStreak >= SELECTORS.adaptiveTightenStreak) {
              currentGapMs = Math.max(
                SELECTORS.adaptiveMinGapMs,
                currentGapMs - SELECTORS.adaptiveTightenStepMs
              );
              cleanStreak = 0;
            }
            metrics.minGapMs = Math.min(metrics.minGapMs, currentGapMs);
            metrics.maxGapMs = Math.max(metrics.maxGapMs, currentGapMs);

            remaining = getUnattemptedQueue().length;
            toast.update({
              tone: 'running',
              status: `Clipping coupons (${currentGapMs}ms pace)...`,
              clipped,
              remaining,
              failed,
              progress: computeProgress(),
            });

            if (remaining > 0) {
              await sleep(jitteredGapMs(currentGapMs));
              if (runState.aborted) break;
              stoppedCondition = detectStopCondition();
              if (stoppedCondition) break;
            }
          } else {
            failed += 1;
            consecutiveErrors += 1;
            cleanStreak = 0;
            metrics.dealErrors += 1;
            metrics.backoffCount += 1;

            const sawDealError = hasVisibleDealErrorBanner();
            currentGapMs = Math.min(
              SELECTORS.adaptiveMaxGapMs,
              Math.max(400, Math.round(currentGapMs * SELECTORS.adaptiveBackoffMultiplier))
            );
            metrics.maxGapMs = Math.max(metrics.maxGapMs, currentGapMs);
            remaining = getUnattemptedQueue().length;

            if (consecutiveErrors >= SELECTORS.maxConsecutiveErrors) {
              stoppedCondition = {
                code: 'deal_error',
                message: sawDealError
                  ? `Stopped after ${consecutiveErrors} consecutive CVS deal errors ("fixing an issue with this deal or reward").`
                  : `Stopped after ${consecutiveErrors} consecutive unconfirmed coupon clicks.`,
              };
              toast.update({
                tone: 'warn',
                status: stoppedCondition.message,
                clipped,
                remaining,
                failed,
                progress: computeProgress(),
              });
              break;
            }

            toast.update({
              tone: 'running',
              status: sawDealError
                ? `Deal error, backing off to ${currentGapMs}ms (${consecutiveErrors}/${SELECTORS.maxConsecutiveErrors})...`
                : `Unconfirmed, backing off to ${currentGapMs}ms (${consecutiveErrors}/${SELECTORS.maxConsecutiveErrors})...`,
              clipped,
              remaining,
              failed,
              progress: computeProgress(),
            });

            if (remaining > 0) {
              await sleep(SELECTORS.errorCooldownMs);
              if (runState.aborted) break;
              stoppedCondition = detectStopCondition();
              if (stoppedCondition) break;
            }
          }
        }

        if (runState.aborted || stoppedCondition) break;

        queue = getUnattemptedQueue();
        if (queue.length === 0 && rescansLeft > 0) {
          rescansLeft -= 1;
          await sleep(180);
          queue = getUnattemptedQueue();
        }
      }

      // Phase 3: Final summary
      remaining = getUnattemptedQueue().length;
      if (runState.aborted) {
        finish('warn', runState.abortReason || 'Stopped by user.');
      } else if (stoppedCondition) {
        finish(
          stoppedCondition.code === 'limit' || stoppedCondition.code === 'deal_error'
            ? 'warn'
            : 'error',
          stoppedCondition.message
        );
      } else {
        finish(
          'done',
          `Finished clipping ${clipped} coupon${clipped === 1 ? '' : 's'}.`
        );
      }
    } catch (err) {
      finish(
        'error',
        `Unexpected error: ${err && err.message ? err.message : String(err)}`
      );
    } finally {
      runState.running = false;
    }
  }

  run();
})();
