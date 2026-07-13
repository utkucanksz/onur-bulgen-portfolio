/* ============================================================================
   site.js — interactions for the Onur Bulgen portfolio. Vanilla, no deps.
   ============================================================================ */
(function () {
  'use strict';
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---- mobile menu ---- */
  var burger = $('#burger'), mobile = $('#mobile');
  if (burger && mobile) {
    var toggleMenu = function (open) {
      mobile.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', function () { toggleMenu(!mobile.classList.contains('is-open')); });
    $$('a', mobile).forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggleMenu(false); });
  }

  /* ---- scroll progress + back-to-top ---- */
  var prog = $('#progress'), toTop = $('#toTop');
  window.addEventListener('scroll', function () {
    var h = document.documentElement, p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    if (prog) prog.style.width = (p * 100) + '%';
    if (toTop) toTop.classList.toggle('show', h.scrollTop > 600);
  }, { passive: true });
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); });

  /* ---- scramble reveal ---- */
  var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%/';
  function scramble(el) {
    var final = el.dataset.text || el.textContent; el.dataset.text = final;
    if (RM) { el.textContent = final; return; }
    var f = 0, id = setInterval(function () {
      el.textContent = final.split('').map(function (c, i) {
        return i < f ? c : (c === ' ' ? ' ' : CH[Math.floor(Math.random() * CH.length)]);
      }).join('');
      if (f >= final.length) clearInterval(id);
      f += 0.5;
    }, 28);
  }
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { scramble(e.target); so.unobserve(e.target); } });
    }, { threshold: 0.6 });
    $$('[data-scramble]').forEach(function (el) { so.observe(el); });
  } else { $$('[data-scramble]').forEach(function (el) { el.textContent = el.textContent; }); }

  /* ---- reveal-on-scroll ---- */
  if ('IntersectionObserver' in window && !RM) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el) { ro.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('in'); }); }

  /* ---- work filter + view toggle ---- */
  var chips = $('#filterChips'), grid = $('#workGrid'), empty = $('#workEmpty'), seg = $('#viewSeg');
  if (chips && grid) {
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('.ob-chip'); if (!b) return;
      $$('.ob-chip', chips).forEach(function (x) { x.classList.remove('is-active'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('is-active'); b.setAttribute('aria-pressed', 'true');
      var cat = b.dataset.cat, shown = 0;
      $$('[data-cat]', grid).forEach(function (card) {
        var ok = cat === 'all' || card.dataset.cat === cat;
        card.classList.toggle('card-hide', !ok); if (ok) shown++;
      });
      if (empty) empty.classList.toggle('ob-hide', shown !== 0);
    });
  }
  if (seg && grid) {
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $$('button', seg).forEach(function (x) { x.classList.remove('is-active'); });
      b.classList.add('is-active');
      grid.classList.toggle('is-list', b.dataset.view === 'list');
    });
  }

  /* ---- lightbox (event-delegated on [data-lightbox] triggers) ---- */
  var lb = $('#lightbox');
  if (lb) {
    var lbImg = $('#lbImg'), lbCap = $('#lbCap'), lbCount = $('#lbCount');
    var items = [], idx = 0, lastFocus = null;
    function collect(group) {
      items = $$('[data-lightbox="' + group + '"]');
    }
    function show(i) {
      if (!items.length) return;
      idx = (i + items.length) % items.length;
      var t = items[idx];
      lbImg.src = t.dataset.full || t.getAttribute('href') || (t.querySelector('img') && t.querySelector('img').src);
      lbImg.alt = t.dataset.cap || '';
      if (lbCap) lbCap.textContent = t.dataset.cap || '';
      if (lbCount) lbCount.textContent = (idx + 1) + ' / ' + items.length;
    }
    function open(t) {
      collect(t.dataset.lightbox);
      lastFocus = document.activeElement;
      show(items.indexOf(t));
      lb.classList.add('is-open'); document.body.style.overflow = 'hidden';
      $('#lbClose').focus();
    }
    function close() {
      lb.classList.remove('is-open'); document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-lightbox]');
      if (t) { e.preventDefault(); open(t); return; }
    });
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', function () { show(idx - 1); });
    $('#lbNext').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* ---- accordion / tabs (shared with DS) ---- */
  $$('.ob-acc__btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open));
      b.nextElementSibling.classList.toggle('is-open', !open);
    });
  });
  $$('.ob-tabs').forEach(function (t) {
    var tabs = $$('.ob-tabs__tab', t), panels = $$('.ob-tabs__panel', t);
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
        panels.forEach(function (p) { p.hidden = true; });
        tab.setAttribute('aria-selected', 'true'); panels[i].hidden = false;
      });
    });
  });

  /* ---- contact form (no backend: validate + mailto + toast) ---- */
  var form = $('#contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('[required]', form).forEach(function (f) {
        var bad = !f.value.trim() || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value));
        f.closest('.ob-field').classList.toggle('is-error', bad);
        if (bad) ok = false;
      });
      if (!ok) return;
      var name = encodeURIComponent($('#cName').value), msg = encodeURIComponent($('#cMsg').value);
      // Placeholder recipient — replace with real address.
      var mail = 'mailto:hello@onurbulgen.com?subject=' + encodeURIComponent('Project enquiry — ' + $('#cName').value) + '&body=' + msg;
      toast('✓ MESSAGE READY — opening your mail app');
      setTimeout(function () { window.location.href = mail; }, 500);
      form.reset();
    });
  }
  function toast(txt) {
    var t = document.createElement('div'); t.className = 'ob-toast'; t.setAttribute('role', 'status');
    t.textContent = txt; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3600);
  }
  window.obToast = toast;
})();
