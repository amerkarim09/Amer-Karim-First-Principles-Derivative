/*
 * The derivative from first principles: the chord gradient closing in on the tangent.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FirstPrinciples = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var FUNCTIONS = [
    { key: 'square', label: 'x²', f: function (x) { return x * x; }, d: function (x) { return 2 * x; }, dText: '2x', domain: 'all' },
    { key: 'cube', label: 'x³', f: function (x) { return x * x * x; }, d: function (x) { return 3 * x * x; }, dText: '3x²', domain: 'all' },
    { key: 'inverse', label: '1/x', f: function (x) { return 1 / x; }, d: function (x) { return -1 / (x * x); }, dText: '−1/x²', domain: 'notZero' },
    { key: 'root', label: '√x', f: function (x) { return Math.sqrt(x); }, d: function (x) { return 1 / (2 * Math.sqrt(x)); }, dText: '1/(2√x)', domain: 'positive' }
  ];

  var STEPS = [1, 0.1, 0.01, 0.001, 0.0001];

  function fail(message) {
    throw new Error(message);
  }

  function byKey(key) {
    for (var i = 0; i < FUNCTIONS.length; i += 1) {
      if (FUNCTIONS[i].key === key) return FUNCTIONS[i];
    }
    fail('الدالة غير معروفة: ' + key);
  }

  function checkPoint(item, x) {
    var v = Number(x);
    if (!isFinite(v)) fail('النقطة لازم تكون رقم');
    if (item.domain === 'notZero' && Math.abs(v) < 1e-12) fail('الدالة 1/x مش معرّفة عند الصفر');
    if (item.domain === 'positive' && v <= 0) fail('الدالة √x مش معرّفة عند الصفر أو الأعداد السالبة');
    return v;
  }

  function value(key, x) {
    var item = byKey(key);
    return item.f(checkPoint(item, x));
  }

  // The gradient of the chord from x to x + h.
  function chordGradient(key, x, h) {
    var item = byKey(key);
    var at = checkPoint(item, x);
    var step = Number(h);
    if (!isFinite(step) || step <= 0) fail('الخطوة h لازم تكون أكبر من صفر');
    var second = at + step;
    if (item.domain === 'positive' && second <= 0) fail('الخطوة h بتخرج بره مجال الدالة');
    if (item.domain === 'notZero' && Math.abs(second) < 1e-12) fail('الخطوة h بتخرج بره مجال الدالة');
    return (item.f(second) - item.f(at)) / step;
  }

  // The exact derivative at x, the number the chords are closing in on.
  function derivativeAt(key, x) {
    var item = byKey(key);
    return item.d(checkPoint(item, x));
  }

  // The chord gradients as h shrinks, with how far each one is from the exact value.
  function limitTable(key, x, steps) {
    var at = checkPoint(byKey(key), x);
    var list = steps && steps.length ? steps : STEPS;
    var exact = derivativeAt(key, at);
    return list.map(function (h) {
      var chord = chordGradient(key, at, h);
      return { h: h, chord: chord, exact: exact, gap: chord - exact };
    });
  }

  // The line through (x, f(x)) with the exact gradient, as y = m x + c.
  function tangent(key, x) {
    var at = checkPoint(byKey(key), x);
    var m = derivativeAt(key, at);
    var c = byKey(key).f(at) - m * at;
    return { gradient: m, intercept: c, atX: at, atY: byKey(key).f(at) };
  }

  return {
    functions: FUNCTIONS,
    steps: STEPS,
    byKey: byKey,
    value: value,
    chordGradient: chordGradient,
    derivativeAt: derivativeAt,
    limitTable: limitTable,
    tangent: tangent
  };
});
