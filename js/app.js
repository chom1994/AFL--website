{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* ---- hero buttons ---- */
let auto = 0;
const pick = i => {
  morphTo(i); const s = CV.shapes[i];
  [...$('morph').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('cap').innerHTML = `${esc(s.text)}<br><a href="${s.to}"${s.topic ? ` data-topic="${s.topic}"` : ''}>${esc(s.link)}</a>`;
};
$('morph').innerHTML = CV.shapes.map(s => `<button type="button" style="--k:${s.color}">${esc(s.name)}</button>`).join('');
$('morph').onclick = e => { const i = [...$('morph').children].indexOf(e.target.closest('button')); if (i >= 0) pick(i); };
$('cap').onclick = e => { const k = e.target.dataset.topic; if (k) { topic = CV.topics.indexOf(k); $('q').value = ''; papers(); } };
pick(0);

/* ---- dental chart ---- */
/* FDI numbers, clockwise from upper right wisdom tooth; talks run in the same order, oldest first. */
const FDI = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28, 38, 37, 36, 35, 34, 33, 32, 31, 41, 42, 43, 44, 45, 46, 47, 48];
const names = ['', 'central incisor', 'lateral incisor', 'canine', 'first premolar', 'second premolar', 'first molar', 'second molar', 'wisdom tooth'];
const size = [0, [21, 13], [18, 13], [18, 17], [18, 22], [19, 23], [28, 27], [27, 27], [24, 24]];
const nameOf = f => `${(f / 10 | 0) < 3 ? 'Upper' : 'Lower'} ${[1, 4].includes(f / 10 | 0) ? 'right' : 'left'} ${names[f % 10]}`;
/* place teeth edge to edge along a half ellipse */
const arch = (list, up) => {
  const A = 178, B = up ? 246 : 232, cy = up ? 296 : 344, pts = []; let len = 0;
  for (let i = 0; i <= 600; i++) { const a = Math.PI * (1 - i / 600), x = 260 + A * Math.cos(a), y = cy - (up ? 1 : -1) * B * Math.sin(a); if (i) len += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]); pts.push([x, y, len]); }
  const tot = list.reduce((s, f) => s + size[f % 10][0] * 2, 0); let run = 0;
  return list.map(f => {
    const w = size[f % 10][0] * 2, at = (run + w / 2) / tot * len; run += w;
    const i = Math.max(1, pts.findIndex(p => p[2] >= at)), p = pts[i], q = pts[i - 1];
    return { f, x: p[0], y: p[1], w: w / 2 * len / tot * .94, d: size[f % 10][1], r: Math.atan2(p[1] - q[1], p[0] - q[0]) * 180 / Math.PI };
  });
};
const spots = [...arch(FDI.slice(0, 16), true), ...arch([...FDI.slice(16)].reverse(), false).reverse()];
const blob = (w, h, n) => { let d = ''; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, k = n > 5 ? 1 + .05 * Math.cos(4 * a + Math.PI) : 1, c = Math.cos(a), s = Math.sin(a), e = n > 5 ? .6 : n > 3 ? .8 : .85; d += `${i ? 'L' : 'M'}${(Math.sign(c) * Math.abs(c) ** e * w * k).toFixed(1)} ${(Math.sign(s) * Math.abs(s) ** e * h * k).toFixed(1)}`; } return d + 'Z'; };
const groove = (w, h, n) => n > 5 ? `M${-w * .55} 0Q0 ${h * .2} ${w * .55} 0M0 ${-h * .55}Q${w * .15} 0 0 ${h * .55}` : n > 3 ? `M${-w * .4} 0Q0 ${h * .2} ${w * .4} 0` : `M${-w * .45} ${h * .1}H${w * .45}`;
const ridge = s => 'M' + s.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L'), ga = ridge(spots.slice(0, 16)), gb = ridge(spots.slice(16));
$('mouth').innerHTML = [ga, gb].map(d => `<path class="gum" d="${d}"/><path class="gum" d="${d}"/>`).join('') + spots.map((s, i) => {
  const n = s.f % 10, t = CV.talks[i], a = Math.atan2(s.y - 320, (s.x - 260) * 1.25), nx = Math.cos(s.r * Math.PI / 180 + Math.PI / 2), ny = Math.sin(s.r * Math.PI / 180 + Math.PI / 2);
  const side = (nx * (s.x - 260) + ny * (s.y - 320)) < 0 ? 1 : -1, k = (s.d + 26) * side;
  return `<g data-i="${i}" class="${t[4] ? 'w' : ''}" role="button" tabindex="${i === 31 ? 0 : -1}" aria-label="${s.f}, ${esc(t[1])}, ${t[0]}${t[4] ? ', award winner' : ''}"><g transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${s.r.toFixed(1)})"><path class="t" d="${blob(s.w, s.d, n)}"/><path class="f" d="${groove(s.w, s.d, n)}"/></g><text x="${(s.x + nx * k).toFixed(1)}" y="${(s.y + ny * k).toFixed(1)}">${s.f}</text></g>`;
}).join('');
const teeth = [...document.querySelectorAll('#mouth > g')];
let cur = 31;
const exam = (i, focus) => {
  cur = (i + 32) % 32; const t = CV.talks[cur], f = spots[cur].f;
  teeth.forEach((g, k) => { g.classList.toggle('on', k === cur); g.tabIndex = k === cur ? 0 : -1; });
  $('exam').innerHTML = `<p>Tooth ${f}, ${nameOf(f).toLowerCase()}</p><h3>${esc(t[1])}</h3>${t[4] ? `<span class="aw">${esc(t[4])}</span>` : ''}<p>${esc(t[2])}<br>${t[3] ? esc(t[3]) + ', ' : ''}${t[0]}</p><div class="row"><button type="button" class="line" data-d="-1">Earlier</button><button type="button" class="line" data-d="1">Later</button><button type="button" data-w="1">Next award</button></div>`;
  if (focus) teeth[cur].focus();
};
$('mouth').onclick = e => { const g = e.target.closest('[data-i]'); if (g) exam(+g.dataset.i); };
$('mouth').onkeydown = e => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (d) { e.preventDefault(); exam(cur + d, true); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); exam(+e.target.dataset.i); }
};
$('exam').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const key = b.dataset.w ? '[data-w]' : `[data-d="${b.dataset.d}"]`;
  if (b.dataset.w) { let i = cur; do i = (i + 1) % 32; while (!CV.talks[i][4]); exam(i); } else exam(cur + +b.dataset.d);
  $('exam').querySelector(key).focus({ preventScroll: true });
};
exam(31);

