(function () {
  'use strict';

  // 1. Theme toggle
  var root = document.documentElement;
  var themeBtn = document.getElementById('theme-toggle');

  function syncThemeLabel() {
    if (!themeBtn) return;
    var isDark = root.getAttribute('data-theme') === 'dark';
    themeBtn.textContent = isDark ? '浅色' : '深色';
    themeBtn.setAttribute('aria-pressed', String(isDark));
  }

  syncThemeLabel();

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var isDark = root.getAttribute('data-theme') === 'dark';
      if (isDark) {
        root.removeAttribute('data-theme');
        try { localStorage.setItem('theme', 'light'); } catch (e) {}
      } else {
        root.setAttribute('data-theme', 'dark');
        try { localStorage.setItem('theme', 'dark'); } catch (e) {}
      }
      syncThemeLabel();
    });
  }

  // 2. Print button
  var printBtn = document.getElementById('print-btn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  // 3. Copy email with subtle inline feedback
  var copyBtn = document.getElementById('copy-email-btn');
  var feedback = document.getElementById('copy-feedback');
  var copyTimer = null;

  if (copyBtn && feedback) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email') || '';
      if (!email) return;

      function showCopied() {
        feedback.textContent = '已复制';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          feedback.textContent = '';
        }, 1800);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showCopied).catch(function () {
          window.location.href = 'mailto:' + email;
        });
      } else {
        var ta = document.createElement('textarea');
        ta.value = email;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          showCopied();
        } catch (e) {
          window.location.href = 'mailto:' + email;
        }
        document.body.removeChild(ta);
      }
    });
  }

  // 4. Project tabs support mouse and keyboard navigation.
  var tabContainers = document.querySelectorAll('[role="tablist"]');
  tabContainers.forEach(function (container) {
    var tabs = Array.from(container.querySelectorAll('[role="tab"]'));

    function selectTab(selected) {
      tabs.forEach(function (tab) {
        var active = tab === selected;
        var panel = document.getElementById(tab.getAttribute('aria-controls'));
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        panel.classList.toggle('active', active);
        panel.hidden = !active;
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        selectTab(tab);
      });
      tab.addEventListener('keydown', function (event) {
        var targetIndex;
        switch (event.key) {
          case 'ArrowLeft':
            targetIndex = (index + tabs.length - 1) % tabs.length;
            break;
          case 'ArrowRight':
            targetIndex = (index + 1) % tabs.length;
            break;
          case 'Home':
            targetIndex = 0;
            break;
          case 'End':
            targetIndex = tabs.length - 1;
            break;
          default:
            return;
        }
        event.preventDefault();
        var target = tabs[targetIndex];
        selectTab(target);
        target.focus();
      });
    });
  });

  // 5. Expand / Collapse all deep-dive drawers
  var toggleAllBtn = document.getElementById('toggle-all-btn');
  var allDrawers = Array.prototype.slice.call(document.querySelectorAll('details.deep-dive'));

  function syncToggleAllLabel() {
    if (!toggleAllBtn || !allDrawers.length) return;
    var allOpen = allDrawers.every(function (d) { return d.open; });
    toggleAllBtn.textContent = allOpen ? '收起全部架构细节' : '展开全部架构细节';
  }

  if (toggleAllBtn && allDrawers.length) {
    toggleAllBtn.addEventListener('click', function () {
      var allOpen = allDrawers.every(function (d) { return d.open; });
      allDrawers.forEach(function (d) { d.open = !allOpen; });
      syncToggleAllLabel();
    });
    allDrawers.forEach(function (d) {
      d.addEventListener('toggle', syncToggleAllLabel);
    });
  }

  // 6. The compact navigation uses the same links as the desktop header.
  var nav = document.getElementById('page-nav');
  var navToggle = document.getElementById('nav-toggle');
  var mobile = window.matchMedia('(max-width: 720px)');
  var navLinks = Array.from(nav.querySelectorAll('a'));
  var sections = navLinks.map(function (link) {
    return { link: link, el: document.getElementById(link.hash.slice(1)) };
  });

  function setMenu(open) {
    navToggle.hidden = !mobile.matches;
    navToggle.setAttribute('aria-expanded', String(open));
    nav.hidden = mobile.matches && !open;
  }

  setMenu(false);
  mobile.addEventListener('change', function () { setMenu(false); });
  navToggle.addEventListener('click', function () { setMenu(nav.hidden); });
  nav.addEventListener('click', function (event) {
    var item = sections.find(function (section) { return section.link === event.target.closest('a'); });
    if (item && mobile.matches) {
      setMenu(false);
      window.requestAnimationFrame(function () { item.el.focus({ preventScroll: true }); });
    }
  });
  document.addEventListener('pointerdown', function (event) {
    if (mobile.matches && !nav.hidden && !nav.contains(event.target) && !navToggle.contains(event.target)) {
      setMenu(false);
    }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && mobile.matches && !nav.hidden) {
      setMenu(false);
      navToggle.focus();
    }
  });

  // A section near the footer can land at the maximum scroll position.
  function updateCurrentSection() {
    var offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    var scroll = window.scrollY;
    var maxScroll = root.scrollHeight - root.clientHeight;
    var current = null;
    sections.forEach(function (item) {
      if (item.el.getBoundingClientRect().top <= offset + 2) current = item.el;
    });
    if (maxScroll > 0 && scroll >= maxScroll - 2) current = sections[sections.length - 1].el;

    var target = document.getElementById(window.location.hash.slice(1));
    if (target) {
      var targetScroll = scroll + target.getBoundingClientRect().top - offset;
      var clampedScroll = Math.max(0, Math.min(maxScroll, targetScroll));
      if (Math.abs(scroll - clampedScroll) <= 2) current = target.closest('section.section');
    }
    sections.forEach(function (item) {
      var active = item.el === current;
      if (item.link.classList.toggle('active', active)) {
        item.link.setAttribute('aria-current', 'location');
      } else {
        item.link.removeAttribute('aria-current');
      }
    });
  }

  var navFrame = null;
  function queueNavUpdate() {
    if (navFrame !== null) return;
    navFrame = window.requestAnimationFrame(function () {
      navFrame = null;
      updateCurrentSection();
    });
  }
  ['hashchange', 'resize', 'scroll', 'load'].forEach(function (event) {
    window.addEventListener(event, queueNavUpdate);
  });
  queueNavUpdate();

  // 7. Only show a scroll hint when the diagram or table overflows.
  var scrollAreas = document.querySelectorAll('.diagram-wrap, .table-scroll');
  function updateScrollHint(area) {
    var hint = document.getElementById(area.getAttribute('aria-describedby'));
    var needsScroll = area.clientWidth > 0 && area.scrollWidth > area.clientWidth;
    hint.hidden = !needsScroll;
    area.tabIndex = needsScroll ? 0 : -1;
  }
  if ('ResizeObserver' in window) {
    var sizeObserver = new ResizeObserver(function (entries) {
      entries.forEach(function (entry) { updateScrollHint(entry.target); });
      queueNavUpdate();
    });
    scrollAreas.forEach(function (area) { sizeObserver.observe(area); });
  } else {
    function refreshScrollHints() {
      window.requestAnimationFrame(function () {
        scrollAreas.forEach(updateScrollHint);
      });
    }
    window.addEventListener('resize', refreshScrollHints);
    document.addEventListener('click', refreshScrollHints);
    refreshScrollHints();
  }
})();
