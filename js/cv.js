/* CV builder: picks, orders and paginates entries, then exports PDF (print), Word or Markdown. Nothing leaves the browser. */
{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), X = CVX;

/* ---- entries: d date, t title, s detail, u link, n importance, f topics ---- */
const RX = [/\bAI\b|artificial|language model/i, /metaverse|meta-ohe|virtual|\bVR\b|haptic|immersive|dentalox|blox/i, /digital|mhealth|tiktok|online|instagram|logbook|teledent/i, /polic|equity|equalit|econom|tobacco|accountab|social media framing|globalis/i, /communit|smoking|cessation|older|frail|outreach|hard-of-hearing/i];
const tag = s => RX.flatMap((r, i) => r.test(s) ? [i] : []), row = (a, i, n) => ({ d: a[0], t: a[1], s: a[2] || '', n: n ?? 50 - i });
const S = {
  education: ['Education', X.education.map((a, i) => row(a, i))],
  posts: ['Appointments', X.posts.map((a, i) => row(a, i))],
  papers: ['Journal articles', CV.papers.map((p, i) => ({ d: p[0], pre: X.cites[i][0] + ' ', t: p[1] + (/\?$/.test(p[1]) ? '' : '.'), em: p[2], s: `, ${X.cites[i][1]}. ${p[4]}.`, u: 'https://doi.org/' + p[3], f: p[6], n: (/Q1/.test(p[4]) ? 9 : /Q2/.test(p[4]) ? 6 : /WoS/.test(p[4]) ? 3 : 1) + p[5] * 3 }))],
  grants: ['Research projects and grants', X.grants.map(g => { const v = +(g[4] || '').replace(/\D/g, ''); return { d: g[0], t: g[1], s: [g[2] === 'PI' ? 'Principal Investigator' : 'Co-investigator', g[3], g[4]].filter(Boolean).join('. '), f: tag(g[1]), n: (v ? 5 + Math.min(5, v / 2e4) : 0) + (g[2] === 'PI' ? 4 : 0) }; })],
  awards: ['Awards and honours', CV.record.Awards.map((a, i) => row(a, i, (/Chancellor/.test(a[1]) ? 99 : /Diamond/.test(a[1]) ? 90 : /1st Prize|Academic Excellence/.test(a[1]) ? 80 : /Excellen|Best|Outstanding/.test(a[1]) ? 60 : /1st|Gold/.test(a[1]) ? 40 : 20) - i / 9))],
  builds: ['Innovation and intellectual property', CV.builds.map((b, i) => ({ d: b[1], t: b[0], s: `${b[3]} ${b[2]}.${b[4] ? ' ' + b[4] + '.' : ''}`, u: b[5], n: 20 - i }))],
  talks: ['Conference presentations', [...CV.talks].reverse().map((t, i) => ({ d: t[0], t: t[1], s: `${t[2]}${t[3] ? ', ' + t[3] : ''}.${t[4] ? ' ' + t[4] + '.' : ''}`, f: tag(t[1]), n: (t[4] ? 50 : 0) - i }))],
  invited: ['Invited talks', X.invited.map((a, i) => row(a, i))],
  leadership: ['Leadership', CV.record.Leadership.filter(a => !/Fellow|Technologist|reviewer/.test(a[1])).map((a, i) => row(a, i))],
  supervision: ['Research supervision', X.supervision.map((a, i) => row(a, i))],
  courses: ['Teaching', X.courses.map((a, i) => row(a, i))],
  members: ['Registration and memberships', X.members.map((a, i) => row(a, i))],
  service: ['Professional and community service', X.service.map((a, i) => row(a, i))],
  review: ['Peer review', X.review.map((a, i) => row(a, i))],
  attachments: ['Attachments and mobility', X.attachments.map((a, i) => row(a, i))],
  other: ['Edited works, protocols and media', X.other.map((a, i) => row(a, i))],
  certs: ['Certifications', X.certs.map((a, i) => row(a, i))]
};
/* reader: name, note, default pages, section order with weight (how many survive when space is short) */
const READERS = {
  academic: ['Academic', 'The full record, in scholarly order', 0, { education: 4, posts: 3, papers: 8, grants: 5, talks: 5, awards: 5, builds: 3, invited: 1, supervision: 3, courses: 3, leadership: 4, members: 2, review: 1, service: 2, attachments: 2, other: 2, certs: 1 }],
  promotion: ['Promotion panel', 'Research, teaching, then service', 5, { papers: 9, grants: 6, supervision: 5, courses: 5, awards: 5, education: 4, posts: 3, leadership: 4, builds: 3, talks: 3, service: 3, review: 2, members: 2 }],
  grant: ['Grant reviewer', 'Track record and capacity to deliver', 3, { grants: 7, papers: 7, builds: 3, education: 3, posts: 2, supervision: 3, awards: 3, leadership: 2, members: 1 }],
  partner: ['Industry partner', 'Products, funding and results first', 2, { builds: 8, grants: 4, awards: 4, leadership: 3, posts: 2, education: 2, papers: 3, certs: 2, members: 1 }],
  student: ['Prospective student', 'Topics, supervision, live projects', 2, { supervision: 7, grants: 5, papers: 5, courses: 4, education: 3, posts: 1, builds: 2, awards: 2 }],
  speaker: ['Event organiser', 'A short biography for a programme', 1, { posts: 2, education: 4, leadership: 4, awards: 6, invited: 3, papers: 2 }]
};
const LOOKS = { vivid: ['Vivid', 'Colour banner and tiles'], clean: ['Clean', 'White, one accent'], edge: ['Edge', 'Coloured spine'], formal: ['Formal', 'Serif, centred'], plain: ['Plain', 'Black and white'] };
const COLS = { Blue: '#1f5fd0', Coral: '#d8343a', Violet: '#6a4cf0', Orange: '#c9560c', Magenta: '#c02673', Slate: '#38404f' }, TILE = ['#1f6feb', '#e5383b', '#6a4cf0', '#d1560a', '#b77900', '#c02673', '#0e7fb8', '#4a5264'];
const SHOW = { photo: 'Photo', nums: 'Key numbers', charts: 'Charts', links: 'Profile links' };