/* ---- prevention budget: illustrative numbers only ---- */
/* name, note, effect per unit in the better-off town, and in the underserved town */
const P = [['Fluoride in the water', 'Reaches every home on the supply', .07, .08], ['Brushing at school', 'Daily, supervised, with fluoride toothpaste', .05, .1], ['Social media campaign', 'Mostly heard by those already listening', .08, .02], ['Mobile dental clinic', 'Goes where there is no dentist', .005, .13]];
let coins = [0, 0, 0, 0];
/* a fixed scatter, so the same child is always the next to be spared */
const order = [...Array(100).keys()].map(i => [i, (i * 61 + 17) % 100]);
for (const id of ['ta', 'tb']) $(id).innerHTML = order.map(([i]) => `<circle cx="${i % 10 * 20 + 10}" cy="${(i / 10 | 0) * 20 + 10}" r="6"/>`).join('');
$('progs').innerHTML = P.map((p, i) => `<div class="prog"><h3>${p[0]}</h3><p>${p[1]}</p><div><button type="button" data-i="${i}" data-d="-1" aria-label="Remove a unit from ${p[0]}">−</button><output id="c${i}"></output><button type="button" data-i="${i}" data-d="1" aria-label="Add a unit to ${p[0]}">+</button></div></div>`).join('');
const sim = () => {
  const used = coins.reduce((a, b) => a + b, 0), left = 10 - used;
  const [a, b] = [[28, 2], [64, 3]].map(([base, k]) => Math.round(P.reduce((r, p, i) => r * Math.pow(1 - p[k], Math.pow(coins[i], .85)), base)));
  $('purse').innerHTML = Array.from({ length: 10 }, (_, i) => `<i class="${i < left ? 'y' : ''}"></i>`).join('');
  $('left').textContent = `${left} of 10 units left`;
  coins.forEach((c, i) => { $('c' + i).textContent = c; });
  document.querySelectorAll('#progs button').forEach(x => { x.disabled = x.dataset.d === '1' ? !left : !coins[x.dataset.i]; });
  [['ta', a, 'ra'], ['tb', b, 'rb']].forEach(([s, n, r]) => { $(r).textContent = n; $(s).querySelectorAll('circle').forEach((e, i) => e.classList.toggle('d', order[i][1] < n)); });
  const saved = 92 - a - b, gap = b - a;
  $('verdict').textContent = !used ? 'Before you spend anything, the gap between the towns is 36 children. Add a unit to begin.'
    : `${saved} fewer children with decay, and the gap has ${gap < 36 ? 'narrowed' : gap > 36 ? 'widened' : 'stayed'} ${gap === 36 ? 'at' : 'from 36 to'} ${gap}. ` + (left ? '' : gap > 30 ? 'Overall health improved while the inequality barely moved. That is a common trap in health promotion.' : gap <= 8 ? 'You put more where the need was greater. Public health calls that proportionate universalism.' : 'A balanced plan. Could you close the gap further?');
};
$('progs').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; coins[b.dataset.i] += +b.dataset.d; sim(); };
$('p-even').onclick = () => { coins = [3, 3, 2, 2]; sim(); }; $('p-gap').onclick = () => { coins = [2, 4, 0, 4]; sim(); }; $('p-reset').onclick = () => { coins = [0, 0, 0, 0]; sim(); };
coins = [0, 0, 6, 0]; sim();

