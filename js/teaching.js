/* Teaching page. */
{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
/* teach, build, study, link, link text */
const T = [
  ['Dental Public Health, as coordinator', 'KAPeL, the clinical e-logbook students use at the chair', 'Explainable AI for caries risk', '#xai', 'Try the idea', '#5b9dff'],
  ['Chairside oral health education', 'Role-play with AI patients', 'CritIC: do students question the AI?', '#critic', 'Try a conversation', '#a78bfa'],
  ['Cariology for pre-clinical students', 'MetaCarioBlox, a virtual dental faculty', 'A multi-institutional study in Malaysia', '#innovations', 'See the platform', '#ff7a66'],
  ['Community engagement', 'The SEAADE student competition, as secretariat since 2022', 'Its impact on learning, and a book of student projects from across Asia', '#books', 'Open the book', '#ffc24b'],
  ['Smoking cessation skills', 'A hands-on workshop, Gold Award 2021', 'The role of the dental team in helping patients quit', '#papers', 'Read the papers', '#f472b6'],
  ['Undergraduate Research Project, as coordinator', 'An online portal for proposals and submissions', 'How students across the faculty learn to do research', '#innovations', 'See the portal', '#5fd0f3']
];
$('threads').innerHTML = T.map(t => `<a class="thread" href="${t[3]}" style="--k:${t[5]}"><span>${esc(t[0])}</span><i></i><span>${esc(t[1])}</span><i></i><span>${esc(t[2])}</span><em>${t[4]}</em></a>`).join('');
const L = {
  Courses: MORE.courses,
  Supervision: MORE.supervision,
  Assessing: [['Faculty', 'Chairperson and panel member, research project presentations', 'Master of Dental Public Health, 2025 to 2026'], ['External', 'Board and assessor panel, DrDPH proposal defence', 'Universiti Malaya and Universiti Teknologi MARA, 2026'], ['National', 'Quality Assurance and Documentation Lead, Professional Qualifying Examination committee', 'Malaysian Dental Council examination at UKM'], ['Faculty', 'Question setting, Year Three semester test', 'Session 2025/2026'], ['Faculty', 'Judging committee and head of the OHE-AVA competition', 'Research, Innovation and Entrepreneurship Symposium 2026']],
  Training: [['2026', 'Fellow, Faculty of Dental Trainers (FDTFEd)', 'Royal College of Surgeons of Edinburgh'], ['2026', 'Certificate of Competency in Effective Mentoring and Supervision', 'BAKAT-UKM'], ['2026', 'Google Certified Educator Level 1', 'Google for Education'], ['2026', 'Google Gemini Academy', 'Google for Education'], ['2026', 'AI Champion', 'Ministry of Higher Education Malaysia'], ['2024 to 2025', 'Young Ambassador, VR-Haptic Thinkers Global Consortium', 'International network on digital, VR and haptic dental education']]
};
const K = Object.keys(L); $('t-tabs').innerHTML = K.map(k => `<button type="button" role="tab" aria-controls="t-list">${ic({ Courses: 'book', Supervision: 'users', Assessing: 'check', Training: 'award' }[k])}${k}</button>`).join('');
/* courses and supervision: grouped by level, with coloured ovals that also filter the list.
   course: level, role, title, detail. supervision: level, status, role, years, title, programme */
const ROLE = { coord: 'Coordinator', cocoord: 'Co-coordinator', colect: 'Co-lecturer', ongoing: 'Ongoing', upcoming: 'Upcoming', completed: 'Completed', main: 'Main supervisor', co: 'Co-supervisor' };
let only = '', tab = 'Courses';
const coded = () => {
  const A = L[tab], c = tab === 'Courses', R = A.filter(r => !only || r[1] === only);
  $('t-list').innerHTML = ovalBar(c ? 'Filter by role' : 'Filter by status', [['', 'All', '', A.length], ...(c ? ['coord', 'cocoord', 'colect'] : ['ongoing', 'upcoming', 'completed']).map(v => [v, ROLE[v], v, A.filter(r => r[1] === v).length])], only)
    + (c ? ['Undergraduate', 'Postgraduate'] : ['Postgraduate', 'Undergraduate']).map(g => { const x = R.filter(r => r[0] === g); return x.length ? `<li class="sg">${ic(g === 'Undergraduate' ? 'book' : 'teach')}${g}<small>${x.length}</small></li>` + x.map(r => `<li class="sv"><p class="ovals">${oval(r[1], ROLE[r[1]])}${c ? '' : oval(r[2], ROLE[r[2]])}</p><b>${esc(c ? r[2] : r[4])}</b><p>${c ? esc(r[3]) : `${esc(r[5])}, ${r[3]}`}</p></li>`).join('') : ''; }).join('');
};
$('t-list').onclick = e => { const b = e.target.closest('.sf button'); if (!b) return; only = b.dataset.s; coded(); $('t-list').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); $('t-list').scrollTop = 0; };
const show = (i, f) => { [...$('t-tabs').children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; if (f && k === i) b.focus(); }); if (i < 2) { only = ''; tab = K[i]; coded(); $('t-list').scrollTop = 0; return; } $('t-list').innerHTML = L[K[i]].map(r => `<li><span>${esc(r[0])}</span><b>${esc(r[1])}</b><p>${esc(r[2])}</p></li>`).join(''); $('t-list').scrollTop = 0; };
$('t-tabs').onclick = e => { const i = [...$('t-tabs').children].indexOf(e.target.closest('button')); if (i >= 0) show(i); };
$('t-tabs').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) show(([...$('t-tabs').children].indexOf(document.activeElement) + d + K.length) % K.length, true); };
show(0);
}