let st; const base = r => ({ reader: r, len: READERS[r][2], focus: -1, look: 'vivid', col: 'Blue', show: { photo: 1, nums: 1, charts: r === 'academic' || r === 'promotion' ? 1 : 0, links: 1 }, sec: Object.fromEntries(Object.keys(S).map(k => [k, k in READERS[r][3] ? 1 : 0])) });

/* ---- choose entries ---- */
const order = () => { const w = READERS[st.reader][3], o = Object.keys(w); return [...o, ...Object.keys(S).filter(k => !o.includes(k))].filter(k => st.sec[k]); };
const pool = k => S[k][1].filter(e => st.focus < 0 || !['papers', 'grants', 'talks'].includes(k) || e.f.includes(st.focus));
/* rank every entry by importance within its section, spread by section weight, so pages fill one entry at a time */
const choose = n => {
  const w = READERS[st.reader][3], ks = order(), rank = ks.flatMap(k => [...pool(k)].sort((a, b) => b.n - a.n).map((e, i) => [(i + .5) / (w[k] || 1), e])).sort((a, b) => a[0] - b[0]);
  const keep = new Set(rank.slice(0, n).map(r => r[1])); return ks.map(k => [k, pool(k).filter(e => keep.has(e))]).filter(x => x[1].length);
};

