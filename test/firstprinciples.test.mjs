import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import f from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

test('the chord from 3 to 3.1 on x squared has gradient 6.1', () => {
  assert.ok(Math.abs(f.chordGradient('square', 3, 0.1) - 6.1) < 1e-9);
});

test('the chords on x squared at 3 close in on 6', () => {
  const rows = f.limitTable('square', 3);
  assert.equal(rows.length, f.steps.length);
  const chords = rows.map((r) => r.chord);
  assert.ok(Math.abs(chords[0] - 7) < 1e-9);
  assert.ok(Math.abs(chords[1] - 6.1) < 1e-9);
  assert.ok(Math.abs(chords[4] - 6.0001) < 1e-6);
  rows.forEach((r) => {
    assert.ok(Math.abs(r.gap - r.h) < 1e-5, 'for x squared the gap is the step itself');
  });
});

test('the exact derivative of x cubed at 2 is 12 and its tangent is 12x - 16', () => {
  assert.ok(Math.abs(f.derivativeAt('cube', 2) - 12) < 1e-12);
  const t = f.tangent('cube', 2);
  assert.ok(Math.abs(t.gradient - 12) < 1e-12);
  assert.ok(Math.abs(t.intercept + 16) < 1e-9);
  assert.equal(t.atX, 2);
  assert.ok(Math.abs(t.atY - 8) < 1e-12);
});

test('the chords on 1/x at 2 climb up to minus a quarter', () => {
  const rows = f.limitTable('inverse', 2);
  assert.ok(Math.abs(rows[0].chord + 1 / 6) < 1e-9);
  assert.ok(Math.abs(rows[rows.length - 1].chord + 0.25) < 1e-3);
  assert.ok(Math.abs(f.derivativeAt('inverse', 2) + 0.25) < 1e-12);
});

test('the chords on the square root at 4 come up to a quarter', () => {
  const rows = f.limitTable('root', 4);
  const last = rows[rows.length - 1].chord;
  assert.ok(Math.abs(f.derivativeAt('root', 4) - 0.25) < 1e-12);
  assert.ok(Math.abs(last - 0.25) < 1e-3);
  // The square root curve bends downwards, so every chord is shallower than the tangent.
  assert.ok(rows[0].chord < 0.25, 'the chord sits below the tangent');
  assert.ok(Math.abs(rows[0].chord - (Math.sqrt(5) - 2)) < 1e-12);
});

test('the function values themselves are right', () => {
  assert.ok(Math.abs(f.value('square', 3) - 9) < 1e-12);
  assert.ok(Math.abs(f.value('cube', 2) - 8) < 1e-12);
  assert.ok(Math.abs(f.value('inverse', 4) - 0.25) < 1e-12);
  assert.ok(Math.abs(f.value('root', 4) - 2) < 1e-12);
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => f.chordGradient('square', 3, 0), /الخطوة h لازم تكون أكبر من صفر/);
  assert.throws(() => f.chordGradient('square', 3, -0.1), /الخطوة h لازم تكون أكبر من صفر/);
  assert.throws(() => f.derivativeAt('inverse', 0), /مش معرّفة عند الصفر/);
  assert.throws(() => f.derivativeAt('root', 0), /مش معرّفة عند الصفر/);
  assert.throws(() => f.derivativeAt('root', -4), /مش معرّفة عند الصفر/);
  assert.throws(() => f.byKey('nope'), /الدالة غير معروفة/);
});

test('a custom list of steps is honoured, and the default is five steps', () => {
  assert.equal(f.limitTable('square', 1).length, 5);
  const rows = f.limitTable('square', 1, [0.5, 0.05]);
  assert.equal(rows.length, 2);
  assert.ok(Math.abs(rows[0].chord - 2.5) < 1e-9);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.FirstPrinciples);
  assert.ok(Math.abs(sandbox.FirstPrinciples.derivativeAt('square', 5) - 10) < 1e-12);
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('FirstPrinciples.limitTable'));
  assert.ok(pageSource.includes('FirstPrinciples.chordGradient'));
  assert.ok(pageSource.includes('FirstPrinciples.tangent'));
  assert.ok(!/function \(x\) \{ return x \* x; \}/.test(pageSource), 'the page must not carry its own copy of the functions');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
