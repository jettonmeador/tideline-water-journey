# Milestone 3 report: The journey of a water droplet

17 December 2026 · Tideline Learning Studio sample lesson

Milestone 3 adds the finishing touches before sharing with teachers. All 6 items are done and saved to `main` in both repos.

## What's done

| # | Item | Where | Status |
| --- | --- | --- | --- |
| 1 | Studio footer: made by Tideline Learning Studio, illustrations drawn in code, font credits link, accessibility statement link, last-updated date | All 3 pages (`site.css`) | Done |
| 1a | Accessibility statement, with problems reported on the repo’s GitHub Issues page | `about.html#accessibility` | Done |
| 1b | Font credits (Fraunces and Inter, SIL Open Font License, license files linked) | `about.html#credits` | Done |
| 2 | Share preview: title, description and a 1200 × 630 image with alt text (Open Graph and Twitter card tags) | `index.html`, `assets/share.png` | Done, untested on the live site |
| 3 | Kept out of search engines with `noindex` | All 3 pages | Done |
| 4 | Printable teacher guide: all 7 scenes, key terms, quiz answers with reasons, NGSS MS-ESS2-4 | `teacher.html` | Done |
| 5 | Test plan: what was tested and what wasn’t | `TEST-PLAN.md` | Done |
| 6 | New tokens added to the brand kit and shown in its style guide | `jettonmeador/tideline-brand-kit` | Done |

## The teacher guide

It prints on 3 pages on US Letter and on A4, checked in print preview:

1. **Overview:** the lesson link, the standard (NGSS MS-ESS2-4: *Develop a model to describe the cycling of water through Earth’s systems driven by energy from the sun and the force of gravity*) and 3 learning goals.
2. **All 7 scenes** in a 4-column grid, each with its stage, title, key term and description.
3. **Key terms** (including transpiration from the stage 2 callout) and the **quiz answers**, each with its reason and the stage that wrong answers link back to.

Buttons and the on-screen footer don’t print. A one-line credit with the date prints under the title instead.

The scenes are cut from the lesson’s own drawing by `scripts/build.cjs`, so they always match the lesson. Run it after any change to the scene. It also rebuilds the share image.

## Tokens

The lesson didn’t create new tokens in milestones 1 and 2, but it hard-coded 4 values the studio rules say should be tokens. Those values are now tokens in the lesson and in `tideline-brand-kit`, in each kit’s own naming:

| Lesson (`brand-kit` naming) | tideline-brand-kit | Value | Use for |
| --- | --- | --- | --- |
| `--tl-tap-target` | `--tap-target` (already there, now shown in the guide) | 44px | Minimum tap size |
| `--tl-story-card-width` | `--story-card-width` | 30rem | Scroll story text card width |
| `--tl-story-scene-phone` | `--story-scene-height-phone` | 46svh | Sticky scene height on phones |
| `--tl-duration-loop` | `--duration-loop` | 3s | One cycle of a looping illustration animation |

They’re shown in a new **Sizing and motion** table in the tideline-brand-kit style guide, with copyable code. That kit’s own check (contrast pairings plus axe-core at 1280px and 390px) passes.

**Gap to know about:** tideline-brand-kit has no scroll-story timing or spacing tokens yet: no fade or scene durations, no card gap and no 18px reading size. The older `brand-kit`, which this lesson is built on, has them. The next scroll story built on tideline-brand-kit will need those added first.

## Checks

- **Brand check** (`node scripts/check.cjs index.html teacher.html about.html`): all checks pass at 1280px and 390px. That covers contrast, control borders, no sideways scrolling, defined tokens and no raw hex colors.
- **Lesson behavior,** re-run after the milestone 3 changes:
  - Scene timing, framing and droplet route are unchanged.
  - Keyboard use and reduced motion still work.
  - The quiz, review links, score summary and restart still work.
  - The page makes 0 outside requests and has no console errors.
- **Screenshots** reviewed for the lesson, teacher guide, about page and brand kit table at desktop and phone sizes. The teacher guide was also checked in print preview on Letter and A4.

## Before you share it with teachers

1. **Confirm the live address.** The share tags assume `https://jettonmeador.github.io/tideline-water-journey/`. If the site lives elsewhere, update `og:url`, `og:image` and `twitter:image` in `index.html`, and the lesson link in `teacher.html`.
2. **Test the previews.** Paste the live link into Google Classroom, Teams and Slack. Slack and Teams cache previews, so re-test after any change.
3. **Check the standard.** Many states teach MS-ESS2-4 in grade 6, but wording varies by state.

## Still untested

Full list in `TEST-PLAN.md`. The main ones:

- Real screen-reader users (VoiceOver, NVDA, TalkBack)
- Safari, Firefox and real phones and tablets
- 200% zoom and a 320px-wide screen
- Grade 6 readers and teachers trying it
- Printing from a real browser print dialog. Only Chromium’s PDF output was checked.