/* ---- draw pages ---- */
const contact = () => [CV.email, 'dramirulfaiz.web.app', 'ORCID 0000-0002-9921-6375', ...(st.show.links ? ['Scopus 59034190400', 'Web of Science HNP-1736-2023', 'linkedin.com/in/amirulfaiz2308'] : [])];
const profile = () => `${X.profile} ${X.extra[st.reader]}`;
const me = s => esc(s).replace(/Luai, A\. F\./g, '<b>Luai, A. F.</b>');
const item = e => { const t = e.pre ? esc(e.t) : `<b>${esc(e.t)}</b>`, a = e.u ? `<a href="${esc(e.u)}">${t}</a>` : t; return `<div class="it"><span>${esc(e.d)}</span><div>${e.pre ? `${me(e.pre)}${a} <em>${esc(e.em)}</em>${esc(e.s)}<br><a href="${esc(e.u)}">${esc(e.u)}</a>` : `${a}${e.s ? `<p>${esc(e.s)}</p>` : ''}`}</div></div>`; };
const charts = () => { const y = [2024, 2025, 2026, 2027].map(v => [v, CV.papers.filter(p => p[0] === v).length]); return `<div class="ch"><div><b>Journal articles by year</b><div style="height:18px"></div><div class="cb">${y.map(v => `<i data-n="${v[1]}" style="height:${v[1] * 7.8}px"></i>`).join('')}</div><div class="cl">${y.map(v => `<span>${v[0]}</span>`).join('')}</div></div><div><b>Research funding by role</b><div class="hb"><span>Principal Investigator</span><i style="width:100%"></i><span>RM 112,700</span></div><div class="hb"><span>Co-investigator</span><i style="width:81%"></i><span>RM 91,200</span></div><p>Excludes an international grant of IDR 80 million.</p></div></div>`; };
const blocks = secs => {
  const b = [`<div class="hd"><div><h3>${X.name}</h3><p class="q">${X.post}</p><p>${X.role}<br>${X.org}</p><div class="ct">${contact().map(c => `<span>${c}</span>`).join('')}</div></div>${st.show.photo ? '<img src="assets/headshot.webp" alt="">' : ''}</div>`];
  if (st.show.nums) b.push(`<div class="nm">${X.numbers.slice(0, st.len === 1 ? 4 : 8).map((n, i) => `<div style="--t:${TILE[i]}"><b>${n[0]}</b>${n[1]}</div>`).join('')}</div>`);
  b.push(`<p class="pf">${esc(profile())}</p>`); if (st.show.charts) b.push(charts());
  secs.forEach(([k, es], i) => { b.push([`<h4 style="--t:${TILE[i % 8]}"><span>${S[k][0]}</span></h4>`, item(es[0])]); es.slice(1).forEach(e => b.push(item(e))); });
  return b;
};
const lay = secs => {
  const root = $('pages'); root.textContent = ''; root.style.zoom = 1; let inn;
  const page = () => { const p = document.createElement('div'); p.className = `pg ${st.look}${st.len && st.len < 3 ? ' small' : ''}`; p.style.setProperty('--a', COLS[st.col]); p.innerHTML = '<div class="in"><div></div></div><div class="ft"></div>'; root.append(p); inn = p.querySelector('.in>div'); };
  page();
  for (const b of blocks(secs)) {
    const had = inn.children.length; inn.insertAdjacentHTML('beforeend', [].concat(b).join(''));
    if (inn.offsetHeight > 1012 && had) { const over = [...inn.children].slice(had); page(); inn.append(...over); }
  }
  const n = root.children.length; [...root.children].forEach((p, i) => { p.querySelector('.ft').innerHTML = `<span>${X.name}</span><span>${i + 1} of ${n}</span>`; });
  return n;
};
let now = [];
const fit = () => { const w = $('sheet').clientWidth - 36; $('pages').style.zoom = Math.min(1.15, w / 794); };
const draw = () => {
  let n; now = choose(Infinity); n = lay(now);
  if (st.len && n > st.len) { let lo = 0, hi = 190; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (lay(choose(m)) <= st.len) lo = m; else hi = m; } now = choose(lo); n = lay(now); }
  fit(); const c = now.reduce((a, s) => a + s[1].length, 0), all = Object.values(S).reduce((a, s) => a + s[1].length, 0);
  $('cv-n').textContent = `${n} ${n === 1 ? 'page' : 'pages'}, ${c} of ${all} entries`; $('cv-say').textContent = '';
};

