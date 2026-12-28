/* The name: every letter rises, swells and leans as the cursor passes, on small springs. A click or tap decodes it letter by letter. */
if (CSS.supports('(-webkit-background-clip:text) or (background-clip:text)')) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, SETS = { thin: '1:|!;', cap: 'EFLTPZ023456789', low: 'acesuxz02357' };
  document.querySelectorAll('.name').forEach(h => {
    const text = h.textContent.trim(); h.setAttribute('aria-label', text);
    h.innerHTML = text.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<i>${c}</i>`).join('')}</span>`).join(' '); h.classList.add('live');
    const L = [...h.querySelectorAll('i')].map(e => ({ e, c: e.textContent, x: 0, y: 0, k: 0, v: 0, r: 0, rv: 0, hop: 0 }));
    let W = 0, mx = -1e4, my = -1e4, sn = 1.25, goal = .38, raf = 0, last = 0, dec = 0, wave = 0;
    const measure = () => { if (!h.offsetParent) return; for (const l of L) { l.e.style.width = ''; l.e.style.transform = 'none'; l.e.textContent = l.c; } const b = h.getBoundingClientRect(); W = b.width; const m = L.map(l => l.e.getBoundingClientRect()); L.forEach((l, i) => { l.x = m[i].left - b.left + m[i].width / 2; l.y = m[i].top - b.top + m[i].height / 2; l.e.style.width = m[i].width.toFixed(2) + 'px'; l.e.style.setProperty('--o', (m[i].left - b.left).toFixed(1) + 'px'); }); h.style.setProperty('--w', W.toFixed(1) + 'px'); };
    const tick = now => {
      raf = 0; if (!h.offsetParent) return; const q = Math.min(3, (now - last) / 16.7 || 1); last = now; let busy = Math.abs(goal - sn) > .002; sn += (goal - sn) * .07 * q; h.style.setProperty('--sn', sn.toFixed(4));
      L.forEach((l, i) => {
        const dx = mx - l.x, dy = my - l.y, near = Math.exp(-(dx * dx) / 2600 - (dy * dy) / 5200), t = wave ? (now - wave) / 1000 - i * .035 : 9, hop = t > 0 && t < .5 ? Math.sin(t / .5 * Math.PI) * .8 : 0, to = Math.max(near, hop), lean = Math.max(-1, Math.min(1, -dx / 46)) * near;
        l.v = (l.v + (to - l.k) * .16 * q) * Math.pow(.74, q); l.k += l.v * q; l.rv = (l.rv + (lean - l.r) * .16 * q) * Math.pow(.74, q); l.r += l.rv * q;
        l.e.style.transform = `translateY(${(-9 * l.k).toFixed(2)}px) rotate(${(l.r * 9).toFixed(2)}deg) scale(${(1 + l.k * .17).toFixed(3)})`; l.e.style.fontWeight = 640 + Math.round(Math.max(0, Math.min(1, l.k)) * 16) * 10;
        if (dec) { const a = (now - dec) / 1000 - i * .045; const s = a < 0 || a > .32 ? l.c : l.c === '.' ? '.' : (g => g[(now / 45 + i * 7 | 0) % g.length])(SETS[/[irlj]/.test(l.c) ? 'thin' : /[A-Z]/.test(l.c) ? 'cap' : 'low']); if (l.e.textContent !== s) l.e.textContent = s; if (a <= .34) busy = true; }
        if (Math.abs(l.v) > .002 || Math.abs(to - l.k) > .004 || Math.abs(l.rv) > .002 || t < .6) busy = true;
      });
      if (busy) raf = requestAnimationFrame(tick); else dec = wave = 0;
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const go = () => { measure(); if (!W) return; if (calm) { h.style.setProperty('--sn', .38); return; } kick(); };
    document.fonts.ready.then(go); const ro = new ResizeObserver(() => { if (Math.abs(h.offsetWidth - W) > 1 || !W) go(); }); ro.observe(h.parentElement); addEventListener('hashchange', () => setTimeout(() => { if (h.offsetParent) { sn = 1.25; go(); } }, 60));
    if (calm) return;
    addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !h.offsetParent) return; const b = h.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; goal = 1 - e.clientX / innerWidth * 1.3; kick(); }, { passive: true });
    h.addEventListener('click', () => { const n = performance.now(); if (dec && n - dec < 900) return; dec = wave = n; sn = 1.25; kick(); });
  });
}
