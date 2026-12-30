import { counts, generate, MAX, STRONG_MAX } from './lotto.js';
const $ = id => document.getElementById(id);
const LABEL = { weighted: 'עדיפות לנפוצים', mix: 'נפוצים ונדירים', all: 'כל ההיסטוריה', 100: '100 אחרונות' };
const HOW = {
  weighted: 'כל המספרים משתתפים. לנפוץ ביותר יש משקל גדול פי 3 מלנדיר ביותר.',
  mix: 'שלושה מספרים מתוך 12 הנפוצים ושלושה מתוך 12 הנדירים. החזק נבחר מבין שני הנפוצים ושני הנדירים.',
};
const fmt = iso => iso.split('-').reverse().map(Number).join('.');
const picked = n => document.querySelector(`input[name=${n}]:checked`).value;
const line = c => `${c.nums.join(', ')} | חזק: ${c.strong}`;
let draws = [], stats, current = null, past = [];

function drawBalls() {
  const vals = current ? [...current.nums, current.strong] : Array(7).fill('');
  $('balls').replaceChildren(...vals.map((v, i) => {
    const b = document.createElement('span');
    b.className = `ball ${i === 6 ? 's' : ''} ${current ? 'pop' : 'empty'}`;
    b.style.setProperty('--i', i);
    b.textContent = v;
    return b;
  }));
}

function cells(el, c, max) {
  const v = c.slice(1), lo = Math.min(...v), span = Math.max(...v) - lo || 1;
  el.replaceChildren(...Array.from({ length: max }, (_, i) => {
    const li = document.createElement('li'), s = document.createElement('strong'), k = document.createElement('small');
    li.dataset.n = i + 1;
    li.style.setProperty('--f', (0.08 + 0.92 * (c[i + 1] - lo) / span).toFixed(3));
    s.textContent = i + 1; k.textContent = c[i + 1];
    li.append(s, k);
    return li;
  }));
}

function mark() {
  document.querySelectorAll('#grid li').forEach(l => l.classList.toggle('on', !!current?.nums.includes(+l.dataset.n)));
  document.querySelectorAll('#strongGrid li').forEach(l => l.classList.toggle('on', current?.strong === +l.dataset.n));
}

function refresh() {
  const set = picked('range') === 'all' ? draws : draws.slice(-100);
  stats = counts(set);
  cells($('grid'), stats.main, MAX);
  cells($('strongGrid'), stats.strong, STRONG_MAX);
  $('statNote').textContent = `${set.length.toLocaleString('he-IL')} הגרלות, מ־${fmt(set[0][1])} עד ${fmt(set.at(-1)[1])}. גובה הצבע מדגיש את ההבדל בין הנדיר לנפוץ.`;
  $('how').textContent = HOW[picked('method')];
  mark();
}

function renderPast() {
  $('past').hidden = !past.length;
  $('list').replaceChildren(...past.map(c => {
    const li = document.createElement('li'), n = document.createElement('bdi'), i = document.createElement('i'), b = document.createElement('b');
    n.dir = 'ltr';
    n.append(...c.nums.map(x => Object.assign(document.createElement('span'), { textContent: x })));
    b.textContent = c.strong; n.append(b);
    i.textContent = `${LABEL[c.method]}, ${LABEL[c.range]}`;
    li.append(n, i);
    return li;
  }));
}

let timer;
function toast(t) {
  $('toast').textContent = t; $('toast').classList.add('show');
  clearTimeout(timer); timer = setTimeout(() => $('toast').classList.remove('show'), 1800);
}
async function copy(text, ok) {
  try { await navigator.clipboard.writeText(text); toast(ok); }
  catch { toast('ההעתקה נחסמה בדפדפן'); }
}

$('go').onclick = () => {
  const method = picked('method');
  current = { ...generate(stats, method), method, range: picked('range') };
  past.unshift(current);
  drawBalls(); mark(); renderPast();
  $('copy').disabled = false;
  $('say').textContent = `הטור: ${line(current)}`;
  navigator.vibrate?.(12);
};
$('copy').onclick = () => copy(line(current), 'הטור הועתק');
$('copyAll').onclick = () => copy(past.map(line).join('\n'), 'כל הטורים הועתקו');
$('clear').onclick = () => {
  past = []; current = null; $('copy').disabled = true; $('say').textContent = '';
  drawBalls(); mark(); renderPast(); $('go').focus();
};
document.querySelectorAll('input[type=radio]').forEach(r => r.addEventListener('change', refresh));

drawBalls();
try {
  const r = await fetch('data/draws.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error(r.status);
  ({ draws } = await r.json());
  refresh();
  const [no, date] = draws.at(-1), old = (Date.now() - Date.parse(date)) / 864e5 > 10;
  $('fresh').textContent = `${old ? 'ייתכן שהנתונים אינם עדכניים. ' : ''}ההגרלה האחרונה בנתונים: ${no}, ${fmt(date)}`;
  $('fresh').classList.toggle('bad', old);
  $('go').disabled = false;
} catch {
  $('fresh').textContent = 'טעינת התוצאות נכשלה. כדאי לרענן את הדף.';
  $('fresh').classList.add('bad');
}