/* ---- worlds ---- */
const TOOTH = 'M200 92c-20-14-52-18-62 10-8 24 4 44 10 66 6 24 8 54 20 54 14 0 12-46 32-46s18 46 32 46c12 0 14-30 20-54 6-22 18-42 10-66-10-28-42-24-62-10z';
const lg = (id, a, b, x = 0, y = 1) => `<linearGradient id="${id}" x2="${x}" y2="${y}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const cube = (x, y, s, [a, b, c]) => `<path d="M${x} ${y}l${s} ${-s / 2} ${s} ${s / 2} ${-s} ${s / 2}z" fill="${a}"/><path d="M${x} ${y}v${s}l${s} ${s / 2}v${-s}z" fill="${b}"/><path d="M${x + 2 * s} ${y}v${s}l${-s} ${s / 2}v${-s}z" fill="${c}"/>`;
const C = { b: ['#8db8ff', '#3b82f6', '#1f5fd0'], o: ['#ffc794', '#fb8b3c', '#dd6a18'], v: ['#c3b5ff', '#8b6cf6', '#6a4cf0'], w: ['#fff', '#eceef5', '#d3d7e4'], y: ['#ffe38a', '#ffc62e', '#e5a300'] };
const art = {
  'Dentalox Universe': `<defs>${lg('d1', '#2a1d6e', '#6a4cf0')}${lg('d2', '#fff', '#e4e1f3', 1)}${lg('d3', '#ffc62e', '#fb7a3c', 1)}</defs><rect width="400" height="300" fill="url(#d1)"/>${[[50, 60, 2], [340, 50, 2.5], [90, 240, 2], [360, 210, 2], [300, 262, 1.5], [122, 38, 1.5], [36, 160, 1.5]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="#fff"/>`).join('')}<path d="M64 189a142 34 0 0 1 272-78" fill="none" stroke="url(#d3)" stroke-width="7"/><path d="${TOOTH}" fill="url(#d2)"/><path d="M64 189a142 34 0 0 0 272-78" fill="none" stroke="url(#d3)" stroke-width="7" stroke-linecap="round"/><circle cx="318" cy="142" r="13" fill="#4cc3ff"/>`,
  MetaCarioBlox: `<defs>${lg('m1', '#eaf3ff', '#c9dfff')}</defs><rect width="400" height="300" fill="url(#m1)"/>${cube(130, 145, 70, C.w)}${cube(60, 180, 70, C.b)}${cube(200, 180, 70, C.o)}${cube(130, 215, 70, C.w)}${cube(60, 110, 70, C.w)}${cube(200, 110, 70, C.v)}${cube(130, 145, 70, C.y)}`,
  'Meta-OHE': `<defs>${lg('h1', '#ffe3d3', '#ffb7a1')}${lg('h2', '#11152b', '#3550d8', 1)}${lg('h3', '#fff', '#dcdfe8')}</defs><rect width="400" height="300" fill="url(#h1)"/><ellipse cx="200" cy="244" rx="128" ry="12" fill="#e58d75"/><path d="M92 140C104 52 296 52 308 140" fill="none" stroke="#4a4e5c" stroke-width="20"/><rect x="74" y="104" width="252" height="124" rx="50" fill="url(#h3)"/><rect x="90" y="118" width="220" height="94" rx="42" fill="url(#h2)"/><path d="M120 134h96l-48 66h-32a40 40 0 0 1-32-40q2-20 16-26z" fill="#fff" opacity=".12"/><circle cx="262" cy="165" r="15" fill="#e858a8"/><circle cx="262" cy="165" r="6" fill="#ffd1e8"/>`
};
$('worlds').innerHTML = CV.builds.map(b => { const a = b[5] ? `<a href="${esc(b[5])}" target="_blank" rel="noopener">${esc(b[6])}</a>` : '', g = b[4] ? `<p class="g">${esc(b[4])}</p>` : '';
  return `<article class="world${art[b[0]] ? '' : ' s'}">${art[b[0]] ? `<svg viewBox="0 0 400 300" aria-hidden="true">${art[b[0]]}</svg>` : ''}<h3>${esc(b[0])}</h3><p>${esc(b[3])}</p><p>${esc(b[2])}, ${b[1]}</p>${g}${a}</article>`; }).join('');

/* ---- papers ---- */
let topic = -1; const TC = ['#6a4cf0', '#e5383b', '#1f6feb', '#f2a100', '#ec4899'];
const papers = () => {
  const q = $('q').value.trim().toLowerCase();
  $('topics').innerHTML = ['All', ...CV.topics].map((t, i) => `<button type="button" aria-pressed="${i - 1 === topic}">${i ? `<u style="--k:${TC[i - 1]}"></u>` : ''}${t} ${i ? CV.papers.filter(p => p[6].includes(i - 1)).length : 22}</button>`).join('');
  const r = CV.papers.filter(p => (topic < 0 || p[6].includes(topic)) && (!q || (p[1] + p[2] + p[0]).toLowerCase().includes(q)));
  $('count').textContent = r.length ? `Showing ${r.length} of 22. Highlighted papers are in top-quartile journals.` : 'No papers match. Try a shorter word or choose All.';
  $('list').innerHTML = r.map(p => `<li class="${/Q1/.test(p[4]) ? 'q1' : ''}"><span class="yr">${p[0]}</span><div><a href="https://doi.org/${esc(p[3])}" target="_blank" rel="noopener">${esc(p[1])}</a><i><span class="dots">${p[6].map(k => `<u style="--k:${TC[k]}"></u>`).join('')}</span>${esc(p[2])}${p[5] ? ' (first author)' : ''}</i></div><span class="ix">${p[4]}</span></li>`).join('');
};
$('topics').onclick = e => { const i = [...$('topics').children].indexOf(e.target.closest('button')); if (i < 0) return; topic = i - 1; papers(); $('topics').children[i].focus(); };
$('q').oninput = papers; papers();

/* ---- record tabs ---- */
const keys = Object.keys(CV.record);
$('tabs').innerHTML = keys.map(k => `<button type="button" role="tab" id="tab-${k}" aria-controls="panel">${k}</button>`).join('');
const tab = (i, focus) => {
  [...$('tabs').children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; if (focus && k === i) b.focus(); });
  $('panel').setAttribute('aria-labelledby', 'tab-' + keys[i]);
  $('panel').innerHTML = CV.record[keys[i]].map(r => `<div class="ent"><span>${esc(r[0])}</span><b>${esc(r[1])}</b><p>${esc(r[2])}</p></div>`).join('');
};
$('tabs').onclick = e => { const i = [...$('tabs').children].indexOf(e.target.closest('button')); if (i >= 0) tab(i); };
$('tabs').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = keys.length; tab(([...$('tabs').children].indexOf(document.activeElement) + d + n) % n, true); } };
tab(0);