/* ---- controls ---- */
const radios = (id, name, opts, on, cls) => { $(id).innerHTML = opts.map(([v, html, st2]) => `<label><input type="radio" name="${name}" id="${name}-${v}" value="${v}"${String(on) === String(v) ? ' checked' : ''}><span${cls ? ` class="${cls}" style="${st2}"` : ''}>${html}</span></label>`).join(''); };
const ticks = (id, name, opts, on) => { $(id).innerHTML = opts.map(([v, t]) => `<label><input type="checkbox" name="${name}" id="${name}-${v}" value="${v}"${on[v] ? ' checked' : ''}>${t}</label>`).join(''); };
const controls = () => {
  radios('o-reader', 'reader', Object.entries(READERS).map(([k, r]) => [k, `${r[0]}<small>${r[1]}</small>`]), st.reader);
  radios('o-len', 'len', [[1, 1], [2, 2], [3, 3], [5, 5], [8, 8], [0, 'All']], st.len);
  radios('o-look', 'look', Object.entries(LOOKS).map(([k, r]) => [k, `${r[0]}<small>${r[1]}</small>`]), st.look);
  radios('o-col', 'col', Object.entries(COLS).map(([k, c]) => [k, `<i class="vh">${k}</i>`, `--k:${c}`]), st.col, 'sw');
  $('o-focus').innerHTML = ['Everything', ...CV.topics].map((t, i) => `<option value="${i - 1}"${i - 1 === st.focus ? ' selected' : ''}>${t}</option>`).join('');
  ticks('o-show', 'show', Object.entries(SHOW), st.show); ticks('o-sec', 'sec', Object.entries(S).map(([k, s]) => [k, s[0]]), st.sec);
};
$('opts').onsubmit = e => e.preventDefault();
$('opts').onchange = e => {
  const { name, value, checked, id } = e.target;
  if (name === 'reader') { const { look, col } = st; st = { ...base(value), look, col }; controls(); $(id).focus({ preventScroll: true }); }
  else if (name === 'len') st.len = +value; else if (name === 'show' || name === 'sec') st[name][value] = checked ? 1 : 0; else if (id === 'o-focus') st.focus = +value; else st[name] = value;
  draw(); $('sheet').scrollTop = 0;
};
$('cv-mix').onclick = () => { const L = Object.keys(LOOKS), K = Object.keys(COLS), was = st.look + st.col; do { st.look = L[Math.random() * L.length | 0]; st.col = K[Math.random() * K.length | 0]; } while (st.look + st.col === was); controls(); draw(); };
$('cv-reset').onclick = () => { st = base('academic'); controls(); draw(); };

