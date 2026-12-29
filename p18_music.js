  /* =====================================================================
     RONDA K: reproductor grande en el escenario + minijuego de ritmo (U I O P)
       - Cada canción "jugable" del panel es un nivel. Las notas salen de analizar el audio (siempre igual para la misma canción).
       - Acierto: 3 pts (perfecto), 2 (bien), 1 (justo). 100 pts en una canción = personaje Músico.
       - Récords por canción en el servidor (api/musica_pts.php).
     ===================================================================== */
  var MGON = false; /* lo lee el código del escenario para no cerrarse mientras se juega */
  const RH = { on: false, st: 'idle', tr: null, i: 0, q: [], lo: 0, score: 0, combo: 0, maxc: 0, h: [0, 0, 0], miss: 0, la: -1, lp: 0, c0: 0, raf: 0, pops: [], fl: [0, 0, 0, 0], jt: 0, jtx: '', jk: 0, goal: false, last: 0, ended: false };
  const RH_KEYS = ['KeyU', 'KeyI', 'KeyO', 'KeyP'], RH_L = ['U', 'I', 'O', 'P'], RH_COL = ['#ff4d6d', '#ffd23f', '#3ddc84', '#4cc9f0'];
  const RH_TRAVEL = 1.7, RH_W3 = .06, RH_W2 = .11, RH_W1 = .17, RH_GOAL = 100, CHV = 3;

  /* ---------- análisis de audio: de la canción a una lista de [ms, carril] ---------- */
  function rhRand(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  async function rhDecode(url) {
    const r = await fetch(url); if (!r.ok) throw new Error('http-' + r.status);
    const ab = await r.arrayBuffer(), C = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!C) throw new Error('sin-audio');
    const oc = new C(1, 22050, 22050);
    const buf = await new Promise((ok, no) => { const p = oc.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); });
    const n = buf.length, nc = buf.numberOfChannels, out = new Float32Array(n);
    for (let c = 0; c < nc; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) out[i] += d[i] / nc; }
    return { data: out, sr: buf.sampleRate };
  }
  async function rhAnalyze(data, sr, seed, prog) {
    const N = 1024, HOP = 512, nf = Math.max(0, Math.floor((data.length - N) / HOP)), dur = data.length / sr;
    const cosT = new Float32Array(N / 2), sinT = new Float32Array(N / 2), win = new Float32Array(N), rev = new Uint16Array(N);
    for (let i = 0; i < N / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / N); sinT[i] = -Math.sin(2 * Math.PI * i / N); }
    for (let i = 0; i < N; i++) { win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / (N - 1)); let r = 0, x = i; for (let b = 0; b < 10; b++) { r = (r << 1) | (x & 1); x >>= 1; } rev[i] = r; }
    const bandOf = new Int8Array(N / 2).fill(-1), BD = [[1, 8], [9, 30], [31, 100], [101, 300]];
    BD.forEach((b, k) => { for (let j = b[0]; j <= b[1]; j++) bandOf[j] = k; });
    const re = new Float32Array(N), im = new Float32Array(N), prev = new Float32Array(N / 2), fx = [0, 1, 2, 3].map(() => new Float32Array(nf));
    for (let f = 0; f < nf; f++) {
      const o = f * HOP; for (let i = 0; i < N; i++) { re[rev[i]] = data[o + i] * win[i]; im[rev[i]] = 0; }
      for (let sz = 2; sz <= N; sz <<= 1) { const hs = sz >> 1, st = N / sz; for (let s0 = 0; s0 < N; s0 += sz) for (let k = 0, w = 0; k < hs; k++, w += st) { const a = s0 + k, b = a + hs, tr = re[b] * cosT[w] - im[b] * sinT[w], ti = re[b] * sinT[w] + im[b] * cosT[w]; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; } }
      const acc = [0, 0, 0, 0];
      for (let k = 1; k <= 300; k++) { const m = Math.sqrt(Math.sqrt(re[k] * re[k] + im[k] * im[k])), d = m - prev[k]; if (d > 0 && bandOf[k] >= 0) acc[bandOf[k]] += d; prev[k] = m; }
      for (let b = 0; b < 4; b++) fx[b][f] = acc[b];
      if (f % 500 === 499) { if (prog) prog(f / nf); await new Promise(r => setTimeout(r, 0)); }
    }
    /* cada banda se normaliza con su propia media y desviación */
    const z = fx.map(a => { let m = 0; for (let i = 0; i < nf; i++) m += a[i]; m /= Math.max(1, nf); let v = 0; for (let i = 0; i < nf; i++) v += (a[i] - m) * (a[i] - m); const sd = Math.sqrt(v / Math.max(1, nf)) + 1e-9; const o = new Float32Array(nf); for (let i = 0; i < nf; i++) o[i] = (a[i] - m) / sd; return o; });
    const on = new Float32Array(nf), ln = new Int8Array(nf);
    for (let f = 0; f < nf; f++) { let bi = 0, bv = z[0][f]; for (let b = 1; b < 4; b++) if (z[b][f] > bv) { bv = z[b][f]; bi = b; } on[f] = bv; ln[f] = bi; }
    /* media local (±1 s) para que las partes suaves también tengan notas */
    const pre = new Float64Array(nf + 1); for (let i = 0; i < nf; i++) pre[i + 1] = pre[i] + on[i];
    const W2 = 43, loc = new Float32Array(nf); for (let i = 0; i < nf; i++) { const a = Math.max(0, i - W2), b = Math.min(nf, i + W2 + 1); loc[i] = (pre[b] - pre[a]) / (b - a); }
    const pick = (thr, gap) => {
      const c = [];
      for (let f = 3; f < nf - 3; f++) { const v = on[f]; if (v - loc[f] < thr) continue; let ok = true; for (let j = 1; j <= 3 && ok; j++) if (on[f - j] > v || on[f + j] >= v) ok = false; if (ok) c.push({ f, s: v - loc[f] }); }
      const out = [], g = Math.round(gap * sr / HOP);
      for (const q of c) { const l = out[out.length - 1]; if (l && q.f - l.f < g) { if (q.s > l.s) out[out.length - 1] = q; } else out.push(q); }
      return out;
    };
    let thr = 1.2, ps = [];
    for (let it = 0; it < 16; it++) { ps = pick(thr, .2); const d = ps.length / Math.max(1, dur); if (d > 3.6) thr += .25; else if (d < 1.4 && thr > .35) thr -= .15; else break; }
    const notes = []; let l1 = -1, l2 = -1;
    for (const q of ps) {
      const t = (q.f * HOP + N / 2) / sr; if (t < 1.8 || t > dur - .8) continue;
      let lane = ln[q.f];
      if (lane === l1 && lane === l2) { let bi = -1, bv = .3; for (let b = 0; b < 4; b++) if (b !== lane && z[b][q.f] > bv) { bv = z[b][q.f]; bi = b; } lane = bi >= 0 ? bi : (lane + 1) % 4; }
      notes.push([Math.round(t * 1000), lane]); l2 = l1; l1 = lane;
    }
    if (notes.length < 24) { /* canción casi sin golpes: rejilla fija con azar de semilla fija */
      const rnd = rhRand(seed), out = []; let l = 0; for (let t = 2; t < dur - 1; t += .5) { let k = Math.floor(rnd() * 4); if (k === l) k = (k + 1) % 4; l = k; out.push([Math.round(t * 1000), k]); } return out;
    }
    return notes;
  }
  const RH_MEM = {};
  async function rhChart(tr, prog) {
    const key = 'isla-chart-' + CHV + '-' + tr.id + '-' + String(tr.url).split('/').pop(); if (RH_MEM[key]) return RH_MEM[key];
    const c = lsGet(key, null); if (c && c.length > 8) return (RH_MEM[key] = c);
    const d = await rhDecode(tr.url), ch = await rhAnalyze(d.data, d.sr, tr.id * 7919 + d.data.length, prog); RH_MEM[key] = ch; lsSet(key, ch); return ch;
  }

  /* ---------- servidor: récords por canción ---------- */
  async function rhBoard(tr) { try { const r = await API.call('/musica_pts.php?t=' + tr.id); return r.items || []; } catch (e) { return null; } }
  const rhBestKey = tr => 'isla-mbest-' + tr.id;
  const rhFmt = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const rhBoardHTML = (items, mine) => items === null ? '<p class="sub">No pude conectar con el servidor: aquí solo se guarda tu mejor marca en este navegador.</p>' : !items.length ? '<p class="sub">Todavía nadie tiene marca en esta canción. ¡Sé la primera persona!</p>'
    : '<ol class="rhB">' + items.map((r, i) => '<li' + (mine && r.name.toLowerCase() === mine.toLowerCase() ? ' class="me"' : '') + '><b>' + (i + 1) + '</b><span>' + esc(r.name) + '</span><em>' + r.pts + ' pts</em></li>').join('') + '</ol>';

  /* ---------- DOM del juego ---------- */
  const rhBox = document.createElement('div'); rhBox.id = 'rhBox'; rhBox.hidden = true;
  rhBox.innerHTML = '<canvas id="rhCv"></canvas><div id="rhHud"><div class="rt"><b id="rhT">♪</b><small id="rhTm"></small></div><div class="rs"><span id="rhSc">0</span><small id="rhGo">/ 100 para el personaje Músico</small></div><div class="rbar"><i id="rhFill"></i></div><div class="rj"><span id="rhCb"></span><span id="rhJ"></span></div><button id="rhX" type="button" aria-label="Salir del juego (Esc)" title="Salir (Esc)">✕</button></div>'
    + '<div id="rhPads">' + RH_L.map((l, i) => '<button type="button" data-l="' + i + '" style="--c:' + RH_COL[i] + '" aria-label="Nota ' + l + '">' + l + '</button>').join('') + '</div><div id="rhCnt"></div>';
  document.body.appendChild(rhBox);
  const rhCv = $('#rhCv', rhBox), rhx = rhCv.getContext('2d'), rhPads = $('#rhPads', rhBox), rhHud = $('#rhHud', rhBox), rhCnt = $('#rhCnt', rhBox);
  { const st = document.createElement('style'); st.textContent = [
    '#rhBox{position:fixed;inset:0;z-index:12;pointer-events:none}','#rhBox[hidden]{display:none}','#rhCv{position:absolute;inset:0;width:100%;height:100%}',
    '#rhHud{position:absolute;left:50%;transform:translateX(-50%);top:calc(max(12px,env(safe-area-inset-top,0px)) + 8px);width:min(92vw,440px);box-sizing:border-box;background:#14213d;color:#fff;border:4px solid #ffd23f;border-radius:20px;box-shadow:0 6px 0 #000a;padding:8px 14px 10px;text-align:center}',
    '@media (max-width:760px){#rhHud{top:calc(max(12px,env(safe-area-inset-top,0px)) + 58px);width:min(94vw,420px);padding:6px 12px 8px}}',
    '#rhHud .rt{padding-right:26px;display:flex;justify-content:space-between;gap:10px;font:600 13px var(--body);color:#b9c6e6}#rhHud .rt b{font:600 13px var(--body);color:#ffd23f;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:75%}',
    '#rhHud .rs{display:flex;align-items:baseline;justify-content:center;gap:8px;line-height:1;margin:2px 0}#rhHud .rs span{font:700 clamp(40px,8vw,58px)/1 var(--display);color:#ffd23f}#rhHud .rs small{font:600 13px var(--body);color:#b9c6e6;text-align:left;max-width:9em;line-height:1.1}',
    '#rhHud .rbar{height:10px;border-radius:99px;background:#2b3a63;overflow:hidden}#rhHud .rbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#4cc9f0,#3ddc84,#ffd23f);transition:width .12s}',
    '#rhHud .rj{display:flex;justify-content:space-between;align-items:center;min-height:26px;margin-top:5px;font:700 18px var(--display)}#rhCb{color:#ff9f6b}#rhJ{color:#fff}',
    '#rhPads{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom,0px));width:min(94vw,460px);height:86px;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;pointer-events:auto;touch-action:none}',
    '#rhPads button{border:4px solid #14213d;border-radius:18px;background:var(--c);color:#14213d;font:700 34px var(--display);box-shadow:0 5px 0 #14213d;cursor:pointer;touch-action:none;-webkit-user-select:none;user-select:none;padding:0}#rhPads button.on{transform:translateY(4px);box-shadow:0 1px 0 #14213d;filter:brightness(1.25)}',
    '#rhCnt{position:absolute;inset:0;display:grid;place-items:center;font:700 clamp(90px,24vw,200px)/1 var(--display);color:#fff;-webkit-text-stroke:6px #14213d;paint-order:stroke fill;text-shadow:0 8px 0 #14213d;pointer-events:none;text-align:center}',
    '#rhCnt small{display:block;font:600 clamp(16px,3vw,24px) var(--body);-webkit-text-stroke:0;text-shadow:none;background:#14213d;border-radius:12px;padding:6px 14px;margin-top:10px}',
    '#rhX{position:absolute;top:-14px;right:-10px;width:40px;height:40px;pointer-events:auto;border:3px solid var(--ink);border-radius:50%;background:#fffaf0;color:var(--ink);font:700 18px var(--display);box-shadow:0 3px 0 var(--ink);cursor:pointer;padding:0}',
    'body.inMg #showBtn,body.inShow #npChip,body.inMg #stPlayer{display:none!important}',
    /* reproductor grande del escenario */
    '#stPlayer{position:fixed;z-index:13;right:max(14px,env(safe-area-inset-right,0px));top:calc(max(12px,env(safe-area-inset-top,0px)) + 70px);width:min(390px,92vw);max-height:calc(100vh - 170px);display:flex;flex-direction:column;box-sizing:border-box;background:#14213d;color:#fff;border:4px solid #ff62b5;border-radius:22px;box-shadow:0 7px 0 #000a;padding:12px 14px 12px}',
    '#stPlayer[hidden]{display:none}',
    '#stPlayer .stag{display:inline-block;font:700 12px var(--display);letter-spacing:.08em;padding:3px 10px;border-radius:99px;background:#ff62b5;color:#14213d;margin-bottom:6px}',
    '#stPlayer #spT{display:block;font:700 clamp(20px,3.4vw,26px)/1.15 var(--display);color:#ffd23f;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#stPlayer #spS{display:block;font:600 13px var(--body);color:#b9c6e6;margin:2px 0 8px}',
    '#stPlayer .spp{height:14px;border-radius:99px;background:#2b3a63;overflow:hidden;cursor:pointer;margin-bottom:10px}#stPlayer .spp i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff62b5,#ffd23f)}',
    '#stPlayer .spc{display:flex;justify-content:center;align-items:center;gap:12px;margin-bottom:10px}#stPlayer .spc button{min-width:54px;height:48px;border:3px solid #fff;border-radius:14px;background:#2b3a63;color:#fff;font:700 18px var(--display);cursor:pointer}#stPlayer .spc button.big{min-width:78px;height:56px;background:#ff9a1f;color:#14213d;border-color:#14213d;font-size:24px}',
    '#stPlayer ul{list-style:none;margin:0;padding:0;overflow:auto;min-height:0;display:flex;flex-direction:column;gap:6px}',
    '#stPlayer li{display:flex;gap:6px;align-items:stretch}#stPlayer li button{border:2px solid #3b4b7a;border-radius:10px;background:#1d2d52;color:#fff;font:600 14px var(--body);cursor:pointer;padding:7px 9px}',
    '#stPlayer li .spn{flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#stPlayer li.cur .spn{background:#ff62b5;color:#14213d;border-color:#ff62b5;font-weight:700}',
    '#stPlayer li .spg{background:#3ddc84;color:#14213d;border-color:#3ddc84;font-weight:700;white-space:nowrap}#stPlayer li .spr{background:#ffd23f;color:#14213d;border-color:#ffd23f}#stPlayer li .spx{align-self:center;font:600 12px var(--body);color:#8fa0c8;padding:0 6px;white-space:nowrap}',
    '#stPlayer .sph2{font:600 12px var(--body);color:#8fa0c8;margin:8px 0 2px}',
    '@media (max-width:760px){#stPlayer{right:8px;left:8px;width:auto;top:auto;bottom:calc(84px + env(safe-area-inset-bottom,0px));max-height:44vh;padding:8px 10px;border-width:3px}#stPlayer #spT{font-size:18px}#stPlayer .spp{margin-bottom:6px}#stPlayer .spc{margin-bottom:6px;gap:8px}#stPlayer .spc button{height:40px}#stPlayer .spc button.big{height:44px}#stPlayer li button{padding:6px 8px;font-size:13px}}',
    '.rhB{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:4px}.rhB li{display:grid;grid-template-columns:30px 1fr auto;gap:8px;align-items:center;padding:6px 10px;border-radius:10px;background:#fff3d6;border:2px solid #14213d22}.rhB li.me{background:#ffd23f;border-color:#14213d}.rhB li b{font:700 16px var(--display)}.rhB li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rhB li em{font:700 15px var(--display);font-style:normal}',
    '.rhS{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}.rhS div{background:#fff3d6;border:2px solid #14213d;border-radius:12px;padding:6px 4px;text-align:center}.rhS b{display:block;font:700 22px var(--display)}.rhS small{font:600 11px var(--body);color:#3f4d6b}',
    '.rhBig{font:700 clamp(48px,12vw,72px)/1 var(--display);color:#ff4fa3;text-align:center;margin:4px 0}'
  ].join('\n'); document.head.appendChild(st); }

  /* ---------- reproductor grande ---------- */
  const stP = document.createElement('div'); stP.id = 'stPlayer'; stP.hidden = true;
  stP.innerHTML = '<div><span class="stag">♪ EN EL ESCENARIO</span><b id="spT">Música de BBazz</b><small id="spS"></small></div><div class="spp" id="spP" title="Ir a otro momento"><i id="spBar"></i></div>'
    + '<div class="spc"><button type="button" data-a="pv" aria-label="Canción anterior">|◀</button><button type="button" class="big" data-a="tg" aria-label="Pausa o play">▶</button><button type="button" data-a="nx" aria-label="Canción siguiente">▶|</button></div><ul id="spL"></ul>';
  document.body.appendChild(stP);
  let spKey = '';
  function spRefresh() {
    const vis = SHOW.on && SHOW.ph === 'sing' && !RH.on && !modalOpen && W === WM; stP.hidden = !vis; if (!vis) return;
    if (!MP.list) { mpLoad().then(() => { spKey = ''; }); }
    const list = MP.list || [], tr = list[MP.i % Math.max(1, list.length)];
    $('#spT', stP).textContent = tr ? tr.title : 'Música de BBazz';
    const el = AUD.el, d = el && isFinite(el.duration) ? el.duration : 0, c = el ? el.currentTime : 0;
    $('#spS', stP).textContent = list.length ? 'Pista ' + (MP.i % list.length + 1) + ' de ' + list.length + (d ? ' · ' + rhFmt(c) + ' / ' + rhFmt(d) : '') + (MP.st === 'play' ? '' : ' · en pausa') : 'Cargando…';
    $('#spBar', stP).style.width = (d ? Math.min(100, c / d * 100) : (MP.st === 'play' ? 100 : 0)) + '%';
    $('[data-a=tg]', stP).textContent = MP.st === 'play' ? '❚❚' : '▶';
    if (!document.getElementById('spdCss')) { const st = document.createElement('style'); st.id = 'spdCss'; st.textContent = '#stPlayer li .spn{display:flex;align-items:center;gap:8px}#stPlayer li .spt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#stPlayer li .spd{flex:none;font-weight:800;opacity:.75}'; document.head.appendChild(st); }
    /* duración de cada canción: se lee de los metadatos del audio (sin descargar el archivo completo) */
    list.forEach(t => { if (t.url && t.dur === undefined && !t.durReq) { t.durReq = 1; try { const a = new Audio(); a.preload = 'metadata'; a.addEventListener('loadedmetadata', () => { t.dur = isFinite(a.duration) ? a.duration : 0; spKey = ''; }); a.addEventListener('error', () => { if (t.dur === undefined) t.dur = 0; }); a.src = t.url; } catch (e) { t.dur = 0; } } });
    const k = list.map(t => t.id + t.title + t.playable + (t.dur || '')).join('|') + '#' + MP.i; if (k !== spKey) { spKey = k;
      $('#spL', stP).innerHTML = list.map((t, i) => '<li class="' + (i === MP.i ? 'cur' : '') + '"><button type="button" class="spn" data-i="' + i + '">' + '<span class="spt">' + (i === MP.i ? '♪ ' : '') + esc(t.title) + '</span>' + (t.dur ? '<small class="spd">' + rhFmt(t.dur) + '</small>' : '') + '</button>' + (t.playable && t.id ? '<button type="button" class="spg" data-g="' + i + '">🎮 Jugar</button><button type="button" class="spr" data-r="' + i + '" aria-label="Récords">🏆</button>' : '<span class="spx">solo escuchar</span>') + '</li>').join(''); }
  }
  stP.addEventListener('click', async e => {
    const a = e.target.closest('[data-a]'), n = e.target.closest('[data-i]'), g = e.target.closest('[data-g]'), r = e.target.closest('[data-r]'), p = e.target.closest('#spP');
    if (a) ({ pv: mpPrev, tg: mpToggle, nx: mpNext })[a.dataset.a](); else if (n) mpPlay(+n.dataset.i); else if (g) rhStart(+g.dataset.g); else if (r) rhRecords(+r.dataset.r);
    else if (p && AUD.el && isFinite(AUD.el.duration)) { const b = p.getBoundingClientRect(); try { AUD.el.currentTime = AUD.el.duration * Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)); } catch (er) {} }
    setTimeout(() => { spKey = ''; spRefresh(); }, 60); try { cv.focus({ preventScroll: true }); } catch (er) {}
  });
  setInterval(spRefresh, 200);
  MP.sinks.push(() => { spKey = ''; });

  /* ---------- récords ---------- */
  async function rhRecords(i) {
    const list = await mpLoad(), tr = list[i]; if (!tr || !tr.id) return; if (modalOpen) return;
    const best = lsGet(rhBestKey(tr), 0);
    openModal('<span class="tag">Récords</span><h2>' + esc(tr.title) + '</h2><p class="sub">' + (tr.dur ? 'Duración: <b>' + rhFmt(tr.dur) + '</b> · ' : '') + 'Tu mejor marca aquí: <b>' + best + ' pts</b></p><div id="rhBd"><p class="sub">Cargando…</p></div><div class="mrow"><button class="btn pri" id="rhPlay" type="button" data-focus>🎮 Jugar</button><button class="btn" id="rhBack" type="button">Cerrar</button></div>', r => {
      $('#rhBack', r).addEventListener('click', closeModal); $('#rhPlay', r).addEventListener('click', () => { closeModal(); rhStart(i); });
      rhBoard(tr).then(items => { const d = $('#rhBd', r); if (d) d.innerHTML = rhBoardHTML(items, lsGet('isla-pname', '')); });
    });
  }

  /* ---------- reloj de la canción ---------- */
  function rhNow() {
    const el = AUD.el; if (!el) return 0; const c = el.currentTime, p = performance.now(); if (c !== RH.la) { RH.la = c; RH.lp = p; }
    return (!el.paused && !el.ended && el.readyState >= 3) ? c + Math.min(.25, (p - RH.lp) / 1000) : c;
  }
  function rhSay(t, col, k) { RH.jtx = t; RH.jk = k || 0; const e = $('#rhJ', rhBox); e.textContent = t; e.style.color = col || '#fff'; e.style.transform = 'scale(1.25)'; setTimeout(() => { e.style.transform = ''; }, 110); }
  function rhHit(lane) {
    if (!RH.on || RH.st !== 'play') return; RH.fl[lane] = 1; const t = rhNow(); let bi = -1, bd = 9;
    for (let i = RH.lo; i < RH.q.length; i++) { const n = RH.q[i], dt = n.t - t; if (dt > RH_W1) break; if (n.l !== lane || n.s) continue; if (Math.abs(dt) < bd) { bd = Math.abs(dt); bi = i; } }
    if (bi < 0 || bd > RH_W1) return;
    const n = RH.q[bi], pts = bd <= RH_W3 ? 3 : bd <= RH_W2 ? 2 : 1; n.s = 1; n.p = pts; RH.h[3 - pts]++; RH.score += pts; RH.combo++; RH.maxc = Math.max(RH.maxc, RH.combo);
    RH.pops.push({ l: lane, t: performance.now(), c: pts === 3 ? '#fff' : pts === 2 ? '#ffe066' : '#9fb4e8' });
    rhSay(pts === 3 ? '¡Perfecto! +3' : pts === 2 ? '¡Bien! +2' : 'Justo +1', pts === 3 ? '#3ddc84' : pts === 2 ? '#ffd23f' : '#9fb4e8');
    if (!RH.goal && RH.score >= RH_GOAL) { RH.goal = true; toastL('★ ¡100 puntos! El personaje Músico es tuyo al terminar la canción', 4500); try { burst(V(player.x, player.y + 2, player.z), 30, 6); } catch (e) {} }
    rhHudUpd();
  }
  function rhHudUpd() {
    $('#rhSc', rhBox).textContent = RH.score; $('#rhFill', rhBox).style.width = Math.min(100, RH.score / RH_GOAL * 100) + '%';
    $('#rhCb', rhBox).textContent = RH.combo > 1 ? 'Combo x' + RH.combo : ''; $('#rhGo', rhBox).textContent = PROG.unl.musico ? 'puntos (personaje Músico ya es tuyo)' : RH.score >= RH_GOAL ? '¡personaje Músico!' : '/ 100 para el personaje Músico';
  }
  function rhLayout() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (rhCv.width !== Math.round(w * dpr)) { rhCv.width = Math.round(w * dpr); rhCv.height = Math.round(h * dpr); }
    rhx.setTransform(dpr, 0, 0, dpr, 0, 0); return { w, h };
  }
  function rhDraw(t) {
    const { w, h } = rhLayout(); rhx.clearRect(0, 0, w, h);
    const pr = rhPads.getBoundingClientRect(), hb = rhHud.getBoundingClientRect(), topY = hb.bottom + 12, botY = pr.bottom - 6, hitY = pr.top - 16, cx = pr.left + pr.width / 2, bw = pr.width;
    const sc = y => .5 + .5 * Math.max(0, Math.min(1.2, (y - topY) / (botY - topY))), lx = (l, y) => cx + (l - 1.5) * (bw / 4) * sc(y);
    /* carretera */
    rhx.fillStyle = 'rgba(14,20,45,.62)'; rhx.beginPath(); rhx.moveTo(cx - bw / 2 * sc(topY) - 6, topY); rhx.lineTo(cx + bw / 2 * sc(topY) + 6, topY); rhx.lineTo(cx + bw / 2 + 6, botY); rhx.lineTo(cx - bw / 2 - 6, botY); rhx.closePath(); rhx.fill();
    rhx.strokeStyle = 'rgba(255,255,255,.22)'; rhx.lineWidth = 2; for (let l = 0; l <= 4; l++) { rhx.beginPath(); rhx.moveTo(cx + (l - 2) * (bw / 4) * sc(topY), topY); rhx.lineTo(cx + (l - 2) * (bw / 4), botY); rhx.stroke(); }
    for (let l = 0; l < 4; l++) if (RH.fl[l] > .02) { rhx.fillStyle = RH_COL[l]; rhx.globalAlpha = RH.fl[l] * .28; rhx.beginPath(); rhx.moveTo(lx(l - .5, topY), topY); rhx.lineTo(lx(l + .5, topY), topY); rhx.lineTo(lx(l + .5, botY), botY); rhx.lineTo(lx(l - .5, botY), botY); rhx.closePath(); rhx.fill(); rhx.globalAlpha = 1; }
    rhx.strokeStyle = '#fff'; rhx.globalAlpha = .75; rhx.lineWidth = 3; rhx.beginPath(); rhx.moveTo(cx - bw / 2 - 6, hitY); rhx.lineTo(cx + bw / 2 + 6, hitY); rhx.stroke(); rhx.globalAlpha = 1;
    /* anillos de referencia: se pulsa cuando el círculo coincide con el anillo */
    { const rr0 = (bw / 4) * sc(hitY) * .36; for (let l = 0; l < 4; l++) { const x = lx(l, hitY); rhx.fillStyle = 'rgba(255,255,255,.12)'; rhx.beginPath(); rhx.arc(x, hitY, rr0, 0, TAU); rhx.fill(); rhx.strokeStyle = RH_COL[l]; rhx.lineWidth = 7; rhx.beginPath(); rhx.arc(x, hitY, rr0 + 3, 0, TAU); rhx.stroke(); rhx.strokeStyle = '#fff'; rhx.lineWidth = 2.5; rhx.beginPath(); rhx.arc(x, hitY, rr0 + 3, 0, TAU); rhx.stroke(); rhx.fillStyle = 'rgba(255,255,255,.6)'; rhx.font = '700 ' + Math.round(rr0 * .9) + 'px Fredoka, system-ui, sans-serif'; rhx.textAlign = 'center'; rhx.textBaseline = 'middle'; rhx.fillText(RH_L[l], x, hitY + 1); }
      if (RH.st === 'count' || t < 7) { const msg = 'Pulsa la letra cuando el círculo llegue al anillo blanco'; rhx.font = '700 15px system-ui,sans-serif'; const tw = rhx.measureText(msg).width + 24, ty = hitY - rr0 * 2.6; rhx.fillStyle = 'rgba(14,20,45,.85)'; rhx.beginPath(); rhx.roundRect ? rhx.roundRect(cx - tw / 2, ty - 16, tw, 32, 16) : rhx.rect(cx - tw / 2, ty - 16, tw, 32); rhx.fill(); rhx.fillStyle = '#ffd23f'; rhx.textAlign = 'center'; rhx.textBaseline = 'middle'; rhx.fillText(msg, cx, ty + 1); } }
    if (RH.st !== 'play' && RH.st !== 'count') return;
    for (let i = RH.q.length - 1; i >= RH.lo; i--) {
      const n = RH.q[i], dt = n.t - t; if (dt > RH_TRAVEL) continue; if (dt < -.5) break; if (n.s === 1) continue;
      const p = 1 - dt / RH_TRAVEL, y = topY + (hitY - topY) * p, k = sc(y), r = (bw / 4) * k * .36, x = lx(n.l, y);
      rhx.globalAlpha = n.s === 2 ? .35 : 1; rhx.fillStyle = RH_COL[n.l]; rhx.strokeStyle = '#14213d'; rhx.lineWidth = Math.max(2, 4 * k); rhx.beginPath(); rhx.arc(x, y, r, 0, TAU); rhx.fill(); rhx.stroke();
      rhx.fillStyle = 'rgba(255,255,255,.55)'; rhx.beginPath(); rhx.arc(x - r * .3, y - r * .3, r * .3, 0, TAU); rhx.fill();
      rhx.fillStyle = '#14213d'; rhx.font = '700 ' + Math.round(r * 1.0) + 'px Fredoka, system-ui, sans-serif'; rhx.textAlign = 'center'; rhx.textBaseline = 'middle'; rhx.fillText(RH_L[n.l], x, y + r * .06); rhx.globalAlpha = 1;
    }
    const nw = performance.now(); RH.pops = RH.pops.filter(q => nw - q.t < 380);
    RH.pops.forEach(q => { const u = (nw - q.t) / 380, x = lx(q.l, hitY); rhx.globalAlpha = 1 - u; rhx.strokeStyle = q.c; rhx.lineWidth = 6 * (1 - u) + 1; rhx.beginPath(); rhx.arc(x, hitY, (bw / 4) * .3 * (1 + u * 1.3), 0, TAU); rhx.stroke(); rhx.globalAlpha = 1; });
  }
  function rhLoop() {
    if (!RH.on) return; RH.raf = requestAnimationFrame(rhLoop);
    for (let l = 0; l < 4; l++) RH.fl[l] *= .88;
    if (RH.st === 'count') {
      const e = (performance.now() - RH.c0) / 1000; rhCnt.innerHTML = e < 3 ? (3 - Math.floor(e)) + '<small>' + esc(RH.tr.title) + '</small>' : '¡Ya!';
      if (e >= 3 && !RH.started) { RH.started = true; RH.st = 'play'; MP.st = 'game'; audPlay(RH.i, MP.list); rhCnt.innerHTML = ''; }
      rhDraw(-3 + e); return;
    }
    const t = rhNow();
    for (let i = RH.lo; i < RH.q.length; i++) { const n = RH.q[i]; if (n.t - t > RH_W1) break; if (!n.s && t - n.t > RH_W1) { n.s = 2; RH.miss++; if (RH.combo >= 8) rhSay('Combo perdido', '#ff6b6b'); else rhSay('Fallaste', '#ff6b6b'); RH.combo = 0; rhHudUpd(); } }
    while (RH.lo < RH.q.length && RH.q[RH.lo].s) RH.lo++;
    const el = AUD.el; $('#rhTm', rhBox).textContent = el && isFinite(el.duration) ? rhFmt(el.currentTime) + ' / ' + rhFmt(el.duration) : '';
    rhDraw(t);
    if (RH.st === 'play' && (RH.ended || (RH.lo >= RH.q.length && t > RH.last + 1.2))) rhFinish();
  }

  /* ---------- iniciar / terminar ---------- */
  async function rhStart(i) {
    if (RH.on || RH.st === 'load' || !SHOW.on || modalOpen) return;
    const list = await mpLoad(), tr = list[i]; if (!tr || !tr.playable || !tr.id) return;
    RH.st = 'load'; RH.on = true; MGON = true; RH.tr = tr; RH.i = i; stP.hidden = true; rhBox.hidden = false; document.body.classList.add('inMg');
    rhLayout(); rhHud.hidden = false; $('#rhT', rhBox).textContent = '♪ ' + tr.title; $('#rhSc', rhBox).textContent = '0'; $('#rhFill', rhBox).style.width = '0'; $('#rhCb', rhBox).textContent = ''; $('#rhJ', rhBox).textContent = ''; $('#rhTm', rhBox).textContent = '';
    rhCnt.innerHTML = '<small>Preparando la canción…</small>';
    try { audStop(); MP.st = 'game'; mpUI(); } catch (e) {}
    let ch; try { ch = await rhChart(tr, p => { rhCnt.innerHTML = '<small>Analizando la canción… ' + Math.round(p * 100) + '%</small>'; }); } catch (e) { ch = null; }
    if (!RH.on) return; /* se salió mientras cargaba */
    if (!ch || ch.length < 8) { toast('No pude preparar esa canción para jugar'); rhAbort(true); return; }
    RH.q = ch.map(c => ({ t: c[0] / 1000, l: c[1], s: 0, p: 0 })); RH.lo = 0; RH.last = RH.q[RH.q.length - 1].t; RH.score = 0; RH.combo = 0; RH.maxc = 0; RH.h = [0, 0, 0]; RH.miss = 0; RH.pops = []; RH.goal = false; RH.ended = false; RH.started = false; RH.la = -1;
    if (!AUD.el) { try { audPlay(i, list); audStop(); } catch (e) {} }
    if (AUD.el && !AUD.el._rh) { AUD.el._rh = 1; AUD.el.addEventListener('ended', () => { if (RH.on && RH.st === 'play') RH.ended = true; }); }
    rhHudUpd(); RH.st = 'count'; RH.c0 = performance.now(); cancelAnimationFrame(RH.raf); RH.raf = requestAnimationFrame(rhLoop);
  }
  function rhClose() { RH.on = false; RH.st = 'idle'; MGON = false; cancelAnimationFrame(RH.raf); rhBox.hidden = true; rhCnt.innerHTML = ''; document.body.classList.remove('inMg'); }
  /* salir sin terminar (Esc, botón, cambiar de mundo): la música sigue como reproductor normal */
  function rhAbort(silent) {
    if (!RH.on) return; const was = RH.st; rhClose(); if (was === 'load' || was === 'count') { try { audStop(); } catch (e) {} MP.st = 'pause'; } else { MP.st = 'play'; }
    try { mpUI(); } catch (e) {} if (!silent) toast('Saliste del juego'); try { cv.focus({ preventScroll: true }); } catch (e) {}
  }
  async function rhFinish() {
    if (RH.st !== 'play') return; RH.st = 'done'; const tr = RH.tr, sc = RH.score, i = RH.i, tot = RH.q.length, h = RH.h.slice(), miss = RH.miss, mc = RH.maxc; rhClose();
    try { audStop(); } catch (e) {} MP.st = 'pause'; try { mpUI(); } catch (e) {}
    const prevBest = lsGet(rhBestKey(tr), 0), nb = sc > prevBest; if (nb) lsSet(rhBestKey(tr), sc);
    const gain = sc >= RH_GOAL && !PROG.unl.musico, falta = RH_GOAL - sc;
    whenFree(() => openModal('<span class="tag">Resultado</span><h2>' + esc(tr.title) + '</h2><div class="rhBig">' + sc + ' pts</div>'
      + '<div class="rhS"><div><b>' + h[0] + '</b><small>Perfectos (3)</small></div><div><b>' + h[1] + '</b><small>Bien (2)</small></div><div><b>' + h[2] + '</b><small>Justo (1)</small></div><div><b>' + miss + '</b><small>Fallos</small></div></div>'
      + '<p class="sub">' + tot + ' notas · combo máximo ' + mc + (nb && sc > 0 ? ' · <b>¡nueva mejor marca tuya!</b>' : ' · tu mejor: ' + Math.max(prevBest, sc) + ' pts') + '</p>'
      + (gain ? '<p><b>★ ¡Llegaste a los 100 puntos!</b> Ganaste el personaje Músico.</p>' : PROG.unl.musico ? '' : '<p class="sub">Te faltaron <b>' + Math.max(0, falta) + '</b> puntos para el personaje Músico (100 en una canción).</p>')
      + (API.base && sc > 0 ? '<form id="rhF" novalidate style="margin:10px 0 4px"><label class="sr" for="rhN">Tu nombre</label><div style="display:flex;gap:8px"><input id="rhN" class="inp" maxlength="24" placeholder="Tu nombre para el ranking" value="' + esc(lsGet('isla-pname', '')) + '" style="flex:1;min-width:0"><button class="btn pri" id="rhS" type="submit">Guardar marca</button></div><p id="rhO" class="sub" role="status" style="min-height:1.3em;margin:4px 0 0"></p></form>' : '')
      + '<h3 style="margin:10px 0 0;font:700 17px var(--display)">🏆 Mejores marcas</h3><div id="rhBd"><p class="sub">Cargando…</p></div>'
      + '<div class="mrow"><button class="btn pri" id="rhAg" type="button"' + (API.base && sc > 0 ? '' : ' data-focus') + '>Jugar de nuevo</button><button class="btn" id="rhBk" type="button">Volver al escenario</button></div>', r => {
      let mine = lsGet('isla-pname', ''); const load = () => rhBoard(tr).then(it => { const d = $('#rhBd', r); if (d) d.innerHTML = rhBoardHTML(it, mine); }); load();
      $('#rhBk', r).addEventListener('click', closeModal); $('#rhAg', r).addEventListener('click', () => { closeModal(); setTimeout(() => rhStart(i), 50); });
      const f = $('#rhF', r); if (f) f.addEventListener('submit', async e => {
        e.preventDefault(); const nm = $('#rhN', r).value.trim(), o = $('#rhO', r); if (nm.length < 2) { o.textContent = 'Escribe tu nombre (mínimo 2 letras).'; o.style.color = '#c0243b'; return; }
        $('#rhS', r).disabled = true; o.style.color = ''; o.textContent = 'Guardando…'; let ok = false; try { await API.call('/musica_pts.php', { t: tr.id, name: nm.slice(0, 24), pts: sc, web: '' }); ok = true; } catch (er) {}
        if (ok) { mine = nm; lsSet('isla-pname', nm); o.textContent = '¡Marca guardada!'; load(); } else { o.textContent = 'No pude guardar ahora (¿sin servidor o muchas marcas seguidas?). Intenta más tarde.'; o.style.color = '#c0243b'; $('#rhS', r).disabled = false; }
      });
    }));
    if (gain) setTimeout(() => { try { unlockSuit('musico', 'Hiciste 100 puntos o más en una canción del escenario. Ganaste el personaje Músico.'); } catch (e) {} }, 400);
  }

  /* ---------- teclas y botones ---------- */
  addEventListener('keydown', e => {
    if (!RH.on || e.ctrlKey || e.metaKey || e.altKey) return; const l = RH_KEYS.indexOf(e.code);
    if (l >= 0) { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) { rhHit(l); const b = rhPads.children[l]; b.classList.add('on'); } return; }
    if (e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) rhAbort(false); }
  }, true);
  addEventListener('keyup', e => { const l = RH_KEYS.indexOf(e.code); if (l >= 0) rhPads.children[l].classList.remove('on'); }, true);
  rhPads.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); b.classList.add('on'); rhHit(+b.dataset.l); try { b.setPointerCapture(e.pointerId); } catch (er) {} });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => rhPads.addEventListener(ev, e => { const b = e.target.closest('button'); if (b) b.classList.remove('on'); }));
  $('#rhX', rhBox).addEventListener('click', () => rhAbort(false));
  { const ol = WM.onLeave; WM.onLeave = f => { if (RH.on) rhAbort(true); stP.hidden = true; if (ol) ol(f); }; }
