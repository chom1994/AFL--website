{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const keys = Object.keys(CV.record);

/* ---- pages: one at a time, named in the address bar ---- */
const views = [...document.querySelectorAll('main>section')], nameOf = v => v.dataset.name;
let at = -1;
const go = first => {
  const old = { builds: 'innovations', lab: 'research', talks: 'presentations', build: 'cv' }, name = location.hash.slice(1), spot = name && document.getElementById(old[name] || name), i = Math.max(0, views.indexOf(spot && spot.closest('main>section')));
  const land = () => { if (spot && spot !== views[i]) { window.showResearch?.(spot.id); scrollTo(0, 0); } };
  if (i === at) { land(); return; } at = i;
  views.forEach((v, k) => { v.hidden = k !== i; });
  document.querySelectorAll('nav a').forEach(a => { const on = a.hash === '#' + views[i].id; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on) a.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  const p = views[i - 1], n = views[i + 1];
  $('prev').hidden = !p; $('next').hidden = !n; if (p) { $('prev').hash = p.id; $('prev').lastElementChild.textContent = nameOf(p); } if (n) { $('next').hash = n.id; $('next').firstElementChild.textContent = nameOf(n); }
  $('ticks').innerHTML = views.map((v, k) => `<a href="#${v.id}" aria-label="${nameOf(v)}"${k === i ? ' aria-current="page"' : ''}></a>`).join('');
  scrollTo(0, 0); if (!first) { [...views[i].querySelectorAll('h1,h2')].find(x => x.offsetParent)?.focus({ preventScroll: true }); window.ripple?.(innerWidth / 2, innerHeight / 2); } requestAnimationFrame(land);
};
addEventListener('hashchange', () => go()); go(true);
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || $('ask').open || $('reader').open || $('team').open || e.target.closest('input,select,textarea,[role=tablist],[tabindex="0"],#stand')) return;
  const n = views[at + ({ ArrowRight: 1, ArrowLeft: -1 }[e.key] || 0)]; if (n && n !== views[at]) location.hash = n.id;
});

/* ---- night and light mode ---- */
const root = document.documentElement, look = on => { on ? root.dataset.look = 'light' : delete root.dataset.look; $('look').setAttribute('aria-checked', on); document.querySelector('meta[name=theme-color]').content = on ? '#f6f7f9' : '#08090c'; dispatchEvent(new Event('look')); };
$('look').onclick = () => { const on = root.dataset.look !== 'light'; look(on); try { localStorage.setItem('look', on ? 'light' : 'night'); } catch {} };
look(root.dataset.look === 'light');

/* ---- a soft light follows the cursor across panels ---- */
addEventListener('pointermove', e => { const c = e.target.closest?.('.card'); if (c) { const b = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - b.left + 'px'); c.style.setProperty('--y', e.clientY - b.top + 'px'); } }, { passive: true });

/* the portrait drifts a little against the cursor */
$('about').addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && !matchMedia('(prefers-reduced-motion: reduce)').matches) $('photo').style.transform = `translateX(${((.5 - e.clientX / innerWidth) * 16).toFixed(1)}px)`; });

