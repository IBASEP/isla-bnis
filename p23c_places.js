  /* ---- menú de lugares tipo acordeón, separado por mapa ---- */
  {
    const pl = $('#places'); const st = document.createElement('style');
    st.textContent = '#places .plg{display:grid;gap:6px}#places .plh{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border:2px solid var(--ink);border-radius:10px;background:var(--paper2);font:700 15px var(--display);color:var(--ink);cursor:pointer;user-select:none}#places .plh::after{content:"▾";margin-left:auto;transition:transform .15s}#places .plg.closed .plh::after{transform:rotate(-90deg)}#places .plh:hover,#places .plh:focus-visible{background:#fff}#places .plb{display:grid;gap:6px;padding:0 0 4px 10px}#places .plg.closed .plb{display:none}#places .plh[hidden]{display:none}';
    document.head.appendChild(st);
    const SECS = [['isla', '🏝 Isla BNIS', id => id && !id.startsWith('w:') && id !== 'valle'], ['valle', '🌆 Valle BNIS (ciudad)', id => id === 'valle'], ['otros', '🗺 Otros mapas', id => id && id.startsWith('w:')]];
    const open = { isla: true, valle: false, otros: false }, groups = {};
    const sync = () => { SECS.forEach(s => { const g = groups[s[0]]; g.classList.toggle('closed', !open[s[0]]); const h = g.querySelector('.plh'); h.setAttribute('aria-expanded', open[s[0]] ? 'true' : 'false'); h.hidden = false; const kids = [...g.querySelectorAll('.plb button')]; g.hidden = kids.every(b => b.hidden); }); };
    const build = () => {
      SECS.forEach(s => { if (groups[s[0]]) return; const g = document.createElement('div'); g.className = 'plg'; const h = document.createElement('div'); h.className = 'plh'; h.setAttribute('role', 'button'); h.tabIndex = 0; h.textContent = s[1]; const b = document.createElement('div'); b.className = 'plb'; g.append(h, b); const tg = () => { open[s[0]] = !open[s[0]]; sync(); }; h.addEventListener('click', e => { e.stopPropagation(); tg(); }); h.addEventListener('keydown', e => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); tg(); } }); groups[s[0]] = g; pl.appendChild(g); });
      [...pl.children].forEach(b => { if (b.tagName !== 'BUTTON') return; const s = SECS.find(q => q[2](b.dataset.id)); if (s) groups[s[0]].querySelector('.plb').appendChild(b); });
      SECS.forEach(s => { if (pl.lastElementChild !== groups[s[0]] || true) { if (groups[s[0]].parentNode !== pl) pl.appendChild(groups[s[0]]); } }); sync();
    };
    if (pl) { build(); let rq = 0; const later = () => { if (rq) return; rq = 1; requestAnimationFrame(() => { rq = 0; build(); }); };
      const _wp = worldPlaces; worldPlaces = function () { _wp.apply(this, arguments); later(); };
      new MutationObserver(later).observe(pl, { attributes: true, attributeFilter: ['hidden'], subtree: true }); }
    /* el panel de lugares abierto oculta el HUD de la ciudad (no se montan) y se agrega «Plaza central» */
    if (pl) { const sync2 = () => document.body.classList.toggle('plOpen', !pl.hidden); sync2(); new MutationObserver(sync2).observe(pl, { attributes: true, attributeFilter: ['hidden'] });
      const hb = document.createElement('button'); hb.type = 'button'; hb.dataset.id = 'w2home'; hb.innerHTML = '<i style="background:#ffd23f"></i>Plaza central (inicio)';
      hb.addEventListener('click', e => { e.stopPropagation(); pl.hidden = true; if (W === W2) { CITY.goHome(); } else if (typeof warpTo === 'function') { warpTo('valle', true); } });
      const addHb = () => { const g = pl.querySelector('.plg:nth-of-type(2) .plb'); const grp = [...pl.querySelectorAll('.plg')].find(x => x.querySelector('.plh') && /Valle/.test(x.textContent)); const bx = grp && grp.querySelector('.plb'); if (bx && !bx.contains(hb)) bx.appendChild(hb); hb.hidden = !PROG.disc.valle; }; addHb(); setInterval(addHb, 1500); }
  }
