/* Books: three volumes that turn towards the cursor, and a reader with pages you drag to turn. */
const BOOKS = [
  { id: 'textbook', t: 'Decoding Dental Public Health', s: 'A Textbook of Dental Public Health: Principles and Practice', role: 'Editor and author', state: 'Forthcoming', pages: 224, spine: '#0f1d2a', ink: '#fff', d: 40,
    about: 'Why do oral diseases stay common when they are so preventable? This textbook looks for the answer in whole populations, not one mouth at a time. It began as revision notes shared by postgraduate students and grew into a structured guide to epidemiology, health promotion, policy, economics and ethics, with special chapters on global health, anthropology, ageing and the environment.', facts: ['23 chapters in 6 parts', '13 contributors', 'Malaysian and global examples'], see: ['Cover', 'Contents', 'Chapter 1'] },
  { id: 'guide', t: 'Decoding Dental Public Health', s: 'A Best Practice Guide to Policy, Prevention and Practice', role: 'Editor and author', state: 'Forthcoming', pages: 124, spine: '#13294b', ink: '#fff', d: 26,
    about: 'The companion for people who have to decide. Short, numbered documents turn the evidence into recommendations a clinician, programme manager or policy maker can use on the day. Each one shows how strong the recommendation is and what kind of evidence stands behind it, from fluoride toothpaste to teledentistry and AI.', facts: ['7 sections', 'Graded recommendations', 'Practice tools and checklists'], see: ['Cover', 'Contents', 'A key concept'] },
  { id: 'frontline', t: 'Putting Oral Health on the Frontline', s: 'Community Engagement Innovations by Dental Students across Asia', role: 'Co-editor, with Prof. Dr Rahimah Abdul Kadir and Assoc. Prof. Dr Shinan Zhang', state: 'First edition, 2026', pages: 122, spine: '#e9e6f0', ink: '#1a1a1f', d: 26,
    about: 'What happens when dental students leave the clinic and work with the people around them? This collection gathers every project entered in the SEAADE student competition over five years, from workplaces to villages and special schools. It adds a practical toolkit, so the next team does not have to start from zero.', facts: ['102 student projects', '43 dental schools', '8 countries, 2022 to 2026'], see: ['Cover', 'Five rounds, five cities', 'Five years in numbers'] }
];
{
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches; let cur = 0, leaf = 0;
$('stand').innerHTML = BOOKS.map((b, i) => `<button type="button" class="vol" style="--d:${b.d}px;--s:${b.spine};--k:${b.ink}" aria-label="${b.t}: ${b.s}"><span class="box"><img src="books/${b.id}-1.webp" alt="" width="960" height="1358"><i class="spine"><em>${b.t}</em></i><i class="edge"></i><i class="back"></i></span></button>`).join('');
const vols = [...$('stand').children];
const pick = i => { cur = i; const b = BOOKS[i]; vols.forEach((v, k) => v.setAttribute('aria-pressed', k === i)); $('b-about').innerHTML = `<p class="g">${b.state}</p><h3>${b.t}</h3><p class="st">${b.s}</p><p class="m">${b.role}</p><p>${b.about}</p><ul class="does">${b.facts.map((f, k) => `<li>${ic(['list', 'users', 'map'][k])}${f}</li>`).join('')}</ul><p class="row"><button type="button" id="b-open">${ic('book')}Open the preview</button></p>`; };
$('stand').onclick = e => { const i = vols.indexOf(e.target.closest('.vol')); if (i < 0) return; if (i === cur) open(); else pick(i); };
$('b-about').onclick = e => { if (e.target.closest('#b-open')) open(); };
if (!still) $('stand').onpointermove = e => { if (e.pointerType === 'touch') return; vols.forEach(v => { const b = v.getBoundingClientRect(); v.style.setProperty('--ry', `${Math.max(-30, Math.min(30, (e.clientX - b.left - b.width / 2) / 13)) - 14}deg`); v.style.setProperty('--rx', `${Math.max(-9, Math.min(9, (b.top + b.height / 2 - e.clientY) / 34))}deg`); }); };
$('stand').onpointerleave = () => vols.forEach(v => { v.style.removeProperty('--ry'); v.style.removeProperty('--rx'); });
pick(0);

/* reader */
const st = $('rd-stage'), leaves = () => [...st.children];
const pose = (extra = 0) => { leaves().forEach((l, i) => { const t = i < leaf ? -168 : 0; l.style.setProperty('--a', `${i === leaf && i < 2 ? t + extra : t}deg`); l.classList.toggle('gone', i < leaf); }); $('rd-prev').disabled = !leaf; $('rd-next').disabled = leaf === 2; $('rd-n').textContent = `${BOOKS[cur].see[leaf]}. Preview of 3 from ${BOOKS[cur].pages} pages`; };
const turn = d => { leaf = Math.max(0, Math.min(2, leaf + d)); pose(); };
const open = () => { const b = BOOKS[cur]; leaf = 0; $('rd-t').textContent = b.t; st.innerHTML = [1, 2, 3].map((n, i) => `<div class="leaf" style="z-index:${3 - i}"><img src="books/${b.id}-${n}.webp" alt="${b.see[i]}" width="960" height="1358" draggable="false"></div>`).join(''); pose(); $('reader').showModal(); window.ripple?.(innerWidth / 2, innerHeight / 2); };
$('rd-next').onclick = () => turn(1); $('rd-prev').onclick = () => turn(-1); $('rd-x').onclick = () => $('reader').close(); $('reader').onclick = e => { if (e.target === $('reader')) $('reader').close(); };
$('reader').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); turn(d); } };
let sx = null, dx = 0;
st.onpointerdown = e => { sx = e.clientX; dx = 0; st.setPointerCapture(e.pointerId); st.classList.add('drag'); };
st.onpointermove = e => { const b = st.getBoundingClientRect(); if (sx !== null) { dx = e.clientX - sx; if (dx < 0) pose(Math.max(-168, dx / b.width * 230)); else pose(); } else if (!still && e.pointerType !== 'touch') pose((e.clientX - b.left) / b.width > .6 ? -(((e.clientX - b.left) / b.width) - .6) * 45 : 0); };
st.onpointerup = () => { st.classList.remove('drag'); if (sx === null) return; sx = null; if (dx < -60) turn(1); else if (dx > 60) turn(-1); else if (Math.abs(dx) < 6) turn(leaf === 2 ? -2 : 1); else pose(); };
st.onpointercancel = () => { sx = null; st.classList.remove('drag'); pose(); }; st.onpointerleave = () => { if (sx === null && $('reader').open) pose(); };
}
