import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { counts, generate, weights } from '../site/lotto.js';
const { draws } = JSON.parse(readFileSync(new URL('../site/data/draws.json', import.meta.url)));

test('data is complete and valid', () => {
  draws.forEach(([no, date, n, s], i) => {
    assert.equal(no, draws[0][0] + i);
    if (i) assert.ok(date >= draws[i - 1][1]);
    assert.ok(new Set(n).size === 6 && Math.min(...n) >= 1 && Math.max(...n) <= 37 && s >= 1 && s <= 7);
  });
});
for (const [range, set] of [['all', draws], ['100', draws.slice(-100)]]) {
  const c = counts(set);
  test(`counts add up: ${range}`, () => {
    assert.equal(c.main.reduce((a, b) => a + b), set.length * 6);
    assert.equal(c.strong.reduce((a, b) => a + b), set.length);
  });
  for (const m of ['weighted', 'mix']) test(`columns are valid: ${range} ${m}`, () => {
    const rank = c.main.map((_, i) => i).slice(1).sort((a, b) => c.main[b] - c.main[a] || a - b);
    for (let i = 0; i < 20000; i++) {
      const { nums, strong } = generate(c, m);
      assert.ok(new Set(nums).size === 6 && nums[0] >= 1 && nums[5] <= 37 && strong >= 1 && strong <= 7);
      if (m === 'mix') {
        assert.equal(nums.filter(n => rank.slice(0, 12).includes(n)).length, 3);
        assert.equal(nums.filter(n => rank.slice(-12).includes(n)).length, 3);
      }
    }
  });
  test(`frequent numbers are favoured: ${range}`, () => {
    const hit = Array(38).fill(0), st = Array(8).fill(0), N = 60000;
    for (let i = 0; i < N; i++) { const g = generate(c, 'weighted'); g.nums.forEach(n => hit[n]++); st[g.strong]++; }
    const hi = c.main.indexOf(Math.max(...c.main)), lo = c.main.indexOf(Math.min(...c.main.slice(1)), 1);
    assert.ok(hit[hi] > hit[lo] * 2);
    const w = weights(c.strong), sum = w.reduce((a, b) => a + b);
    for (let s = 1; s <= 7; s++) assert.ok(Math.abs(st[s] / N - w[s] / sum) < 0.01);
  });
}
