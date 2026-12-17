/* The journey of a water droplet · scroll story and quiz
   No libraries. The scene changes when a text card's top passes about a
   third of the way up the screen (the brand's scroll story rule). */
(function () {
  'use strict';

  // ---------- Scene settings per stage ----------
  // camera: the point to centre on and how far to zoom; drop: where the droplet is.
  var STAGES = {
    1: { camera: [330, 440, 1.2], drop: [260, 520], wide: true },
    2: { camera: [250, 300, 1.25], drop: [270, 290] },
    3: { camera: [680, 170, 1.5], drop: [690, 150] },
    4: { camera: [710, 240, 1.4], drop: [716, 290] },
    5: { camera: [610, 380, 1.4], drop: [625, 414] },
    6: { camera: [620, 540, 1.4], drop: [620, 632] },
    7: { camera: [500, 360, 1.0], drop: [300, 520], wide: true }
  };
  var W = 1000, H = 700;

  var sceneBox = document.querySelector('.story__scene');
  var svg = document.querySelector('.scene');
  var camera = document.querySelector('.camera');
  var droplet = document.querySelector('.droplet');
  var caption = document.getElementById('scene-caption');
  var parts = Array.prototype.slice.call(document.querySelectorAll('.scene-part'));
  var steps = Array.prototype.slice.call(document.querySelectorAll('.story-step'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.stage-nav a'));
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var phoneLayout = window.matchMedia('(max-width: 899px)'); // matches the breakpoint in story.css
  var current = 0;
  var swapTimer = null;

  function fadeMs() {
    var v = getComputedStyle(document.documentElement).getPropertyValue('--tl-duration-fade').trim();
    return parseFloat(v) * (v.indexOf('ms') > -1 ? 1 : 1000) || 0;
  }

  function draw(n) {
    var s = STAGES[n];
    var c = s.camera;
    // On a tall, narrow scene (phones) the sides get cropped and text cards cover
    // the lower part, so zoom out a little on the wide stages and aim higher.
    var box = svg.getBoundingClientRect();
    var aspect = box.height ? box.width / box.height : W / H;
    var narrow = phoneLayout.matches;
    var zoom = c[2] * (s.wide && narrow ? Math.max(0.65, aspect / 1.15) : 1);
    var aimY = narrow ? 0.42 : 0.5;
    camera.style.transform = 'translate(' + (W / 2 - c[0] * zoom) + 'px,' + (H * aimY - c[1] * zoom) + 'px) scale(' + zoom + ')';
    droplet.style.transform = 'translate(' + s.drop[0] + 'px,' + s.drop[1] + 'px)';
    parts.forEach(function (p) {
      p.classList.toggle('is-on', p.getAttribute('data-on').split(' ').indexOf(String(n)) > -1);
    });
    var step = document.getElementById('stage-' + n);
    caption.textContent = step.getAttribute('data-caption');
    sceneBox.setAttribute('data-stage', n);
    navLinks.forEach(function (a, i) {
      if (i + 1 === n) a.setAttribute('aria-current', 'step');
      else a.removeAttribute('aria-current');
    });
  }

  function show(n, instant) {
    if (n === current) return;
    var first = current === 0;
    current = n;
    clearTimeout(swapTimer);
    // Reduced motion: hold the scene still and swap it with a short fade.
    if (reduced.matches && !first && !instant) {
      svg.classList.add('is-swapping');
      swapTimer = setTimeout(function () {
        draw(current);
        svg.classList.remove('is-swapping');
      }, fadeMs());
    } else {
      draw(n);
    }
  }

  function activeStage() {
    var line = window.innerHeight * 0.67;
    var n = 1;
    steps.forEach(function (step) {
      var card = step.querySelector('.step-card');
      if (card.getBoundingClientRect().top <= line) n = Number(step.getAttribute('data-stage'));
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

  // Draw the first scene with no transition, then switch transitions on.
  camera.style.transition = 'none';
  droplet.style.transition = 'none';
  show(activeStage(), true);
  camera.getBoundingClientRect();
  requestAnimationFrame(function () {
    camera.style.transition = '';
    droplet.style.transition = '';
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { if (current) draw(current); onScroll(); });

  // Stage buttons: bring the card into view, move focus to it, show its scene.
  navLinks.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var step = document.querySelector(a.getAttribute('href'));
      if (!step) return;
      e.preventDefault();
      var card = step.querySelector('.step-card');
      var y = window.scrollY + card.getBoundingClientRect().top - window.innerHeight * 0.45;
      window.scrollTo({ top: y, behavior: reduced.matches ? 'auto' : 'smooth' });
      step.focus({ preventScroll: true });
      show(Number(step.getAttribute('data-stage')));
    });
  });

  // ---------- Quiz ----------
  Array.prototype.forEach.call(document.querySelectorAll('.tl-quiz'), function (form) {
    var feedback = form.querySelector('.tl-quiz__feedback');
    var button = form.querySelector('button');
    var inputs = Array.prototype.slice.call(form.querySelectorAll('.tl-option__input'));
    var correct = form.getAttribute('data-correct');
    var reason = form.getAttribute('data-reason');

    function say(label, text) {
      feedback.innerHTML = '';
      if (label) {
        var strong = document.createElement('strong');
        strong.textContent = label;
        feedback.appendChild(strong);
        feedback.appendChild(document.createTextNode(' '));
      }
      feedback.appendChild(document.createTextNode(text));
      feedback.hidden = false;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.hasAttribute('data-answered')) return;
      var picked = inputs.filter(function (i) { return i.checked; })[0];
      if (!picked) {
        say('Error:', 'Choose an answer first, then select Check answer.');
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
        } else if (right === false && input.value === correct) {
          // Show the right answer too, labelled in words, not color alone.
          opt.classList.add('is-correct');
          status.textContent = 'Correct';
        }
        input.disabled = true;
      });
      say(right ? 'Correct.' : 'Not quite.', reason);
      // The answer is now shown, so the button has done its job. Move focus to the feedback.
      button.hidden = true;
      feedback.focus();
    });
  });
})();
