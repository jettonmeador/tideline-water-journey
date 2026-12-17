# The journey of a water droplet

A grade 6 science scroll story from Tideline Learning Studio. Learners follow one droplet through the water cycle (evaporation, condensation, precipitation, runoff, groundwater and collection), then answer a 3-question check for understanding.

Open `index.html` in a browser. No build step and no libraries.

- Desktop: the scene sticks on the left (about 60%) while text cards scroll past on the right.
- Phones: the scene sits at the top and text cards scroll over it.
- Keyboard: numbered stage buttons jump to any stage. A skip link goes straight to the quiz.
- Reduced motion: the scene holds still and swaps with a short fade.
- Phones: a "Describe this scene" toggle in each card. Desktop shows the description under the picture.
- Quiz: Correct / Not quite with a reason, a "Review this stage" link on wrong answers, and a score summary.
- Fonts (Fraunces and Inter) are hosted in `fonts/`, under the SIL Open Font License. The page makes no outside requests.

## Check

```bash
node scripts/check.cjs index.html
```

Follows the brand rules in `CLAUDE.md`.
