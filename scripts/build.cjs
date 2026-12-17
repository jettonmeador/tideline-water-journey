#!/usr/bin/env node
/*
  Build the parts of the project that are made from the lesson itself:
    1. the 7 scene pictures in teacher.html (between the scenes:start and
       scenes:end markers), cut from the scene SVG in index.html, and
    2. assets/share.png, the 1200 x 630 share preview image.
  Scene framing, droplet positions and which parts show at each stage come
  from STAGES in story.js and the data-on attributes in index.html, so the
  teacher guide always matches the lesson. Run it after changing the scene:

    node scripts/build.cjs

  Needs Playwright with Chromium (same as scripts/check.cjs).
*/
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

// STAGES is a plain object literal in story.js (our own file).
const m = read('story.js').match(/var STAGES = (\{[\s\S]*?\n  \});/);
if (!m) throw new Error('Could not find STAGES in story.js');
const STAGES = Function('return ' + m[1])();

(async () => {
  const browser = await chromium.launch();
  // No JavaScript: we want the scene as drawn, without the live camera.
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('file://' + path.join(root, 'index.html'));

  const cut = (n, aspect, pad, dropScale, idPrefix) => page.evaluate(({ n, s, aspect, pad, dropScale, idPrefix }) => {
    const svg = document.querySelector('.scene').cloneNode(true);
    svg.querySelectorAll('.scene-part').forEach(p => {
      if (p.getAttribute('data-on').split(' ').indexOf(String(n)) < 0) p.remove();
      else { p.removeAttribute('class'); p.removeAttribute('data-on'); p.removeAttribute('pathLength'); }
    });
    // Frame: the stage's box, grown to the target shape, plus padding.
    let [x0, y0, x1, y1] = s.frame;
    let w = x1 - x0, h = y1 - y0;
    if (w / h < aspect) { const nw = h * aspect; x0 -= (nw - w) / 2; w = nw; }
    else { const nh = w / aspect; y0 -= (nh - h) / 2; h = nh; }
    x0 -= w * pad; y0 -= h * pad; w *= 1 + 2 * pad; h *= 1 + 2 * pad;
    svg.setAttribute('viewBox', [x0, y0, w, h].map(v => Math.round(v)).join(' '));
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    const scale = Math.max(1, w / dropScale);
    svg.querySelector('.droplet').setAttribute('transform', `translate(${s.drop[0]} ${s.drop[1]}) scale(${scale.toFixed(2)})`);
    svg.removeAttribute('class');
    svg.removeAttribute('aria-labelledby');
    svg.setAttribute('aria-labelledby', idPrefix + n);
    svg.setAttribute('role', 'img');
    const step = document.getElementById('stage-' + n);
    return {
      svg: svg.outerHTML.replace(/\n\s*<!--[\s\S]*?-->/g, '').replace(/\n\s*\n/g, '\n'),
      title: step.querySelector('h3').textContent.trim(),
      term: step.querySelector('.term').textContent.trim(),
      desc: step.querySelector('.scene-desc p').textContent.trim()
    };
  }, { n, s: STAGES[n], aspect, pad, dropScale, idPrefix });

  // 1. Teacher guide scenes
  const items = [];
  for (let n = 1; n <= 7; n++) {
    const c = await cut(n, 4 / 3, 0.04, 700, 'scene-desc-');
    items.push(`      <li>
        <figure class="scene-card">
          ${c.svg}
          <figcaption>
            <span class="tl-label">Stage ${n} of 7</span>
            <span class="scene-card__title">${c.title}</span>
            <span class="scene-card__term">Key term: ${c.term}</span>
            <span class="scene-card__desc" id="scene-desc-${n}">${c.desc}</span>
          </figcaption>
        </figure>
      </li>`);
  }
  let teacher = read('teacher.html');
  teacher = teacher.replace(/(<!-- scenes:start[^>]*-->)[\s\S]*?(<!-- scenes:end -->)/, `$1\n${items.join('\n')}\n$2`);
  fs.writeFileSync(path.join(root, 'teacher.html'), teacher);
  console.log('teacher.html: 7 scenes written');

  // 2. Share image: the whole loop (stage 7), 1200 x 630, no text in the image.
  const share = await cut(7, 1200 / 630, 0.03, 800, 'share-');
  const shot = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await shot.setContent(`<!DOCTYPE html><style>html,body{margin:0}svg{display:block;width:1200px;height:630px}</style>${share.svg}`);
  await shot.screenshot({ path: path.join(root, 'assets/share.png') });
  console.log('assets/share.png: 1200 x 630 written');

  await browser.close();
})();
