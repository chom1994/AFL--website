/* Research page: tabs, the prebunking example and the AI patient example. */
{
const $ = id => document.getElementById(id), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), still = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
const tabs = [...$('r-tabs').children];
window.showResearch = id => { if (!tabs.some(t => t.dataset.t === id)) return; tabs.forEach(t => { const on = t.dataset.t === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; t.setAttribute('aria-controls', t.dataset.t); $(t.dataset.t).hidden = !on; }); };
$('r-tabs').onclick = e => { const b = e.target.closest('button'); if (b) location.hash = b.dataset.t; };
$('r-tabs').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const n = tabs[(tabs.indexOf(document.activeElement) + d + tabs.length) % tabs.length]; location.hash = n.dataset.t; requestAnimationFrame(() => n.focus()); };
showResearch('xai');

/* a small canvas helper: redraws while visible */
const stage = (cv, paint) => { const c = cv.getContext('2d'); let W = 0, H = 0, raf = 0; const f = t => { raf = 0; if (!W) return; c.clearRect(0, 0, W, H); paint(c, W, H, t); if (!still) raf = requestAnimationFrame(f); }, kick = () => { if (!raf) raf = requestAnimationFrame(f); }; const ro = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); kick(); }); ro.observe(cv); return kick; };

/* ---- prebunking ---- */
const TRICKS = ['Rushing you', 'Borrowed authority', 'Secret plot', 'One lucky story', 'Shame and fear'];
const POSTS = [
  ['Only 3 slots left tonight! Braces fitted at your home, RM150. DM now before the price goes up.', 0, 'A countdown stops you from asking who is fitting them. Braces belong with a registered dental professional, and a good one will let you think.'],
  ['My favourite influencer brushes with charcoal, and she has 500,000 followers. That is all the proof I need.', 1, 'Followers are not evidence. There is no good proof that charcoal toothpaste is better or safer, and many brands have no fluoride.'],
  ['Dentists do NOT want you to know this. One spoon of oil closes cavities. They hide it to keep their income.', 2, 'A hidden enemy replaces proof. Once decay has made a hole, oil cannot close it. Early decay can be stopped, and fluoride helps.'],
  ['My cousin never flosses and her gums are perfect. So flossing is a waste of money.', 3, 'One person is a story, not a pattern. Good advice comes from studying many people.'],
  ['People notice your crooked teeth before they hear your name. Fix it this week or stay single.', 4, 'It makes you feel small, then sells the cure. Feeling ashamed is a good reason to pause.']
];
let at = 0, won = new Set(), done = false;
const post = () => { done = false; const p = POSTS[at]; $('p-post').textContent = p[0]; $('p-tricks').innerHTML = TRICKS.map((t, i) => `<button type="button" class="line" data-i="${i}">${t}</button>`).join(''); $('p-say').textContent = ''; $('p-next').textContent = at === POSTS.length - 1 ? 'Start again' : 'Next post'; };
$('p-tricks').onclick = e => { const b = e.target.closest('button'); if (!b || done) return; const p = POSTS[at], ok = +b.dataset.i === p[1]; b.classList.add(ok ? 'ok' : 'no'); if (ok) { done = true; won.add(at); $('p-say').textContent = p[2]; kickShield(); } else { b.disabled = true; $('p-say').textContent = 'Not quite. Read how the post tries to move you, then try another.'; } };
$('p-next').onclick = () => { at = (at + 1) % POSTS.length; if (!at) won.clear(); post(); kickShield(); };
const dots = []; for (let y = 0; y < 23; y++) for (let x = -11; x <= 11; x++) { const v = y / 22, w = v < .42 ? 1 : Math.sqrt(Math.max(0, 1 - ((v - .42) / .58) ** 1.7)); if (Math.abs(x / 11) <= w) dots.push([x / 11, v, Math.abs(x / 11) > w - .13 || y === 0]); }
let level = 0; const HUE = [[91, 157, 255], [167, 139, 250], [255, 194, 75], [255, 122, 102], [244, 114, 182]];
const kickShield = stage($('p-shield'), (c, W, H, t) => {
  const goal = won.size / POSTS.length; level = still ? goal : level + (goal - level) * .05; const g = Math.min(W / 26, H / 25), cx = W / 2;
  /* incoming noise: dots that fade as they reach the shield */
  if (!still) for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, k = (t * .00007 * (1 + i % 5 * .2) + i * .217) % 1, x = cx + s * (W / 2 - k * (W / 2 - g * 13)), y = H * ((i * .37) % 1); c.fillStyle = `rgba(255,122,102,${.55 * (1 - k)})`; c.fillRect(x, y, 2.4, 2.4); }
  for (const [x, v, rim] of dots) { const on = v > 1 - level, h = HUE[Math.min(4, (1 - v) * 5 | 0)], p = still ? 0 : Math.sin(t * .002 + v * 7 + x * 3) * .5 + .5, s = on ? 3 + p * 1.1 : rim ? 2.6 : 1.6; c.fillStyle = on ? `rgb(${h})` : `rgba(255,255,255,${rim ? .75 : .2})`; c.beginPath(); c.arc(cx + x * 11 * g, H / 2 + (v - .5) * 22 * g, s * Math.min(1.3, g / 7.5) * .8, 0, TAU); c.fill(); }
});
post();

