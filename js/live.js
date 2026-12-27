/* Live citation numbers from OpenAlex, a free academic index, found by ORCID. If it cannot be reached, the saved numbers stay.
   Google Scholar offers no way for a website to read its numbers, so update SCHOLAR by hand from the profile page. */
const SCHOLAR = { cites: 122, when: 'Dec 2026' };
const LIVE = (async () => {
  try {
    const get = async u => { const r = await fetch('https://api.openalex.org/' + u, { signal: AbortSignal.timeout(9000) }); if (!r.ok) throw 0; return r.json(); };
    const a = await get('authors/orcid:0000-0002-9921-6375'), id = a.id.split('/').pop();
    const w = await get(`works?filter=author.id:${id}&per-page=200&select=doi,cited_by_count`);
    const n = +a.cited_by_count, h = +a.summary_stats.h_index; if (!(n > 0 && h > 0)) throw 0;
    document.getElementById('n-cite').textContent = n; document.getElementById('n-h').textContent = h;
    const s = document.getElementById('n-live'); s.textContent = `Live from OpenAlex. Google Scholar: ${SCHOLAR.cites}, ${SCHOLAR.when}`; s.className = 'on';
    return { works: Object.fromEntries(w.results.filter(x => x.doi).map(x => [x.doi.replace('https://doi.org/', '').toLowerCase(), +x.cited_by_count])) };
  } catch { return null; }
})();
