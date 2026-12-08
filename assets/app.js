/* Theme, then motion. No libraries: IntersectionObserver, rAF and CSS transitions. */
(function () {
  var root = document.documentElement, KEY = 'mh-theme';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- theme ---- */
  var m = /[?&]thm=(light|dark)/.exec(location.search), t = m ? m[1] : null;
  if (!t) { try { t = localStorage.getItem(KEY); } catch (e) {} }
  if (t !== 'light' && t !== 'dark') t = 'dark';
  root.setAttribute('data-theme', t);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-thm]');
    if (!b) return;
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem(KEY, next); } catch (err) {}
  });

  /* ---- reading progress: one hairline, tells you where you are ---- */
  var bar = document.querySelector('.prog i');
  if (bar) {
    var tick = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (scrollY / h) * 100) : 0) + '%';
    };
    addEventListener('scroll', tick, { passive: true });
    addEventListener('resize', tick);
    tick();
  }

  if (reduce) return;   /* the rest is movement: leave it out entirely */

  /* ---- reveal: chapters arrive in the order you read them ---- */
  var targets = document.querySelectorAll(
    '.chap-hd, .body, .pull, .plates .plate, .band, .q2, .contact h2, .contact .sub, .links a'
  );
  var i = 0;
  targets.forEach(function (el) {
    el.setAttribute('data-rev', '');
    var sibs = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
    el.style.transitionDelay = Math.min(sibs, 5) * 55 + 'ms';
  });

  /* anything already on screen is shown at once: the first screen never
     waits for an observer callback to become visible */
  targets.forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.top < innerHeight * .95 && r.bottom > 0) el.classList.add('in');
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- the rules between chapters draw themselves ---- */
  var rules = document.querySelectorAll('.chap-hd');
  rules.forEach(function (el) { el.classList.add('rule'); });
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io2.unobserve(en.target); } });
    }, { threshold: 0.05 });
    rules.forEach(function (el) { io2.observe(el); });
  }

  /* ---- the four figures count up once, when they are on screen ---- */
  var nums = document.querySelectorAll('.num');
  var count = function (el) {
    var raw = el.textContent.trim(), digits = raw.replace(/[^0-9]/g, '');
    if (!digits || digits.length < 2) return;
    var target = parseInt(digits, 10), suffix = el.querySelector('i');
    var label = suffix ? suffix.outerHTML : '';
    var start = performance.now(), dur = 900;
    var step = function (now) {
      var p = Math.min(1, (now - start) / dur), eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(target * eased).toLocaleString('en-US');
      el.innerHTML = raw.replace(/[\d,]+/, val).replace(/<\/?i>.*?<\/i>/, '') + label;
      if (p < 1) requestAnimationFrame(step);
      else el.innerHTML = raw;
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    var io3 = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { count(en.target); io3.unobserve(en.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { io3.observe(el); });
  }

  /* ---- the photograph moves slower than the page: depth, cheaply ---- */
  var band = document.querySelector('.band'), bandImg = band && band.querySelector('img');
  if (band && bandImg) {
    var top = 0, h = 0;
    var measure = function () {
      var r = band.getBoundingClientRect();
      top = r.top + scrollY; h = r.height;
    };
    measure();
    addEventListener('resize', measure);
    var move = function () {
      var vh = innerHeight;
      var seen = scrollY + vh - top;                 /* how far the band has entered */
      if (seen < -vh || seen > h + vh) return;       /* off screen: no work at all */
      var p = (seen - (h + vh) / 2) / (h + vh);      /* -0.5 .. 0.5 across the crossing */
      bandImg.style.transform = 'translate3d(0,' + (p * 34).toFixed(2) + 'px,0)';
    };
    var queued = false;
    addEventListener('scroll', function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { move(); queued = false; });
    }, { passive: true });
    move();
  }

  /* ---- the thread that hangs from the top of the page to the frame ---- */
  var dropSvg = document.getElementById('dropLine');
  if (dropSvg) {
    var heroEl = document.querySelector('.hero2'), frameEl = heroEl && heroEl.querySelector('.frame');
    var drawDrop = function () {
      if (!frameEl) return;
      var hr = heroEl.getBoundingClientRect(), fr = frameEl.getBoundingClientRect();
      dropSvg.setAttribute('viewBox', '0 0 ' + hr.width + ' ' + hr.height);
      var x = fr.left - hr.left + fr.width / 2;
      var y = fr.top - hr.top - 12;
      dropSvg.innerHTML = '<path d="M' + x.toFixed(1) + ' 0C' + (x - 26).toFixed(1) + ' ' + (y * .45).toFixed(1) + ' ' + (x + 22).toFixed(1) + ' ' + (y * .72).toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + '"/>' +
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.6"/>';
    };
    drawDrop();
    addEventListener('load', drawDrop);
    var rt2; addEventListener('resize', function () { clearTimeout(rt2); rt2 = setTimeout(drawDrop, 140); });
  }

  /* ---- the wall: thin threads from one frame to the next ---- */
  var board = document.getElementById('board'), svgT = document.getElementById('threads');
  if (board && svgT) {
    var pairs = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 4], [5, 6], [2, 6]];
    var draw = function () {
      var cards = [].slice.call(board.querySelectorAll('.card'));
      var br = board.getBoundingClientRect();
      svgT.setAttribute('viewBox', '0 0 ' + br.width + ' ' + br.height);
      svgT.setAttribute('width', br.width); svgT.setAttribute('height', br.height);
      var d = '';
      pairs.forEach(function (pr) {
        var a = cards[pr[0]], b = cards[pr[1]];
        if (!a || !b) return;
        var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        var x1 = ra.left - br.left + ra.width / 2, y1 = ra.top - br.top + ra.height / 2;
        var x2 = rb.left - br.left + rb.width / 2, y2 = rb.top - br.top + rb.height / 2;
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var bow = Math.min(70, len * .22);
        var cx = mx - (dy / len) * bow, cy = my + (dx / len) * bow;
        d += 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1);
      });
      svgT.innerHTML = '<path d="' + d + '"/>';
    };
    draw();
    addEventListener('load', draw);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(draw, 140); });
    setTimeout(draw, 600);
  }
})();
