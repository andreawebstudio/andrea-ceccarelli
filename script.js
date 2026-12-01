(function () {
  'use strict';

  var IG_URL = 'https://www.instagram.com/andreaceccarelli2.0_trainer/';
  var hasIO = 'IntersectionObserver' in window;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Anno copyright ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header: ombra allo scroll ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu burger (solo mobile/tablet) ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var toggleLabel = toggle.querySelector('.visually-hidden');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    toggleLabel.textContent = open ? 'Chiudi il menu' : 'Apri il menu';
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (toggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('.site-header')) setMenu(false);
  });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', function (mq) { if (mq.matches) setMenu(false); });

  /* ---------- Voce di menu attiva ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-list a'));
  var linkFor = {};
  navLinks.forEach(function (a) { linkFor[a.getAttribute('href').slice(1)] = a; });
  if (hasIO) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (l) { l.removeAttribute('aria-current'); });
        if (linkFor[en.target.id]) linkFor[en.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section').forEach(function (s) { navObs.observe(s); });
  }

  /* ---------- Reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reduce || !hasIO) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); revObs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { revObs.observe(el); });
  }

  /* ---------- Timeline luminosa ---------- */
  var timeline = document.getElementById('timeline');
  if (timeline) {
    if (!hasIO) {
      timeline.classList.add('is-live');
    } else {
      var tlObs = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { timeline.classList.add('is-live'); tlObs.disconnect(); }
      }, { threshold: 0.35 });
      tlObs.observe(timeline);
    }
  }

  /* ---------- FAQ (tutte chiuse all'avvio) ---------- */
  document.querySelectorAll('.faq-q button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      item.classList.toggle('is-open', !open);
    });
  });

  /* ---------- Form contatti ---------- */
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  var endpoint = (form.getAttribute('data-endpoint') || '').trim();

  var rules = [
    { id: 'f-nome', err: 'e-nome', test: function (v) { return v.trim().length >= 2; }, msg: 'Inserisci il tuo nome e cognome.' },
    { id: 'f-email', err: 'e-email', test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }, msg: 'Inserisci un indirizzo email valido, ad esempio nome@dominio.it.' },
    { id: 'f-tel', err: 'e-tel', test: function (v) { return v.trim() === '' || /^[+\d][\d\s./-]{5,19}$/.test(v.trim()); }, msg: 'Il numero di telefono non sembra valido. Puoi anche lasciarlo vuoto.' },
    { id: 'f-motivo', err: 'e-motivo', test: function (v) { return v !== ''; }, msg: 'Seleziona il motivo della richiesta.' },
    { id: 'f-msg', err: 'e-msg', test: function (v) { return v.trim().length >= 10; }, msg: 'Scrivi un breve messaggio (almeno 10 caratteri).' },
    { id: 'f-privacy', err: 'e-privacy', test: function (v, el) { return el.checked; }, msg: "Per proseguire conferma di aver preso visione dell'informativa privacy." }
  ];

  function check(rule) {
    var el = document.getElementById(rule.id);
    var ok = rule.test(el.value, el);
    el.setAttribute('aria-invalid', String(!ok));
    document.getElementById(rule.err).textContent = ok ? '' : rule.msg;
    return ok;
  }
  rules.forEach(function (rule) {
    var el = document.getElementById(rule.id);
    var evt = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'blur';
    el.addEventListener(evt, function () { if (el.hasAttribute('aria-invalid') || el.value) check(rule); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.textContent = '';
    var firstBad = null;
    rules.forEach(function (rule) { if (!check(rule) && !firstBad) firstBad = document.getElementById(rule.id); });
    if (firstBad) { firstBad.focus(); return; }

    if (!endpoint) {
      status.innerHTML = 'La richiesta <strong>non è stata inviata</strong>: il servizio di invio del modulo non è ancora attivo. ' +
        'Puoi contattarmi su <a href="' + IG_URL + '" target="_blank" rel="noopener">Instagram</a>.';
      status.focus();
      return;
    }

    var btn = form.querySelector('[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Invio in corso…';
    fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        form.reset();
        rules.forEach(function (rule) { document.getElementById(rule.id).removeAttribute('aria-invalid'); });
        status.textContent = 'Grazie, la tua richiesta è stata inviata. Ti risponderò il prima possibile.';
      })
      .catch(function () {
        status.innerHTML = 'Si è verificato un errore e la richiesta non è stata inviata. Riprova più tardi oppure scrivimi su ' +
          '<a href="' + IG_URL + '" target="_blank" rel="noopener">Instagram</a>.';
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = 'Invia richiesta';
        status.focus();
      });
  });
})();