/* ---- hero buttons ---- */
const pick = i => {
  morphTo(i); const s = CV.shapes[i];
  [...$('morph').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('cap').innerHTML = `${esc(s.text)} <a href="${s.to}">${esc(s.link)}</a>`;
};
$('morph').innerHTML = CV.shapes.map(s => `<button type="button" style="--k:${s.color}">${esc(s.name)}</button>`).join('');
$('morph').onclick = e => { const i = [...$('morph').children].indexOf(e.target.closest('button')); if (i >= 0) pick(i); };
pick(0);

/* ---- prevention budget: illustrative numbers only ---- */
/* name, note, effect per unit in the better-off town, and in the underserved town */
const P = [['Fluoride in the water', 'Reaches every home on the supply', .07, .08], ['Brushing at school', 'Daily, supervised, with fluoride toothpaste', .05, .1], ['Social media campaign', 'Mostly heard by those already listening', .08, .02], ['Mobile dental clinic', 'Goes where there is no dentist', .005, .13]];
let coins = [0, 0, 0, 0];
/* a fixed scatter, so the same child is always the next to be spared */
const order = [...Array(100).keys()].map(i => [i, (i * 61 + 17) % 100]);
for (const id of ['ta', 'tb']) $(id).innerHTML = order.map(([i]) => `<circle cx="${i % 10 * 20 + 10}" cy="${(i / 10 | 0) * 20 + 10}" r="6"/>`).join('');
$('progs').innerHTML = P.map((p, i) => `<div class="prog"><h3>${ic(['drop', 'brush', 'mega', 'truck'][i])}${p[0]}</h3><p>${p[1]}</p><div><button type="button" data-i="${i}" data-d="-1" aria-label="Remove a unit from ${p[0]}">−</button><output id="c${i}"></output><button type="button" data-i="${i}" data-d="1" aria-label="Add a unit to ${p[0]}">+</button></div></div>`).join('');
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
const art = { KAPeL: 'kapel', 'Dentalox Universe': 'orbit', MetaCarioBlox: 'voxels', 'Meta-OHE': 'headset' };
$('worlds').innerHTML = CV.builds.map(b => { const a = b[5] ? `<a href="${esc(b[5])}" target="_blank" rel="noopener">${ic('open')}${esc(b[6])}</a>` : '', n = b[4].length, g = n ? `<ul class="won" aria-label="Awards">${b[4].map(w => `<li class="${w[0]}">${ic(w[1])}<b>${esc(w[2])}</b><span>${esc(w[3])}</span></li>`).join('')}</ul>` : '', v = art[b[0]], star = b[0] === 'KAPeL';
  const more = star ? `<ul class="does">${[['grid', 'Caries charting'], ['gauge', 'Risk assessment'], ['apple', 'Diet and saliva'], ['heart', 'Gum health'], ['nosmoke', 'Smoking cessation'], ['badge', 'Competency and sign-off']].map(([i, t]) => `<li>${ic(i)}${t}</li>`).join('')}</ul><p class="m">Used by dental students in UKM preventive clinics since October 2026.</p>` : '';
  return `<article class="card world${star ? ' star' : n > 1 ? ' many' : v ? ' wide' : ' s'}">${v ? `<canvas data-shape="${v}" aria-hidden="true"></canvas>` : ''}<div>${star ? `<p class="g">${ic('star')}Flagship project</p>` : ''}<h3>${esc(b[0])}${n > 1 ? `<small>${ic('trophy')}${n} awards</small>` : ''}</h3><p>${esc(b[3])}</p>${more || `<p class="m">${ic({ 'Roblox world': 'game', 'Metaverse platform': 'globe', 'Mobile app': 'phone', 'Web game': 'game', Prototype: 'tool', Copyright: 'badge' }[b[2]])}${esc(b[2])}, ${b[1]}</p>`}${n > 1 ? a : ''}${n > 1 ? '' : g}${star ? `<p class="row"><a class="btn" href="${esc(b[5])}" target="_blank" rel="noopener">${ic('open')}Open KAPeL</a><a class="btn line" href="#xai">${ic('arrow')}What comes next</a></p>` : n > 1 ? '' : a}</div>${n > 1 ? g : ''}</article>`; }).join('');
document.querySelectorAll('[data-shape]').forEach(c => dotCard(c, c.dataset.shape));

/* ---- CV downloads ---- */
const CVV = '20261229g'; /* change this date whenever the PDFs in cv/ change */
$('cvs').innerHTML = [['detailed', 'Detailed CV', '14 pages', 'The complete record: qualifications, appointments, grants, publications, presentations, innovation, teaching, supervision and service.', 3, `cv/Dr-Amirul-Faiz-CV-detailed.pdf?v=${CVV}`], ['brief', 'Brief CV', '2 pages', 'The essentials for a speaker introduction, a grant file or a quick read.', 2, `cv/Dr-Amirul-Faiz-CV-brief.pdf?v=${CVV}`]]
  .map(c => `<article class="card cvc"><a class="fan" href="${c[5]}" target="_blank" rel="noopener" aria-label="Open the ${c[1].toLowerCase()}">${Array.from({ length: c[4] }, (_, i) => `<img src="cv/${c[0]}-${c[4] - i}.webp?v=${CVV}" alt="" style="--i:${c[4] - 1 - i}" loading="lazy">`).join('')}</a><div><h3>${c[1]}</h3><p class="m">${ic('paper')}${c[2]}, PDF</p><p>${c[3]}</p><p class="row"><a class="btn" href="${c[5]}" download>${ic('download')}Download</a><a class="btn line" href="${c[5]}" target="_blank" rel="noopener">${ic('eye')}Open</a></p></div></article>`).join('');

/* ---- contact ---- */
$('mail').href = 'mailto:' + CV.email; $('mail').textContent = CV.email;
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(CV.email); $('copy').lastChild.textContent = 'Copied'; } catch { $('copy').lastChild.textContent = 'Select the address to copy'; } setTimeout(() => { $('copy').lastChild.textContent = 'Copy address'; }, 2500); };
$('links').innerHTML = CV.links.map((l, i) => `<a href="${esc(l[1])}" target="_blank" rel="noopener">${ic(['cv', 'teach', 'search', 'globe', 'share', 'brief', 'school', 'heart'][i] || 'link')}${l[0]}</a>`).join('');
$('mail').insertAdjacentHTML('beforebegin', ic('mail')); $('copy').insertAdjacentHTML('afterbegin', ic('copy'));

