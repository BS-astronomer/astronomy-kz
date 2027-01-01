import test from 'node:test';
import assert from 'node:assert/strict';
import { solveKepler, position, period, speed, perihelion, aphelion, fmt, sig } from '../src/lib/kepler.js';
import { fold } from '../src/lib/fold.js';

test('Кеплер теңдеуі барлық e үшін шешіледі', () => {
  for (const e of [0, 0.0167, 0.3, 0.8, 0.967, 0.99])
    for (let M = -10; M <= 10; M += 0.0137) {
      const E = solveKepler(M, e);
      assert.ok(Math.abs(E - e * Math.sin(E) - M) < 1e-10, `e=${e} M=${M}`);
    }
});
test('бірдей уақытта қамтылатын аудандар тең', () => {
  const [a, e, N, K] = [2, 0.7, 12, 4000], areas = [];
  for (let i = 0; i < N; i++) {
    let s = 0, p = position(a, e, (2 * Math.PI * i) / N);
    for (let k = 1; k <= K; k++) {
      const q = position(a, e, (2 * Math.PI * (i + k / K)) / N);
      s += (p.x * q.y - q.x * p.y) / 2; p = q;
    }
    areas.push(s);
  }
  const want = (Math.PI * a * a * Math.sqrt(1 - e * e)) / N;
  for (const s of areas) assert.ok(Math.abs(s / want - 1) < 1e-5);
});
test('нақты денелер: Марс, Галлей кометасы, Жер', () => {
  assert.ok(Math.abs(period(1.5237) - 1.881) < 0.001);
  assert.ok(Math.abs(period(17.834) - 75.3) < 0.1);
  assert.ok(Math.abs(speed(1, 1) - 29.78) < 0.02);
  assert.ok(Math.abs(speed(1.5237, perihelion(1.5237, 0.0934)) - 26.5) < 0.05);
  assert.ok(Math.abs(speed(1.5237, aphelion(1.5237, 0.0934)) - 21.97) < 0.05);
});
test('сан пішімі мен іздеу', () => {
  assert.equal(fmt(27162.4, 1), '27\u00a0162,4');
  assert.equal(sig(0.05796), '0,0580');
  assert.equal(fold('Ғаламшар Қос Өс'), 'галамшар кос ос');
});