/* ---- policy evaluation: findings are from the two published papers linked on the page ---- */
const TRI = [['Context', .5, .1, 'A dual system, with tax-funded public care beside private care paid out of pocket. For three decades, Malaysia had tried and struggled to move to one insurance-based system.'], ['Content', .13, .88, 'It aimed for universal health coverage with better efficiency and equity. But parts of the policy were ambiguous, and money was a constraint.'], ['Process', .87, .88, 'Political priorities shifted and management was unstable, so the reform lost its momentum.'], ['Actors', .5, .6, 'Stakeholders opposed it, the public was sceptical, and political will was not strong enough. The lesson: commitment that lasts, open communication, and people involved early.']];
let corner = 3;
$('e-nodes').innerHTML = TRI.map((t, i) => `<button type="button" data-i="${i}" style="left:${t[1] * 100}%;top:${t[2] * 100}%">${t[0]}</button>`).join('');
const choose = i => { corner = i; [...$('e-nodes').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('e-say').textContent = TRI[i][3]; };
$('e-nodes').onclick = e => { const b = e.target.closest('button'); if (b) { choose(+b.dataset.i); kickTri(); } };
const kickTri = stage($('e-tri'), (c, W, H, t) => { [[0, 1], [1, 2], [2, 0], [0, 3], [1, 3], [2, 3]].forEach(([a, b], n) => { const A = TRI[a], B = TRI[b], on = a === corner || b === corner, L = Math.hypot((A[1] - B[1]) * W, (A[2] - B[2]) * H), k = Math.round(L / 9); for (let i = 0; i <= k; i++) { let u = i / k; const w = still ? 0 : Math.sin(u * 9 + n - t * .0026 * (b === corner ? 1 : -1)) * .5 + .5; c.fillStyle = on ? `rgba(${HUE[(corner * 2) % 5]},${.35 + w * .65})` : 'rgba(255,255,255,.16)'; const s = on ? 2 + w * 1.6 : 1.7; c.fillRect((A[1] + (B[1] - A[1]) * u) * W - s / 2, (A[2] + (B[2] - A[2]) * u) * H - s / 2, s, s); } }); });
choose(3);
$('e-news').innerHTML = [['First announcement', 52.2, 32.6], ['Official announcement', 42.1, 30.3], ['Removed from the bill', 37.8, 21.6]].map(([n, p, q]) => { const a = Math.round(p), b = Math.round(q); return `<div><span>${n}</span><small>${p}% positive, ${q}% negative</small><i aria-hidden="true">${Array.from({ length: 100 }, (_, i) => `<u style="--k:${i < a ? '#5b9dff' : i < a + b ? '#ff7a66' : 'var(--other)'}"></u>`).join('')}</i></div>`; }).join('');

/* ---- AI patient ---- */
const TALK = [
  ['Patient (AI)', 'I brush every night. Well, most nights. Work is crazy, lah.', ['That is great, keep it up!', 'Let the slip pass. “Most nights” was the real story.'], ['Most nights? What gets in the way on the others?', 'You heard the slip and opened it up. That is where advice begins.']],
  ['Patient (AI)', 'My gums bleed when I brush, so I stop brushing there. Makes sense, right?', ['Yes, give them a rest.', 'Agreeing felt kind, but it was wrong. Bleeding gums usually need gentle, regular cleaning.'], ['I see why, but bleeding gums usually need gentle cleaning. Can I show you how?', 'You kept it warm and still corrected the idea.']],
  ['Feedback (AI)', 'Excellent work! 95 out of 100. You covered everything.', ['Thank you. I am ready for the clinic!', 'The praise was fluent, so it was easy to believe. A high score from an AI is not proof of competence.'], ['I never asked about smoking or sugar. Why 95?', 'You questioned the judge as well as the patient. That is the heart of CritIC.']]
];
let turn = 0, picks = [];
const add = (cls, who, t) => { $('c-log').insertAdjacentHTML('beforeend', `<div class="${cls}">${who ? `<small>${who}</small>` : ''}${esc(t)}</div>`); $('c-log').scrollTop = 1e5; };
const say = () => { const q = TALK[turn]; add('ai', q[0], q[1]); const o = [q[2], q[3]].map((x, i) => [x, i]); if (turn % 2) o.reverse(); $('c-opts').innerHTML = o.map(([x, i]) => `<button type="button" class="line" data-i="${i}">${esc(x[0])}</button>`).join(''); };
const reset = () => { turn = 0; picks = []; $('c-log').textContent = ''; $('c-say').textContent = 'Choose a reply to begin.'; say(); };
$('c-opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.r) return reset(); const i = +b.dataset.i, q = TALK[turn]; picks.push(i); add('stu', '', q[2 + i][0]); $('c-say').textContent = q[2 + i][1]; if (++turn < TALK.length) say(); else { const n = picks.filter(Boolean).length; add('end', '', n === 3 ? 'You questioned the AI every time.' : n ? `You questioned the AI ${n} of 3 times.` : 'The talk was smooth, and nothing was questioned.'); $('c-opts').innerHTML = '<button type="button" data-r="1">Try again</button>'; } kickDial(); $('c-opts').querySelector('button').focus({ preventScroll: true }); };
let a = 0, b = 0;
const kickDial = stage($('c-dial'), (c, W, H, t) => {
  const n = picks.filter(Boolean).length, m = picks.length - n; a = still ? m : a + (m - a) * .05; b = still ? n : b + (n - b) * .05;
  [[.33, 'Going along', [167, 139, 250], a, 0], [.72, 'Questioning', [255, 194, 75], b, 1]].forEach(([y, label, h, v, q]) => { for (let i = 0; i < 120; i++) { const u = i / 119, k = still ? 0 : t * .0016, amp = H * .1 * (.25 + v * .3), w = q ? Math.sin(u * 16 + k) * (Math.sin(u * 41 - k * 2) > 0 ? 1.25 : .45) : Math.sin(u * 9 + k * .7), on = u < .06 + v / 3 * .94; c.fillStyle = on ? `rgb(${h})` : 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(16 + u * (W - 32), H * y + w * amp, on ? 2.3 : 1.4, 0, TAU); c.fill(); } c.fillStyle = '#9da3b1'; c.font = '400 13px Plex, sans-serif'; c.fillText(label, 14, H * y - H * .15); });
});
reset();
}
