/* The journey of a water droplet · scroll story and quiz
   No libraries. A stage begins once about a third of its text card has
   scrolled onto the screen, so the scene is already moving as you start
   to read. */
(function () {
  'use strict';

  // ---------- Scene settings per stage (world units: the art is drawn on a 1000 x 700 grid) ----------
  // frame: the box that must stay fully in view [left, top, right, bottom].
  // drop:  where the droplet ends up.
  // path:  the curved route the droplet takes to get here from the stage before.
  var STAGES = {
    1: { frame: [70, 50, 1000, 700], drop: [260, 520] },
    2: { frame: [40, 0, 440, 560], drop: [270, 290], path: 'M260 520C250 450 290 380 270 290' },
    3: { frame: [530, 50, 860, 260], drop: [690, 150], path: 'M270 290C300 180 520 110 690 150' },
    4: { frame: [580, 80, 880, 330], drop: [768, 244], path: 'M690 150C700 200 740 220 768 244' },
    5: { frame: [420, 200, 810, 500], drop: [625, 420], path: 'M768 244C745 285 760 300 720 335S640 380 625 420' },
    6: { frame: [480, 380, 830, 700], drop: [615, 632], path: 'M625 420C622 480 610 560 615 632' },
    7: { frame: [70, 50, 1000, 700], drop: [300, 520], path: 'M615 632C560 640 500 640 460 620S340 540 300 520' }
  };
  var MAX_ZOOM = 1.8;   // close-ups never zoom past this
  var PAD = 16;         // breathing room inside the picture frame, in screen pixels
  var DROP_MIN = 0.8;   // keep the droplet readable when the camera zooms out

  var frameEl = document.querySelector('.scene-frame');
  var sceneBox = document.querySelector('.story__scene');
  var svg = document.querySelector('.scene');
  var camera = document.querySelector('.camera');
  var droplet = document.querySelector('.droplet');
  var caption = document.getElementById('scene-caption');
  var parts = Array.prototype.slice.call(document.querySelectorAll('.scene-part'));
  var steps = Array.prototype.slice.call(document.querySelectorAll('.story-step'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.stage-nav a'));
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  var current = 0;      // stage on screen
  var swapTimer = null;
  var zoom = 1;
  var drop = { x: STAGES[1].drop[0], y: STAGES[1].drop[1], s: 1 };
  var flight = null;    // the droplet's running animation, if any

  // A helper path, never drawn, used to measure points along the droplet's routes.
  var route = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  route.setAttribute('fill', 'none');
  route.setAttribute('stroke', 'none');
  camera.appendChild(route);

  function cssMs(name) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return parseFloat(v) * (v.indexOf('ms') > -1 ? 1 : 1000) || 0;
  }

  // The brand easing, cubic-bezier(0.2, 0, 0, 1), solved for x.
  function ease(x) {
    var x1 = 0.2, y1 = 0, x2 = 0, y2 = 1, t = x;
    function bez(t, a, b) { var u = 1 - t; return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t; }
    for (var i = 0; i < 8; i++) {
      var dx = bez(t, x1, x2) - x;
      var d = 3 * (1 - t) * (1 - t) * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t * t * (1 - x2);
      if (Math.abs(dx) < 1e-4 || !d) break;
      t = Math.min(1, Math.max(0, t - dx / d));
    }
    return bez(t, y1, y2);
  }

  // ---------- Camera: fit the stage's frame box inside the picture ----------
  function fitCamera(n) {
    var r = frameEl.getBoundingClientRect();
    var w = Math.max(1, r.width), h = Math.max(1, r.height);
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    var f = STAGES[n].frame;
    var bw = f[2] - f[0], bh = f[3] - f[1];
    zoom = Math.min((w - 2 * PAD) / bw, (h - 2 * PAD) / bh, MAX_ZOOM);
    var cx = (f[0] + f[2]) / 2, cy = (f[1] + f[3]) / 2;
    camera.style.transform = 'translate(' + (w / 2 - cx * zoom) + 'px,' + (h / 2 - cy * zoom) + 'px) scale(' + zoom + ')';
  }
  function dropScaleFor() { return Math.max(1, DROP_MIN / zoom); }

  function placeDrop(x, y, s) {
    drop.x = x; drop.y = y; drop.s = s;
    droplet.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s.toFixed(3) + ')');
  }

  // ---------- Droplet: travel a curved route ----------
  function flyTo(from, to) {
    if (flight) cancelAnimationFrame(flight);
    flight = null;
    var target = STAGES[to].drop, endScale = dropScaleFor();
    var ms = cssMs('--tl-duration-scene');
    if (!ms || from === to) { placeDrop(target[0], target[1], endScale); return; }

    var start = { x: drop.x, y: drop.y, s: drop.s };
    var fromPt = STAGES[from] ? STAGES[from].drop : null;
    var atStart = fromPt && Math.abs(fromPt[0] - start.x) < 1 && Math.abs(fromPt[1] - start.y) < 1;
    var reverse = false;
    if (atStart && to === from + 1) route.setAttribute('d', STAGES[to].path);
    else if (atStart && to === from - 1) { route.setAttribute('d', STAGES[from].path); reverse = true; }
    else {
      // Any other jump (stage buttons, or a change mid-flight): a gentle arc.
      var mx = (start.x + target[0]) / 2, my = Math.min(start.y, target[1]) - 120;
      route.setAttribute('d', 'M' + start.x + ' ' + start.y + 'Q' + mx + ' ' + my + ' ' + target[0] + ' ' + target[1]);
    }
    var len = route.getTotalLength();
    var t0 = null;
    function step(now) {
      if (t0 === null) t0 = now;
      var p = Math.min(1, (now - t0) / ms);
      var e = ease(p);
      var pt = route.getPointAtLength(len * (reverse ? 1 - e : e));
      placeDrop(pt.x, pt.y, start.s + (endScale - start.s) * e);
      flight = p < 1 ? requestAnimationFrame(step) : null;
    }
    flight = requestAnimationFrame(step);
  }

  function draw(n, from) {
    fitCamera(n);
    flyTo(from, n);
    parts.forEach(function (p) {
      p.classList.toggle('is-on', p.getAttribute('data-on').split(' ').indexOf(String(n)) > -1);
    });
    caption.textContent = document.querySelector('#stage-' + n + ' .scene-desc p').textContent;
    sceneBox.setAttribute('data-stage', n);
    navLinks.forEach(function (a, i) {
      if (i + 1 === n) a.setAttribute('aria-current', 'step');
      else a.removeAttribute('aria-current');
    });
  }

  function show(n) {
    if (n === current) return;
    var from = current;
    current = n;
    clearTimeout(swapTimer);
    // Reduced motion: hold the scene still and swap it with a short fade.
    if (reduced.matches && from) {
      svg.classList.add('is-swapping');
      swapTimer = setTimeout(function () {
        draw(current, from);
        svg.classList.remove('is-swapping');
      }, cssMs('--tl-duration-fade'));
    } else {
      draw(n, from);
    }
  }

  // A stage begins once about a third of its card is on screen.
  function activeStage() {
    var n = 1;
    steps.forEach(function (step) {
      var r = step.querySelector('.step-card').getBoundingClientRect();
      if (r.top <= window.innerHeight - r.height / 3) n = Number(step.getAttribute('data-stage'));
    });
    return n;
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      show(activeStage());
    });
  }

  // Re-frame without animation when the picture changes size.
  function refit() {
    if (!current) return;
    camera.style.transition = 'none';
    fitCamera(current);
    camera.getBoundingClientRect();
    camera.style.transition = '';
    if (!flight) placeDrop(STAGES[current].drop[0], STAGES[current].drop[1], dropScaleFor());
  }

  // First scene: no transition.
  camera.style.transition = 'none';
  current = activeStage();
  draw(current, current);
  camera.getBoundingClientRect();
  requestAnimationFrame(function () { camera.style.transition = ''; });

  window.addEventListener('scroll', onScroll, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(refit).observe(frameEl);
  else window.addEventListener('resize', refit);

  // ---------- Going to a stage from a link (stage buttons, quiz review links) ----------
  function goToStage(step) {
    var card = step.querySelector('.step-card');
    var y = window.scrollY + card.getBoundingClientRect().top - window.innerHeight * 0.4;
    window.scrollTo({ top: y, behavior: reduced.matches ? 'auto' : 'smooth' });
    step.focus({ preventScroll: true });
    show(Number(step.getAttribute('data-stage')));
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.stage-nav a, .review-link');
    if (!a) return;
    var step = document.querySelector(a.getAttribute('href'));
    if (!step) return;
    e.preventDefault();
    goToStage(step);
  });

  // ---------- Quiz ----------
  var summary = document.querySelector('.quiz-summary');
  var summaryScore = summary.querySelector('.quiz-score');
  var summaryNote = summary.querySelector('.quiz-summary__note');
  var questions = [];

  function updateSummary() {
    var answered = questions.filter(function (q) { return q.result !== null; });
    if (answered.length < questions.length) { summary.hidden = true; return; }
    var score = answered.filter(function (q) { return q.result; }).length;
    summaryScore.textContent = score;
    summaryNote.textContent = score === questions.length
      ? 'You followed the droplet all the way around the cycle. The same water keeps moving between the ocean, the sky and the land.'
      : 'Look back at the stage linked under each “Not quite” answer, then start the quiz again when you’re ready.';
    summary.hidden = false;
  }

  Array.prototype.forEach.call(document.querySelectorAll('.tl-quiz'), function (form) {
    var feedback = form.querySelector('.tl-quiz__feedback');
    var button = form.querySelector('button');
    var inputs = Array.prototype.slice.call(form.querySelectorAll('.tl-option__input'));
    var correct = form.getAttribute('data-correct');
    var reason = form.getAttribute('data-reason');
    var q = { form: form, result: null };
    questions.push(q);

    function say(label, text, withReview) {
      feedback.textContent = '';
      var strong = document.createElement('strong');
      strong.textContent = label;
      feedback.appendChild(strong);
      feedback.appendChild(document.createTextNode(' ' + text));
      if (withReview) {
        feedback.appendChild(document.createElement('br'));
        var a = document.createElement('a');
        a.className = 'review-link';
        a.href = '#stage-' + form.getAttribute('data-review');
        a.textContent = 'Review this stage: ' + form.getAttribute('data-review-name');
        feedback.appendChild(a);
      }
      feedback.hidden = false;
    }

    q.clear = function () {
      form.removeAttribute('data-answered');
      inputs.forEach(function (input) {
        input.disabled = false;
        input.checked = false;
        var opt = input.closest('.tl-option');
        opt.classList.remove('is-correct', 'is-incorrect');
        opt.querySelector('.tl-option__status').textContent = '';
      });
      feedback.hidden = true;
      feedback.textContent = '';
      button.hidden = false;
      q.result = null;
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.hasAttribute('data-answered')) return;
      var picked = inputs.filter(function (i) { return i.checked; })[0];
      if (!picked) {
        say('Error:', 'Choose an answer first, then select Check answer.', false);
        return;
      }
      var right = picked.value === correct;
      form.setAttribute('data-answered', '');
      inputs.forEach(function (input) {
        var opt = input.closest('.tl-option');
        var status = opt.querySelector('.tl-option__status');
        if (input === picked) {
          opt.classList.add(right ? 'is-correct' : 'is-incorrect');
          status.textContent = right ? 'Correct' : 'Not quite';
        } else if (!right && input.value === correct) {
          // Show the right answer too, labelled in words, not color alone.
          opt.classList.add('is-correct');
          status.textContent = 'Correct';
        }
        input.disabled = true;
      });
      say(right ? 'Correct.' : 'Not quite.', reason, !right);
      q.result = right;
      // The answer is now shown, so the button has done its job. Move focus to the feedback.
      button.hidden = true;
      feedback.focus();
      updateSummary();
    });
  });

  summary.querySelector('.quiz-restart').addEventListener('click', function () {
    questions.forEach(function (q) { q.clear(); });
    updateSummary();
    var firstForm = questions[0].form;
    firstForm.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    firstForm.querySelector('.tl-option__input').focus({ preventScroll: true });
  });
})();