/* ---- contact ---- */
$('mail').href = 'mailto:' + CV.email; $('mail').textContent = CV.email;
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(CV.email); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Select the address to copy'; } setTimeout(() => { $('copy').textContent = 'Copy address'; }, 2500); };
$('links').innerHTML = CV.links.map(l => `<a href="${esc(l[1])}" target="_blank" rel="noopener">${l[0]}</a>`).join('');

/* ---- ask my CV: a small on-device keyword search ---- */
const docs = [
  ...CV.papers.map(p => ({ k: 'paper publication article journal research', t: p[1], s: `${p[2]}, ${p[0]}`, u: 'https://doi.org/' + p[3] })),
  ...CV.talks.map(p => ({ k: 'talk presentation conference speaker', t: p[1], s: `Talk, ${p[2]}, ${p[0]}${p[4] ? '. ' + p[4] : ''}` })),
  ...CV.builds.map(b => ({ k: 'innovation app game world platform built build product', t: b[0] + ': ' + b[3], s: `${b[2]}, ${b[1]}${b[4] ? '. ' + b[4] : ''}`, u: b[5] })),
  ...keys.flatMap(k => CV.record[k].map(r => ({ k: { Career: 'career education degree job work study qualification', Awards: 'award prize honour win won', Research: 'grant project funding research', Leadership: 'leadership role position member', Teaching: 'teach teaching course supervise supervision student' }[k], t: r[1], s: `${r[2]}, ${r[0]}` })))
];
const syn = { vr: 'virtual reality haptic immersive', metaverse: 'meta-ohe roblox', ai: 'artificial intelligence', smoking: 'tobacco cessation', smoke: 'tobacco smoking', vape: 'nicotine tobacco', elderly: 'geriatric older', old: 'geriatric', children: 'adolescents youth', kids: 'adolescents youth', teenagers: 'adolescents', japan: 'tokyo osaka niigata hokkaido', uk: 'london edinburgh', phd: 'doctor doctorate', equity: 'inequity equity' };
const stop = new Set('a an the of in on at to for and or is are was were do does did has have he his him you your i me my what which who where when how about with tell show any can work studied dr amirul faiz'.split(' '));
const answer = q => {
  const l = q.toLowerCase();
  if (/e-?mail|contact|reach|collaborat|hire/.test(l)) return { h: `Write to ${CV.email}.`, r: [] };
  if (/^(who|about|introduce)\b/.test(l)) return { h: 'Dr Amirul Faiz bin Luai is a dental public health specialist and lecturer at Universiti Kebangsaan Malaysia, working on AI, immersive technology and health policy.', r: [] };
  const w = (l.match(/[a-z0-9-]+/g) || []).filter(x => !stop.has(x)), words = [...w.map(x => [x, 3]), ...w.flatMap(x => (syn[x] || '').split(' ').filter(Boolean).map(y => [y, 2]))];
  const hit = (s, x) => new RegExp('(^|[^a-z0-9])' + x.replace(/s$/, '').replace(/[-]/g, '\\-') + (x.length < 4 ? '($|[^a-z0-9])' : '')).test(s);
  const r = docs.map(d => { const a = d.t.toLowerCase(), b = d.s.toLowerCase(); return [words.reduce((n, [x, v]) => n + (hit(a, x) ? v : 0) + (hit(b, x) ? v * .7 : 0) + (hit(d.k, x) ? 3 : 0), 0), d]; }).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]);
  if (!r.length) return { h: 'I found nothing on that in the CV. Try a topic such as metaverse, tobacco, equity or teaching, or email me.', r: [] };
  return { h: r.length > 4 ? `The four closest entries:` : 'Here is what the CV says:', r: r.slice(0, 4).map(x => x[1]) };
};
const ask = q => {
  const a = answer(q);
  $('log').insertAdjacentHTML('beforeend', `<div class="you">${esc(q)}</div><div class="ans"><b>${esc(a.h)}</b>${a.r.map(d => `<div>${d.u ? `<a href="${esc(d.u)}" target="_blank" rel="noopener">${esc(d.t)}</a>` : esc(d.t)}<small>${esc(d.s)}</small></div>`).join('')}</div>`);
  $('log').scrollTop = $('log').lastElementChild.previousElementSibling.offsetTop - $('log').offsetTop;
};
const open = () => { if (!$('ask').open) { $('ask').showModal(); $('ask-q').focus(); } };
$('ask-open').onclick = open; $('ask-x').onclick = () => $('ask').close();
$('ask').onclick = e => { if (e.target === $('ask')) $('ask').close(); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); } });
$('tips').innerHTML = ['Work on AI', 'Awards in 2026', 'Smoking cessation', 'What do you teach?'].map(t => `<button type="button">${t}</button>`).join('');
$('tips').onclick = e => { const b = e.target.closest('button'); if (b) ask(b.textContent); };
$('ask-f').onsubmit = e => { e.preventDefault(); const q = $('ask-q').value.trim(); if (q) { ask(q); $('ask-q').value = ''; } };
}
