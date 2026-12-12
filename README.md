# Amer Karim · The Derivative from First Principles

The chord gradient closing in on the tangent, with the limit table, the exact derivative, the tangent line and a drawing of the three together. In Arabic.

**Live:** https://amerkarim09.github.io/Amer-Karim-First-Principles-Derivative/

## What it does

1. **The exact derivative at a point.** Pick a function, enter `x`, and it gives the value, the derivative, the rule it used and the tangent's equation as `y = mx + c`.
2. **The chord gradient and `h`.** The same point with `h` running from 1 down to 0.0001: the chord gradient at each step, and how far that gradient still is from the exact derivative. On `x²` the gap is exactly `h`, which is the point of the exercise.
3. **The drawing.** The curve, the tangent, and the chord for a step you choose, so the chord can be seen tipping onto the tangent as `h` shrinks.

Functions: `x²`, `x³`, `1/x` and `√x`. The domain of each is respected: `1/x` at zero and `√x` at zero or below are refused rather than evaluated.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
FirstPrinciples.chordGradient('square', 3, 0.1)   // 6.1
FirstPrinciples.derivativeAt('cube', 2)           // 12
FirstPrinciples.limitTable('square', 3)           // five steps, each with chord, exact and gap
FirstPrinciples.tangent('cube', 2)                // { gradient: 12, intercept: -16 }
```

Every refusal throws with an Arabic message the page shows as it is: a step of zero or below, `1/x` at zero, `√x` at zero or a negative number, and an unknown function.

## Tests

```bash
npm test
```

Ten tests with the built-in `node:test` runner: the chord gradient on `x²` at 3, the whole limit table and the gap equalling the step, the derivative and tangent of `x³` at 2, the chords on `1/x` at 2 climbing to −0.25, the chords on `√x` at 4 rising to 0.25 from below, the four function values, six refusals with their Arabic messages, a custom list of steps, the library in a bare `vm` context, and the page loading that same library without a second copy of the functions.

One test expectation of mine was wrong when first written: I asserted the chord on `√x` sits above the tangent. It sits below, because the curve bends downwards. The test was corrected, the library was right.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