/* ---- ask my CV: a small on-device keyword search ---- */
const docs = [
  ...CV.papers.map(p => ({ k: 'paper publication article journal research', t: p[1], s: `${p[2]}, ${p[0]}`, u: 'https://doi.org/' + p[3] })),
  ...CV.exhibits.map(p => ({ k: 'exhibition competition iiidentex innovation award medal', t: p[1], s: `Exhibition, ${p[2]}, ${p[0]}. ${p[4]}`, u: '#presentations' })),
  ...CV.talks.map(p => ({ k: 'talk presentation conference speaker', t: p[1], s: `Presentation, ${p[2]}, ${p[0]}${p[4] ? '. ' + p[4] : ''}` })),
  ...BOOKS.map(b => ({ k: 'book textbook guide editor writing', t: b.t, s: `${b.s}. ${b.role}. ${b.state}`, u: '#books' })),
  { k: 'research project current prebunking misinformation student', t: 'ResiliDent: prebunking against online oral health misinformation', s: 'Research with Dr. Maizatin Fitrah, Assoc. Prof. Dr. Tanti Irawati Rosli, Dr. Hooi Min Lim and Dr. Lim Wern Han', u: '#prebunk' },
  { k: 'research project current ai chatbot patient critical interactional competence critic', t: 'AI patients and Critical Interactional Competence in oral health education', s: 'Research with Dr. David Wei Dai and Dr. Anwar Farhan bin Mohamad Marzaini', u: '#critic' },
  { k: 'research project policy evaluation analysis health reform 1care', t: 'Policy evaluation: 1Care for 1Malaysia', s: 'Research', u: '#evaluation' },
  { k: 'research project current xai explainable ai caries risk kapel', t: 'Explainable AI for caries risk', s: 'Research with colleagues at UKM, Cardiff University and Universiti Malaya', u: '#xai' },
  ...CV.builds.map(b => ({ k: 'innovation app game world platform built build product award won prize medal', t: b[0] + ': ' + b[3], s: `${b[2]}, ${b[1]}${b[4].length ? '. ' + b[4].map(w => `${w[2]}, ${w[3]}`).join('; ') : ''}`, u: b[5] })),
  ...keys.flatMap(k => CV.record[k].map(r => ({ k: { Career: 'career education degree job work study qualification', Awards: 'award prize honour win won', Research: 'grant project funding research', Leadership: 'leadership role position member', Teaching: 'teach teaching course supervise supervision student' }[k], t: r[1], s: `${r[2]}, ${r[0]}` })))
];
const syn = { vr: 'virtual reality haptic immersive', metaverse: 'meta-ohe roblox', ai: 'artificial intelligence', smoking: 'tobacco cessation', smoke: 'tobacco smoking', vape: 'nicotine tobacco', elderly: 'geriatric older', old: 'geriatric', children: 'adolescents youth', kids: 'adolescents youth', teenagers: 'adolescents', japan: 'tokyo osaka niigata hokkaido', uk: 'london edinburgh', phd: 'doctor doctorate', equity: 'inequity equity' };
const stop = new Set('a an the of in on at to for and or is are was were do does did has have he his him you your i me my what which who where when how about with tell show any can work studied dr amirul faiz'.split(' '));
const answer = q => {
  const l = q.toLowerCase();
  if (/e-?mail|contact|reach|collaborat|hire/.test(l)) return { h: `Write to ${CV.email}.`, r: [] };
  if (/^(who|about|introduce)\b/.test(l)) return { h: 'Dr. Amirul Faiz Luai is a dental public health specialist and lecturer at Universiti Kebangsaan Malaysia, working on AI, immersive technology and health policy.', r: [] };
  const w = (l.match(/[a-z0-9-]+/g) || []).filter(x => !stop.has(x)), words = [...w.map(x => [x, 3]), ...w.flatMap(x => (syn[x] || '').split(' ').filter(Boolean).map(y => [y, 2]))];
  const hit = (s, x) => new RegExp('(^|[^a-z0-9])' + x.replace(/s$/, '').replace(/[-]/g, '\\-') + (x.length < 4 ? '($|[^a-z0-9])' : '')).test(s);
  const r = docs.map(d => { const a = d.t.toLowerCase(), b = d.s.toLowerCase(); return [words.reduce((n, [x, v]) => n + (hit(a, x) ? v : 0) + (hit(b, x) ? v * .7 : 0) + (hit(d.k, x) ? 3 : 0), 0), d]; }).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]);
  if (!r.length) return { h: 'I found nothing on that in the CV. Try a topic such as metaverse, tobacco, equity or teaching, or email me.', r: [] };
  return { h: r.length > 4 ? `The four closest entries:` : 'Here is what the CV says:', r: r.slice(0, 4).map(x => x[1]) };
};
const ask = q => {
  const a = answer(q);
  $('log').insertAdjacentHTML('beforeend', `<div class="you">${esc(q)}</div><div class="ans"><b>${esc(a.h)}</b>${a.r.map(d => `<div>${d.u ? `<a href="${esc(d.u)}"${d.u[0] === '#' ? ' data-in' : ' target="_blank" rel="noopener"'}>${esc(d.t)}</a>` : esc(d.t)}<small>${esc(d.s)}</small></div>`).join('')}</div>`);
  $('log').scrollTop = $('log').lastElementChild.previousElementSibling.offsetTop - $('log').offsetTop;
};
const open = () => { if (!$('ask').open) { $('ask').showModal(); $('ask-q').focus(); } };
$('ask-open').onclick = open; $('ask-x').onclick = () => $('ask').close();
$('ask').onclick = e => { if (e.target === $('ask')) $('ask').close(); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); } });
$('log').onclick = e => { if (e.target.closest('[data-in]')) $('ask').close(); };
$('tips').innerHTML = ['Work on AI', 'Awards in 2026', 'Smoking cessation', 'What do you teach?'].map(t => `<button type="button">${t}</button>`).join('');
$('tips').onclick = e => { const b = e.target.closest('button'); if (b) ask(b.textContent); };
$('ask-f').onsubmit = e => { e.preventDefault(); const q = $('ask-q').value.trim(); if (q) { ask(q); $('ask-q').value = ''; } };
}
