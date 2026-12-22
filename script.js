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

  // 4. Tabs inside each project's deep-dive drawer
  var tabContainers = document.querySelectorAll('[data-tabs]');
  tabContainers.forEach(function (container) {
    var buttons = container.querySelectorAll('.tab-btn');
    var panels = container.querySelectorAll('.tab-panel');

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-tab');
        buttons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        panels.forEach(function (p) {
          p.classList.toggle('active', p.getAttribute('data-panel') === target);
        });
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

  // 6. Lightweight scroll-spy for top navigation
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href').slice(1);
      return { link: link, el: document.getElementById(id) };
    })
    .filter(function (item) { return Boolean(item.el); });

  if ('IntersectionObserver' in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        sections.forEach(function (s) {
          s.link.classList.toggle('active', s.el === entry.target);
        });
      });
    }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 });

    sections.forEach(function (s) { observer.observe(s.el); });
  }
})();
