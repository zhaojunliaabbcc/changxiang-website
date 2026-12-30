(function () {
  var C = window.SITE_CONFIG || {};
  var reduce = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || location.hash === '#shot';
  var body = document.body;

  /* ---- contact config binding ---- */
  function waLink(text) {
    return 'https://wa.me/' + (C.whatsapp || '') + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  document.querySelectorAll('[data-c]').forEach(function (el) {
    var k = el.getAttribute('data-c');
    if (k === 'email') { el.textContent = C.email; if (el.tagName === 'A') el.href = 'mailto:' + C.email; }
    else if (k === 'phone') { el.textContent = C.phone; if (el.tagName === 'A') el.href = 'tel:' + (C.phone || '').replace(/[^+\d]/g, ''); }
    else if (k === 'contact') { if (C.contact) el.textContent = C.contact; else (el.closest('li,.feat') || el).style.display = 'none'; }
    else if (k === 'whatsapp' && !C.whatsapp) { el.style.display = 'none'; }
    else if (k === 'whatsapp') { if (el.tagName === 'A') el.href = waLink(el.getAttribute('data-wa-text') || ''); if (!el.children.length && !el.hasAttribute('data-keep')) el.textContent = C.phone; }
    else if (k === 'address') el.textContent = C.address;
    else if (k === 'hours') el.textContent = C.hours;
    else if (k === 'company') el.textContent = C.company;
    else if (k.indexOf('social.') === 0) { var s = (C.social || {})[k.slice(7)]; if (s) el.href = s; else el.style.display = 'none'; }
  });
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- header two-state ---- */
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 70); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var burger = document.querySelector('.burger');
  if (burger) burger.addEventListener('click', function () {
    var open = body.classList.toggle('nav-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { body.classList.remove('nav-open'); }); });

  /* ---- hero carousel ---- */
  var hero = document.querySelector('.hero');
  if (hero) {
    var slides = hero.querySelectorAll('.hero-slide'), dots = hero.querySelectorAll('.hero-dots button'), i = 0, timer = null;
    function go(n) {
      slides[i].classList.remove('on'); dots[i] && dots[i].classList.remove('on');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('on'); dots[i] && dots[i].classList.add('on');
    }
    function start() { if (!reduce && slides.length > 1) { stop(); timer = setInterval(function () { go(i + 1); }, 2600); } }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n); start(); }); });
    hero.addEventListener('mouseenter', stop); hero.addEventListener('mouseleave', start);
    start();
  }

  /* ---- reveal ---- */
  var rv = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          var el = e.target, d = el.getAttribute('data-delay');
          if (d) el.style.transitionDelay = d + 'ms';
          el.classList.add('in'); io.unobserve(el);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* ---- count-up (only the numeric body animates) ---- */
  var nums = document.querySelectorAll('[data-count]');
  function animate(el, idx) {
    var parts = el.getAttribute('data-count').split('-').map(Number);
    var span = el.querySelector('.n');
    if (reduce) return;
    var dur = 1200, t0 = null;
    setTimeout(function () {
      function f(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        span.textContent = parts.map(function (v) { return Math.round(v * e); }).join('–');
        if (p < 1) requestAnimationFrame(f);
      }
      requestAnimationFrame(f);
    }, idx * 100);
  }
  if (nums.length && 'IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          var all = Array.prototype.slice.call(nums);
          animate(e.target, all.indexOf(e.target) % 4); io2.unobserve(e.target);
        }
      });
    }, { threshold: .25 });
    nums.forEach(function (n) { io2.observe(n); });
  }

  /* ---- FAQ: only one open ---- */
  document.querySelectorAll('.faq').forEach(function (f) {
    var ds = f.querySelectorAll('details');
    ds.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) ds.forEach(function (o) { if (o !== d) o.open = false; }); }); });
  });

  /* ---- product gallery ---- */
  var main = document.querySelector('.pd-main img');
  document.querySelectorAll('.pd-thumbs button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.pd-thumbs button').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on'); main.src = b.getAttribute('data-full');
    });
  });

  /* ---- product filter + search ---- */
  var grid = document.querySelector('[data-filter-grid]');
  if (grid) {
    var cards = grid.querySelectorAll('.pcard'), chips = document.querySelectorAll('.chip'), q = document.querySelector('#q'), empty = document.querySelector('.empty');
    var cat = new URLSearchParams(location.search).get('cat') || 'all';
    function apply() {
      var term = (q.value || '').trim().toLowerCase(), shown = 0;
      cards.forEach(function (c) {
        var ok = (cat === 'all' || c.getAttribute('data-cat') === cat) && (!term || c.getAttribute('data-name').indexOf(term) > -1);
        c.style.display = ok ? '' : 'none'; if (ok) shown++;
      });
      chips.forEach(function (ch) { ch.classList.toggle('on', ch.getAttribute('data-cat') === cat); });
      empty.classList.toggle('show', shown === 0);
    }
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        cat = ch.getAttribute('data-cat'); apply();
        var u = new URL(location.href); if (cat === 'all') u.searchParams.delete('cat'); else u.searchParams.set('cat', cat);
        history.replaceState(null, '', u);
      });
    });
    q.addEventListener('input', apply); apply();
  }

  /* ---- inquiry forms ---- */
  document.querySelectorAll('form[data-inquiry]').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fd = new FormData(form), ok = form.querySelector('.form-ok');
      var lines = []; fd.forEach(function (v, k) { if (v) lines.push(k + ': ' + v); });
      if (C.formEndpoint) {
        fetch(C.formEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw 0; ok.textContent = 'Thank you. Your inquiry has been sent — our sales team will reply within 24 hours.'; ok.classList.add('show'); form.reset(); })
          .catch(function () { ok.textContent = 'Sending failed. Please email us at ' + C.email + ' or call ' + (C.phone||'') + '.'; ok.classList.add('show'); });
      } else {
        var subj = 'Inquiry from website' + (fd.get('product') ? ' – ' + fd.get('product') : '');
        location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(lines.join('\n'));
        ok.textContent = 'Your mail app should open with the inquiry filled in. If not, email us at ' + C.email + '.';
        ok.classList.add('show');
      }
    });
  });
})();
