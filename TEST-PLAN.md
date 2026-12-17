# Test plan: The journey of a water droplet

Last updated 17 December 2026, at milestone 3. This records what has been tested, how, and what still needs a person, a device or a browser we haven't used yet.

All automated tests ran in headless Chromium (Playwright) on Linux. Pages were opened from local files, not the live site.

## Tested and passing

### Brand check (`node scripts/check.cjs index.html teacher.html about.html`)

| Check | Result |
| --- | --- |
| Text contrast, WCAG AA, every visible text element | Pass at 1280px and 390px on all 3 pages |
| Form control borders at 3:1 | Pass |
| No sideways scrolling at 390px | Pass on all 3 pages |
| Every `--tl-*` token used is defined | Pass |
| No raw hex colors in project stylesheets | Pass (`components.css`, `site.css`, `story.css`, `teacher.css`) |

The check only sees the page as it loads. Answered quiz states use the brand's own quiz component colors, and the review link uses `--tl-link` on white (above 4.5:1).

### Scroll story

| What | How | Result |
| --- | --- | --- |
| Each stage shows its own scene | Scrolled each card into view at 1280 x 800 and 390 x 844, read `data-stage`, took screenshots | All 7 stages correct at both sizes |
| Scene switches when about a third of the card is on screen | Scrolled in 10px steps and recorded when stage 2 began | Switches at 33–35% of the card visible at 1280, 1440 and 390 wide |
| Subject stays fully in frame | Checked the droplet's box sits inside the picture and the stage buttons sit above it, for every stage | Pass at 1280 and 390 |
| Droplet follows the river in stage 5 | Sampled the droplet mid-flight and measured distance to the river path | 0px from the river at all 8 samples |
| River hidden until stage 5 | Screenshots of stages 1–4 | No river shown |
| Desktop description never covers the scene | Screenshots | Description sits in its own band under the picture |
| Card spacing | Measured | Desktop: a quarter screen between cards. Phone: half a screen, so the previous card has left the picture before the next one is read |

### Keyboard and screen reader basics

| What | Result |
| --- | --- |
| Tab order: skip link, nav, stage buttons, quiz | Correct |
| Enter on a stage button scrolls there, moves focus to the stage and shows its scene | Pass for all 7 stages |
| "Describe this scene" opens with Enter on phones | Pass |
| Quiz with arrow keys and Space, then Check answer | Pass. Focus moves to the feedback |
| "Review this stage" link works from the keyboard | Pass. Focus lands on the stage |
| Stage buttons mark the current one with `aria-current="step"` | Pass |

### Reduced motion

| What | Result |
| --- | --- |
| No looping animations run | 0 running animations |
| Camera and droplet moves are instant, and scenes swap with a 400ms fade | Pass |

### Quiz

| What | Result |
| --- | --- |
| Check answer with nothing chosen | Shows "Error: Choose an answer first, then select Check answer." |
| Wrong answer | "Not quite." plus the reason, the right answer marked "Correct" in words, and a "Review this stage" link to the right stage |
| Right answer | "Correct." plus the reason |
| Score summary after all 3 | Shows "You got N of 3 correct" with a next step |
| Start the quiz again | Clears all 3 questions and moves focus to question 1 |

### Pages, sharing and print

| What | Result |
| --- | --- |
| No requests to other websites (fonts are self-hosted) | 0 outside requests, no console errors |
| `noindex` on all 3 pages | Present |
| Share tags (Open Graph and Twitter card) | Present, with a 1200 x 630 image and alt text |
| Teacher guide in print preview | 3 pages on US Letter and on A4: (1) overview and standard, (2) all 7 scenes, (3) key terms and quiz answers. No section splits across pages. Buttons and the screen footer are hidden. A one-line credit with the date prints under the title |
| Teacher scenes match the lesson | Built from the lesson's own SVG and `STAGES` by `scripts/build.cjs` |

## Not tested yet

### Needs a person

- [ ] **Screen readers** with real users: VoiceOver on iPhone and Mac, NVDA on Windows and TalkBack on Android. We've only checked the markup, roles and focus order.
- [ ] **Grade 6 readers:** a few students reading the stages aloud, to check the reading level and the key terms.
- [ ] **Teachers** reading the teacher guide, and checking the standard against their state's wording.

### Needs a device or browser

- [ ] Safari on iPhone and iPad. Check the sticky scene, `svh` units and smooth scrolling.
- [ ] Firefox and Safari on desktop.
- [ ] A real Android phone. Chromium phone sizes were emulated only.
- [ ] 200% and 400% browser zoom, and a 320px-wide screen (WCAG reflow).
- [ ] Windows High Contrast / forced colors mode.
- [ ] Printing from a real browser's print dialog. We tested Chromium's PDF output only.

### Needs the live site

- [ ] **Share previews:** paste the live link into Google Classroom, Microsoft Teams and Slack. The share tags assume the site is at `https://jettonmeador.github.io/tideline-water-journey/`. If it lives anywhere else, update `og:url`, `og:image` and `twitter:image` in `index.html`. Slack and Teams cache previews, so re-test after any change.
- [ ] Fonts load over https from the live site, with no flash of the fallback font on a slow connection.
- [ ] Confirm `noindex` is served (view source on the live page). Don't add a `robots.txt` block: it stops search engines from seeing the `noindex` tag.

### Open questions for the studio

- [x] Accessibility problems are reported on the repo’s GitHub Issues page (linked from the accessibility statement). This is a sample lesson, so there’s no email address. Issues are switched on for the repo.
- [ ] Check the Issues link from the live site, signed out of GitHub.
- [ ] Neither brand kit has written footer rules. The footer follows the style guide's footer pattern plus this brief.

## How to re-run

```bash
node scripts/check.cjs index.html teacher.html about.html
```

```bash
node scripts/build.cjs
```

Run the build after changing the scene SVG or `STAGES` in `story.js`. It rewrites the teacher guide's scenes and `assets/share.png`.
