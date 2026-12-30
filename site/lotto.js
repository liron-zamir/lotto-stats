// Pure logic: frequency counts and column generation.
export const MAX = 37, STRONG_MAX = 7, PICK = 6, POOL = 12, STRONG_POOL = 2;

export function counts(draws) {
  const main = Array(MAX + 1).fill(0), strong = Array(STRONG_MAX + 1).fill(0);
  for (const [, , nums, s] of draws) { nums.forEach(n => main[n]++); strong[s]++; }
  return { main, strong };
}

export function secureRandom() {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] / 2 ** 32;
}

const values = c => c.slice(1).map((_, i) => i + 1);

// The rarest number weighs 1, the most frequent weighs 3, the rest fall in between.
export function weights(c) {
  const v = c.slice(1), lo = Math.min(...v), span = Math.max(...v) - lo;
  return c.map((x, i) => (i === 0 ? 0 : span ? 1 + 2 * (x - lo) / span : 1));
}

function sample(pool, k, weight, rnd) {
  const left = [...pool], out = [];
  while (out.length < k) {
    let r = rnd() * left.reduce((s, n) => s + weight(n), 0), i = 0;
    while (i < left.length - 1 && (r -= weight(left[i])) >= 0) i++;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}

export function generate({ main, strong }, method, rnd = secureRandom) {
  let nums, s;
  if (method === 'mix') {
    const rank = c => values(c).sort((a, b) => c[b] - c[a] || a - b);
    const m = rank(main), t = rank(strong), one = () => 1;
    nums = [...sample(m.slice(0, POOL), PICK / 2, one, rnd), ...sample(m.slice(-POOL), PICK / 2, one, rnd)];
    [s] = sample([...t.slice(0, STRONG_POOL), ...t.slice(-STRONG_POOL)], 1, one, rnd);
  } else {
    const w = weights(main), ws = weights(strong);
    nums = sample(values(main), PICK, n => w[n], rnd);
    [s] = sample(values(strong), 1, n => ws[n], rnd);
  }
  return { nums: nums.sort((a, b) => a - b), strong: s };
}
