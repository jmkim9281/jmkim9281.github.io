/* Motion layer: kinetic hero, greeting rotator, count-ups, scroll reveals, progress bar. */
(function () {
  /* always open a page at the top (the viewer otherwise keeps the old scroll position) */
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  var toTop = function () { if (!location.hash) window.scrollTo(0, 0); };
  toTop(); addEventListener('load', toTop); addEventListener('pageshow', toTop);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  root.classList.add('js');
  if (reduce) root.classList.add('reduce');

  /* greeting rotator */
  var words = document.querySelectorAll('.greet-word i');
  if (words.length) {
    var i = 0;
    words[0].classList.add('on');
    if (!reduce) setInterval(function () {
      words[i].classList.remove('on'); words[i].classList.add('off');
      var prev = words[i];
      setTimeout(function () { prev.classList.remove('off'); }, 600);
      i = (i + 1) % words.length;
      words[i].classList.add('on');
    }, 2200);
  }

  /* easter egg: pixel campfire; click it to see what I do outside work */
  var camp = document.querySelector('.camp');
  if (camp) {
    var PAL = { r: '#C8401F', o: '#F08A24', y: '#FFD25A', w: '#FFF3C4', b: '#8A5530', d: '#55331E',
      t: '#458A90', T: '#7DBFC3', k: '#14181F', p: '#F4F1EA', c: '#C99A62', C: '#A67840' };
    var paint = function (ctx, rows, dy) {
      rows.forEach(function (row, y) {
        for (var x = 0; x < row.length; x++) if (PAL[row[x]]) { ctx.fillStyle = PAL[row[x]]; ctx.fillRect(x, y + dy, 1, 1); }
      });
    };
    var LOGS = ['..bb........bb..', '.bbbbb....bbbbb.', '...dbbbbbbbbd...', '.bbbbbd..dbbbbb.', '.dbb........bbd.'];
    var FLAMES = [
      ['................', '.......r........', '.......rr.......', '......rrr.......', '......rorr......', '.....rroor.r....', '....rroooorr....', '....rooyoorr....', '...rrooyyoorr...', '...rooyyyyoor...', '...rooywwyoor...', '....roywwyor....'],
      ['........r.......', '................', '........r.......', '.......rrr......', '....r..rorr.....', '....rrroorr.....', '....rroooorr....', '...rrooyooorr...', '...rooyyyoorr...', '...rooyyyyoor...', '...rroywwyor....', '....roywwyor....'],
      ['................', '.........r......', '................', '.......rr.......', '......rrrr......', '....r.roor.r....', '....rrroorrr....', '....roooyoor....', '...rrooyyoorr...', '...rooyyyyoor...', '...rooywwyorr...', '....roywwyor....'],
      ['.......r........', '................', '......r.........', '......rrr.......', '.....rror..r....', '.....rroorrr....', '....rroooorr....', '...rroooyoorr...', '...rrooyyyoor...', '...rooyyyyoor...', '....roywwyorr...', '....roywwyor....']
    ];
    var ICONS = {
      tent: ['......pp....', '.....tT.....', '.....tTT....', '....ttTTT...', '....ttkTT...', '...tttkTTT..', '...ttkkkTT..', '..tttkkkTTT.', '..ttkkkkkTT.', '.tttkkkkkTTT', 'bbbbbbbbbbbb', '............'],
      die: ['............', '.tttttttttt.', '.tttttttttt.', '.tppttttppt.', '.tppttttppt.', '.ttttpptttt.', '.ttttpptttt.', '.tppttttppt.', '.tppttttppt.', '.tttttttttt.', '.tttttttttt.', '............'],
      box: ['............', '.CCCCppCCCC.', '.CCCCppCCCC.', '.ccccppcccc.', '.ccccppcccc.', '.cccccccccc.', '.cccccccccc.', '.cccccckkkc.', '.cccccckkkc.', '.cccccccccc.', '.cccccccccc.', '............']
    };
    camp.querySelectorAll('[data-px]').forEach(function (c) { c.width = c.height = 12; paint(c.getContext('2d'), ICONS[c.dataset.px], 0); });

    var btn = camp.querySelector('.camp-fire'), card = camp.querySelector('.camp-card');
    var cv = btn.querySelector('canvas'), cx = cv.getContext('2d'), f = 0, sparks = [];
    cv.width = 16; cv.height = 20;
    var draw = function () {
      cx.clearRect(0, 0, 16, 20);
      paint(cx, LOGS, 15);
      paint(cx, FLAMES[f % 4], 5);
      sparks = sparks.filter(function (s) { return s.y > -1; });
      sparks.forEach(function (s) { cx.fillStyle = s.c; cx.fillRect(s.x, s.y, 1, 1); s.y -= 1; if (Math.random() < .4) s.x += Math.random() < .5 ? -1 : 1; });
    };
    var show = function (open) {
      card.hidden = !open; btn.setAttribute('aria-expanded', open);
      if (open && !reduce) for (var n = 0; n < 9; n++) sparks.push({ x: 4 + Math.floor(Math.random() * 8), y: 6 + Math.floor(Math.random() * 6), c: n % 2 ? PAL.y : PAL.o });
    };
    btn.addEventListener('click', function () { show(card.hidden); });
    document.addEventListener('click', function (e) { if (!card.hidden && !camp.contains(e.target)) show(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !card.hidden) { show(false); btn.focus(); } });
    camp.hidden = false; draw();
    if (!reduce) setInterval(function () { if (!document.hidden) { f++; draw(); } }, 150);
  }

  /* reveal on scroll */
  var targets = document.querySelectorAll('.card, .section-head, .about, .figures-band, .proj section, .proj .shot, .facts, .band, .timeline, .results div');
  targets.forEach(function (el) { el.classList.add('rv'); });
  var grid = document.querySelectorAll('.grid .card');
  grid.forEach(function (c, n) { c.style.setProperty('--d', (n % 3) * 70 + 'ms'); });

  function countUp(el) {
    var end = +el.dataset.count, pre = el.dataset.prefix || '', t0 = null, dur = 1100;
    if (reduce) { el.textContent = pre + end; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(end * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  targets.forEach(function (el) { io.observe(el); });

  /* reading progress on project pages */
  if (document.querySelector('.proj')) {
    var bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var tick = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
    };
    addEventListener('scroll', tick, { passive: true }); tick();
  }
})();