/* ---- exports ---- */
const say = t => { $('cv-say').textContent = t; }, file = x => `Amirul-Faiz-Luai-CV-${st.reader}.${x}`;
const save = async (name, blob) => {
  if (window.claude?.use) {
    const d = await Promise.race([claude.use('downloads').catch(() => null), new Promise(r => setTimeout(r, 4000, null))]);
    if (!d) return say('Downloads are not available in this preview. Use Copy text, or open the live website.');
    try { await d.save({ filename: name, data: blob }); say(`Saved ${name}.`); } catch { say('The download was cancelled.'); } return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say(`Saved ${name}.`);
};
const line = e => `${e.pre || ''}${e.t}${e.em ? ' ' + e.em : ''}${e.pre ? e.s : e.s ? '. ' + e.s : ''}${e.pre ? ' ' + e.u : ''}`;
const md = () => [`# ${X.name}`, X.post, `${X.role}, ${X.org}`, contact().join(' | '), '## Profile', profile(), ...(st.show.nums ? ['## Key numbers', X.numbers.map(n => `- ${n[1]}: ${n[0]}`).join('\n')] : []), ...now.flatMap(([k, es]) => ['## ' + S[k][0], es.map(e => `- **${e.d}** ${line(e)}`).join('\n')])].join('\n\n') + '\n';

/* a Word file is a zip of XML; this writes an uncompressed one */
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const zip = files => {
  const te = new TextEncoder(), parts = [], dir = []; let off = 0;
  const num = (...a) => { const b = []; for (const [v, n] of a) for (let i = 0; i < n; i++) b.push(v >>> 8 * i & 255); return new Uint8Array(b); };
  for (const [name, text] of files) {
    const n = te.encode(name), d = te.encode(text); let c = ~0; for (const x of d) c = crcT[(c ^ x) & 255] ^ (c >>> 8); c = ~c >>> 0;
    const meta = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [c, 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]], h = num([0x04034b50, 4], ...meta);
    parts.push(h, n, d); dir.push(num([0x02014b50, 4], [20, 2], ...meta, [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]), n); off += h.length + n.length + d.length;
  }
  const size = dir.reduce((a, b) => a + b.length, 0);
  return new Blob([...parts, ...dir, num([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [off, 4], [0, 2])], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
};
const docx = () => {
  const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), col = st.look === 'plain' ? '000000' : COLS[st.col].slice(1);
  const run = (t, o = '') => `<w:r><w:rPr>${o}</w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r>`, par = (r, p = '') => `<w:p><w:pPr>${p}</w:pPr>${r}</w:p>`, B = '<w:b/>', I = '<w:i/>';
  const names = s => s.split(/(Luai, A\. F\.)/).map(t => t && run(t, t === 'Luai, A. F.' ? B : '')).join('');
  const body = [par(run(X.name), '<w:pStyle w:val="Title"/>'), par(run(X.post, B)), par(run(`${X.role}, ${X.org}`)), par(run(contact().join('  |  '))), par(run('Profile'), '<w:pStyle w:val="Heading1"/>'), par(run(profile())),
    ...(st.show.nums ? [par(X.numbers.map((n, i) => run(`${i ? '   ' : ''}${n[0]} `, B) + run(n[1].toLowerCase())).join(''))] : []),
    ...now.flatMap(([k, es]) => [par(run(S[k][0]), '<w:pStyle w:val="Heading1"/>'), ...es.map(e => par(run(String(e.d)) + '<w:r><w:tab/></w:r>' + (e.pre ? names(e.pre) + run(e.t + ' ') + run(e.em, I) + run(`${e.s} ${e.u}`) : run(e.t, B) + (e.s ? run('. ' + e.s) : '')), '<w:tabs><w:tab w:val="left" w:pos="1900"/></w:tabs><w:ind w:left="1900" w:hanging="1900"/>'))])].join('');
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', font = st.look === 'formal' ? 'Georgia' : 'Calibri';
  const style = (id, n, sz, extra) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr>${extra}</w:pPr><w:rPr><w:b/><w:color w:val="${col}"/><w:sz w:val="${sz}"/></w:rPr></w:style>`;
  return zip([
    ['[Content_Types].xml', `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`],
    ['_rels/.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/_rels/document.xml.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['word/styles.xml', `${H}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/><w:sz w:val="20"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${style('Title', 'Title', 40, '')}${style('Heading1', 'heading 1', 26, '<w:keepNext/><w:spacing w:before="280" w:after="100"/>')}</w:styles>`],
    ['word/document.xml', `${H}<w:document ${W}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`]
  ]);
};
$('cv-pdf').onclick = () => { if (window.claude?.use) return say('This preview cannot open the print window. Save as PDF works on the live website; here, use Word.'); const t = document.title; document.title = file('pdf').slice(0, -4); say('In the print window, choose Save as PDF, and turn on background graphics if colours are missing.'); print(); document.title = t; };
$('cv-doc').onclick = () => save(file('docx'), docx()); $('cv-md').onclick = () => save(file('md'), new Blob([md()], { type: 'text/markdown' }));
$('cv-copy').onclick = async () => { try { await navigator.clipboard.writeText(md().replace(/\*\*|^#+ /gm, '')); say('Copied the CV text.'); } catch { say('Your browser blocked copying. Use Markdown instead.'); } };

st = base('academic'); controls();
/* wait until it is near the screen, so the page opens fast */
let ready = false; const first = () => { if (!ready) { ready = true; document.fonts.ready.then(draw); } };
const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { first(); io.disconnect(); } }, { rootMargin: '900px' }); io.observe($('cv'));
const ro = new ResizeObserver(() => ready && fit()); ro.observe($('sheet'));
/* printing from another page still prints the CV */
addEventListener('beforeprint', () => { const v = $('cv'); if (!v.hidden) return; v.hidden = false; ready = true; draw(); $('pages').style.zoom = 1; addEventListener('afterprint', () => { v.hidden = true; }, { once: true }); });
window.CVMaker = { first, docx, md, S };
}
