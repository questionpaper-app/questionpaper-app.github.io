/* QuestionPaper website: gentle scroll effect, shared by every page.
   - On opening a page, what is on screen rises softly into place, one
     after another.
   - While scrolling, text and boxes fade, drift up and shrink very
     slightly as they reach the top edge, and are gone just before they
     leave the screen; coming in from below they fade back in.
   - Switched off when the phone/computer asks for "reduce motion". */
(function () {
  var d = document;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var SEL = [
    '.hero h1', '.hero p', '.hero .btn', '.hero-img',
    '.stat', '.card', '.step', '.hook', '.sample', '.cta', '.reveal', 'details',
    '.why li', '.feats li', 'table', '.actions', '.crumbs',
    'main h1', 'main h2', 'main h3', 'main h4', 'main p', 'main li',
    'section h2', 'section .sub', '.wrap > .note'
  ].join(',');

  var found = [].slice.call(d.querySelectorAll(SEL));
  var picked = new Set(found);
  /* Animate the outer box only (a card, not each line inside it) */
  var els = found.filter(function (e) {
    for (var p = e.parentElement; p; p = p.parentElement) if (picked.has(p)) return false;
    return true;
  });
  if (!els.length) return;
  els.forEach(function (e) { e.classList.add('fx'); });

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return t * t * (3 - 2 * t); }

  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var TOP = Math.min(190, vh * 0.24);      /* fade-out zone at the top */
    var BOTTOM = Math.min(130, vh * 0.16);   /* fade-in zone at the bottom */
    for (var i = 0; i < els.length; i++) {
      var e = els[i], r = e.getBoundingClientRect();
      if (r.bottom < -40 || r.top > vh + 40) { e.style.opacity = '0'; continue; }
      var out = ease(clamp((r.bottom - 16) / TOP));
      var inn = ease(clamp((vh - r.top - 10) / BOTTOM));
      var o = Math.min(out, inn);
      var y = out < inn ? -(1 - out) * 12 : (1 - inn) * 16;
      e.style.opacity = o >= 0.999 ? '' : o.toFixed(3);
      e.style.setProperty('--fy', (o >= 0.999 ? 0 : y).toFixed(1) + 'px');
      e.style.setProperty('--fs', o >= 0.999 ? '1' : (0.975 + 0.025 * o).toFixed(4));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  /* Opening the page: what is already on screen rises in, one by one */
  var vh0 = window.innerHeight, n = 0;
  els.forEach(function (e) {
    var r = e.getBoundingClientRect();
    if (r.top < vh0 && r.bottom > 0 && n < 14) {
      e.style.animationDelay = (n++ * 70) + 'ms';
      e.classList.add('fx-load');
      e.addEventListener('animationend', function done() {
        e.classList.remove('fx-load'); e.style.animationDelay = '';
        e.removeEventListener('animationend', done);
      });
    }
  });

  /* Safety net: never leave anything half-faded if an animation is skipped */
  setTimeout(function () {
    els.forEach(function (e) { e.classList.remove('fx-load'); e.style.animationDelay = ''; });
  }, 70 * n + 1200);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
