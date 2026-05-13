(function () {
  'use strict';

  const tabsEl = document.querySelector('.tabs');
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const pages = Array.from(document.querySelectorAll('.page'));
  const arrowLeft = document.querySelector('.tabs-arrow--left');
  const arrowRight = document.querySelector('.tabs-arrow--right');

  function openPage(target, opts) {
    opts = opts || {};
    const page = document.getElementById(target);
    if (!page) return;

    tabs.forEach(function (t) {
      const isActive = t.dataset.target === target;
      t.classList.toggle('is-active', isActive);
      t.setAttribute('aria-selected', isActive ? 'true' : 'false');
      if (isActive) {
        t.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });

    pages.forEach(function (p) {
      const isActive = p.id === target;
      p.classList.toggle('is-active', isActive);
      if (isActive) {
        p.removeAttribute('hidden');
      } else {
        p.setAttribute('hidden', '');
      }
    });

    if (opts.updateHash !== false) {
      history.replaceState(null, '', '#' + target);
    }
    if (opts.scroll !== false) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  if (tabsEl) {
    tabsEl.addEventListener('click', function (e) {
      const btn = e.target.closest('.tab');
      if (!btn) return;
      openPage(btn.dataset.target);
    });

    tabsEl.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const idx = tabs.findIndex(function (t) { return t === document.activeElement; });
      if (idx === -1) return;
      const next = e.key === 'ArrowRight'
        ? (idx + 1) % tabs.length
        : (idx - 1 + tabs.length) % tabs.length;
      tabs[next].focus();
      e.preventDefault();
    });

    tabsEl.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        tabsEl.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    }, { passive: false });
  }

  function updateArrows() {
    if (!tabsEl || !arrowLeft || !arrowRight) return;
    const maxScroll = tabsEl.scrollWidth - tabsEl.clientWidth;
    arrowLeft.toggleAttribute('disabled', tabsEl.scrollLeft <= 2);
    arrowRight.toggleAttribute('disabled', tabsEl.scrollLeft >= maxScroll - 2);
    const hasOverflow = maxScroll > 4;
    arrowLeft.style.visibility = hasOverflow ? 'visible' : 'hidden';
    arrowRight.style.visibility = hasOverflow ? 'visible' : 'hidden';
  }

  if (arrowLeft && arrowRight && tabsEl) {
    const step = function () { return Math.max(160, tabsEl.clientWidth * 0.6); };
    arrowLeft.addEventListener('click', function () {
      tabsEl.scrollBy({ left: -step(), behavior: 'smooth' });
    });
    arrowRight.addEventListener('click', function () {
      tabsEl.scrollBy({ left: step(), behavior: 'smooth' });
    });
    tabsEl.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    updateArrows();
  }

  const initial = (location.hash || '').replace('#', '');
  const validTargets = tabs.map(function (t) { return t.dataset.target; });
  if (initial && validTargets.indexOf(initial) !== -1) {
    openPage(initial, { scroll: false, updateHash: false });
  } else {
    openPage('history', { scroll: false, updateHash: false });
  }

  window.addEventListener('hashchange', function () {
    const target = location.hash.replace('#', '');
    if (validTargets.indexOf(target) !== -1) {
      openPage(target, { updateHash: false });
    }
  });
})();
