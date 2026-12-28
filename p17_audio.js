  /* =====================================================================
     RONDA I: audio. Todo viene de archivos en la carpeta audios/ (también se acepta audio/); si falta alguno, ese sonido no suena.
       audios/motos/   {fz|kawasaki|bobber}_{andando|quieta|rrum}.mp3
       audios/juego/   mostaza shushu jetpack paso escalera salto1 salto2 aterrizaje caida hoja perno   (.mp3)
       audios/fondos/  historia1/2 musica1-4 construccion1/2 boveda1/2 acortador1/2 contrarreloj contrarreloj_carrera
                       mapa_dia  mapa_atardecer1/2  mapa_noche1/2   (mapa de la isla y valle)
     ===================================================================== */
  const SND = { on: false, url: {}, has: {}, buf: {}, loops: {}, bg: {}, cnt: {}, sel: null, lw: null, ltod: -1, bgVol: .4, fx: .9, px: 0, pz: 0, py: 0, airT: 0, wasAir: false, lt: 0, mv: false, stp: -1, base: 0 };
  /* volúmenes del usuario (panel de sonido) y volumen base de cada sonido */
  var AUDV = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem('isla-aud') || '{}') || {}; } catch (e) {} return { m: typeof o.m === 'number' ? o.m : .8, f: typeof o.f === 'number' ? o.f : .8, mm: !!o.mm, fm: !!o.fm }; })();
  var JM = null; /* nodo maestro de los efectos (todo lo que suena por el contexto principal pasa por aquí) */
  function jmk() { const c = new (window.AudioContext || window.webkitAudioContext)(); try { const real = c.destination, m = c.createGain(); m.gain.value = AUDV.fm ? 0 : AUDV.f; m.connect(real); Object.defineProperty(c, 'destination', { value: m, configurable: true }); JM = m; } catch (e) {} return c; }
  const SNDG = { 'juego/salto1': .275, 'juego/salto2': .275, 'juego/aterrizaje': .35, 'juego/caida': .385, 'juego/hoja': .45, 'juego/perno': .5, 'juego/paso': .3, 'juego/escalera': .35, 'juego/jetpack': .38, 'juego/mostaza': .3, 'juego/shushu': .35 };
  ['fz', 'kawasaki', 'bobber'].forEach(k => { SNDG['motos/' + k + '_andando'] = k === 'kawasaki' ? .42 * .8 : .42; SNDG['motos/' + k + '_quieta'] = .42 * .6; SNDG['motos/' + k + '_rrum'] = .5; });
  const SND_BASES = ['audios/', 'audio/'];
  const SND_MK = { fz: 'fz', ninja: 'kawasaki', bobber: 'bobber' };
  const SND_FX = ['mostaza', 'shushu', 'jetpack', 'paso', 'escalera', 'salto1', 'salto2', 'aterrizaje', 'caida', 'hoja', 'perno'].map(n => 'juego/' + n)
    .concat(['fz', 'kawasaki', 'bobber'].reduce((a, k) => a.concat(['andando', 'quieta', 'rrum'].map(q => 'motos/' + k + '_' + q)), []));
  /* música de fondo: lista de pistas posibles por mapa (se usan las que existan, en orden) */
  const SND_POOL = {
    historia: ['historia1', 'historia2'], musica: ['musica1', 'musica2', 'musica3', 'musica4'], edps: ['construccion1', 'construccion2'], boveda: ['boveda1', 'boveda2'], url: ['acortador1', 'acortador2'],
    day: ['mapa_dia', 'mapa_dia1', 'mapa_dia2'], dusk: ['mapa_atardecer1', 'mapa_atardecer2'], night: ['mapa_noche1', 'mapa_noche2'], carrera: ['contrarreloj'], carreraRun: ['contrarreloj_carrera']
  };
  const sfxPath = n => (n.indexOf('/') < 0 ? 'juego/' + n : n);
  /* ¿existe el archivo? prueba la carpeta audios/ y, si no, audio/ (y descarta respuestas que no son audio) */
  function sndProbe(path) {
    if (SND.url[path]) return SND.url[path];
    return (SND.url[path] = (async () => {
      if (typeof fetch !== 'function') { SND.has[path] = false; return null; }
      const order = SND_BASES.slice(); if (SND.base) order.unshift(order.splice(SND.base, 1)[0]);
      for (const b of order) {
        const u = b + path + '.mp3';
        try {
          let r = await fetch(u, { method: 'HEAD' }); if (!r.ok || r.status === 405) r = await fetch(u, { headers: { Range: 'bytes=0-0' } });
          if (!r.ok) continue; const ct = r.headers.get('content-type') || ''; if (/html|json|text\/plain/.test(ct)) continue; SND.base = SND_BASES.indexOf(b); SND.has[path] = u; return u;
        } catch (e) {}
      }
      SND.has[path] = false; return null;
    })());
  }
  /* Los mp3 llevan un silencio al principio (retardo del codificador) y relleno al final: eso hace que los bucles suenen cortados.
     Se lee la etiqueta LAME/Xing del archivo para saber cuánto es y se loopea solo la parte real del audio (sin tocar el archivo original).
     Si no hay etiqueta, se recortan los silencios casi totales de las puntas. */
  function sndTrim(ab, buf) {
    const u = new Uint8Array(ab), sr = buf.sampleRate; let i = 0;
    if (u[0] === 0x49 && u[1] === 0x44 && u[2] === 0x33) i = 10 + ((u[6] & 127) << 21 | (u[7] & 127) << 14 | (u[8] & 127) << 7 | (u[9] & 127));
    while (i < u.length - 8 && !(u[i] === 0xFF && (u[i + 1] & 0xE0) === 0xE0)) i++;
    if (i < u.length - 8) {
      const ver = (u[i + 1] >> 3) & 3, lay = (u[i + 1] >> 1) & 3, si = (u[i + 2] >> 2) & 3, ch = (u[i + 3] >> 6) & 3;
      const rates = ver === 3 ? [44100, 48000, 32000] : ver === 2 ? [22050, 24000, 16000] : [11025, 12000, 8000], fr = rates[si], spf = ver === 3 ? 1152 : 576;
      const side = ver === 3 ? (ch === 3 ? 17 : 32) : (ch === 3 ? 9 : 17), o = i + 4 + side, tag = String.fromCharCode(u[o], u[o + 1], u[o + 2], u[o + 3]);
      if (lay === 1 && fr && (tag === 'Xing' || tag === 'Info')) {
        const g = k => (u[k] << 24 | u[k + 1] << 16 | u[k + 2] << 8 | u[k + 3]) >>> 0, fl = g(o + 4); let q = o + 8, frames = 0; if (fl & 1) { frames = g(q); q += 4; } if (fl & 2) q += 4; if (fl & 4) q += 100; if (fl & 8) q += 4;
        const enc = String.fromCharCode(u[q], u[q + 1], u[q + 2], u[q + 3]);
        if (frames > 0 && /^(LAME|Lavc|Lavf|GOGO|L3.9|Xing|ffmp)/.test(enc)) {
          const dl = (u[q + 21] << 4) | (u[q + 22] >> 4), pd = ((u[q + 22] & 15) << 8) | u[q + 23], r = sr / fr, n0 = frames * spf * r, n1 = (frames * spf - dl - pd) * r, L = buf.length;
          if (Math.abs(L - n1) < Math.abs(L - n0) && Math.abs(L - n1) < 900) return [0, buf.duration]; /* el navegador ya recortó solo */
          if (Math.abs(L - n0) < 3000) { const s0 = (dl + 529) / fr, d = Math.max(.05, (frames * spf - dl - pd) / fr); return [s0, Math.min(buf.duration, s0 + d)]; }
        }
      }
    }
    /* sin etiqueta: se recortan los silencios casi totales de las puntas (máx. 80 ms) */
    const nc = buf.numberOfChannels, n = buf.length, lim = Math.floor(sr * .08), th = .0012; let a = 0, b = n;
    const peak = k => { let m = 0; for (let c = 0; c < nc; c++) { const v = Math.abs(buf.getChannelData(c)[k]); if (v > m) m = v; } return m; };
    while (a < lim && a < n && peak(a) < th) a++; while (n - b < lim && b > a && peak(b - 1) < th) b--;
    return [a / sr, b / sr];
  }
  function sndBuf(path) {
    if (SND.buf[path]) return SND.buf[path];
    return (SND.buf[path] = (async () => {
      const u = await sndProbe(path); const c = ac(); if (!u || !c) return null;
      try { const r = await fetch(u); if (!r.ok) return null; const ab = await r.arrayBuffer(), raw = ab.slice(0); const buf = await c.decodeAudioData(ab); try { const t = sndTrim(raw, buf); buf._ls = t[0]; buf._le = t[1]; } catch (e) { buf._ls = 0; buf._le = buf.duration; } return buf; } catch (e) { return null; }
    })());
  }
  function sndOut() { const c = ac(); if (!c) return null; if (!SND.master) { SND.master = c.createGain(); SND.master.gain.value = 1; SND.master.connect(c.destination); } return SND.master; }
  /* sonido suelto (una vez) */
  function sfx(name, vol, rate) {
    if (!SND.on || SNDM.on || AUDV.fm) return; const path = sfxPath(name), b = SND.buf[path]; if (!b) { sndBuf(path); return; }
    b.then(buf => {
      const c = ac(), o = sndOut(); if (!buf || !c || !o || SNDM.on || AUDV.fm) return;
      const s = c.createBufferSource(), g = c.createGain(), ls = buf._ls || 0, le = buf._le || buf.duration; s.buffer = buf; s.playbackRate.value = rate || 1; g.gain.value = (vol == null ? 1 : vol) * (SNDG[path] == null ? .5 : SNDG[path]); s.connect(g); g.connect(o); s.start(0, ls, Math.max(.02, le - ls));
    });
  }
  /* Bucles sin salto: el final del clip se mezcla con el principio (fundido cruzado) para que el empalme no se oiga.
     Valor = segundos de mezcla. La Bobber queda como estaba (bucle plano), el resto usa el empalme. */
  const SEAM = { 'juego/jetpack': .3, 'motos/fz_andando': .3, 'motos/fz_quieta': .3, 'motos/kawasaki_andando': .3, 'motos/kawasaki_quieta': .3, 'juego/escalera': .12 };
  function sndSeam(buf, path) {
    const xf = SEAM[path]; if (!xf) return null; if (buf._seam !== undefined) return buf._seam;
    buf._seam = null; const c = ac(); if (!c) return null;
    const sr = buf.sampleRate, s0 = Math.floor((buf._ls || 0) * sr), s1 = Math.min(buf.length, Math.floor((buf._le || buf.duration) * sr)), N = s1 - s0, X = Math.min(Math.floor(xf * sr), Math.floor(N * .4));
    if (N < sr * .4 || X < 64) return null;
    const M = N - X, out = c.createBuffer(buf.numberOfChannels, M, sr);
    for (let ch = 0; ch < buf.numberOfChannels; ch++) { const a = buf.getChannelData(ch), o = out.getChannelData(ch); for (let i = 0; i < M; i++) o[i] = a[s0 + i]; for (let i = 0; i < X; i++) { const th = Math.PI / 2 * (i + .5) / X; o[i] = a[s0 + i] * Math.sin(th) + a[s0 + M + i] * Math.cos(th); } }
    return (buf._seam = out);
  }
  /* bucle con volumen objetivo (0 = apagado, con fundido) */
  function sndLoop(name, vol, rate) {
    const path = sfxPath(name), L = SND.loops[path] || (SND.loops[path] = { src: null, g: null, tm: 0 }), c = ac(); if (!c) return;
    if (vol > .001 && SND.on && !SNDM.on && !AUDV.fm) {
      if (L.tm) { clearTimeout(L.tm); L.tm = 0; }
      if (!L.src) {
        const p = SND.buf[path] || sndBuf(path); if (!p || L.pend) return; L.pend = 1;
        p.then(buf => { L.pend = 0; const o = sndOut(); if (!buf || !o || L.src) return; const s = c.createBufferSource(), g = c.createGain(), sb = sndSeam(buf, path); if (sb) { s.buffer = sb; s.loop = true; s.loopStart = 0; s.loopEnd = sb.duration; g.gain.value = 0; s.connect(g); g.connect(o); s.start(0, 0); } else { s.buffer = buf; s.loop = true; if (buf._ls || buf._le) { s.loopStart = buf._ls || 0; s.loopEnd = buf._le || buf.duration; } g.gain.value = 0; s.connect(g); g.connect(o); s.start(0, buf._ls || 0); } L.src = s; L.g = g; });
        return;
      }
      L.g.gain.setTargetAtTime(vol * (SNDG[path] == null ? .5 : SNDG[path]), c.currentTime, .07); if (rate) L.src.playbackRate.setTargetAtTime(rate, c.currentTime, .12);
    } else if (L.src && !L.tm) {
      L.g.gain.setTargetAtTime(0, c.currentTime, .06); L.tm = setTimeout(() => { try { L.src.stop(); } catch (e) {} L.src = null; L.g = null; L.tm = 0; }, 5000);
    }
  }
  /* un "rrum" de la moto (lo llama la animación de inactividad) */
  function sndRrum() { sfx('motos/' + (SND_MK[BSKIN] || 'fz') + '_rrum', .95); }
  /* música de fondo del mapa (HTMLAudio en bucle, fundido cruzado) */
  function bgEl(key) {
    let b = SND.bg[key]; if (b) return b; b = SND.bg[key] = { el: null, v: 0, ok: null };
    sndProbe('fondos/' + key).then(u => { if (!u) { b.ok = false; return; } const a = new Audio(u); a.loop = true; a.preload = 'auto'; a.volume = 0; b.el = a; b.ok = true; });
    return b;
  }
  /* qué lista de pistas corresponde ahora */
  function bgGroup() {
    const id = W.id;
    if (id === 'isla' || id === 'valle') { const tn = ['day', 'dusk', 'night'][todIdx] || 'day'; return { g: 'mapa_' + tn, pool: SND_POOL[tn], map: 1 }; }
    if (id === 'carrera') return { g: 'carrera', pool: (RACE.state === 'run' || RACE.state === 'count') ? SND_POOL.carreraRun : SND_POOL.carrera, fixed: 1 };
    return SND_POOL[id] ? { g: id, pool: SND_POOL[id] } : null;
  }
  function bgPick() {
    const gp = bgGroup(); if (!gp) return null;
    gp.pool.forEach(n => sndProbe('fondos/' + n));
    const known = gp.pool.every(n => SND.has['fondos/' + n] !== undefined); if (!known) return null;
    const ok = gp.pool.filter(n => SND.has['fondos/' + n]); if (!ok.length) return '';
    if (gp.fixed) return ok[0];
    return ok[Math.max(0, SND.cnt[gp.g] || 0) % ok.length];
  }
  function bgTick(dt) {
    /* cada entrada al mapa (y cada cambio día/atardecer/noche) avanza a la pista siguiente */
    if (W.id !== SND.lw) { SND.lw = W.id; const gp = bgGroup(); if (gp && !gp.fixed) SND.cnt[gp.g] = (SND.cnt[gp.g] == null ? -1 : SND.cnt[gp.g]) + 1; SND.ltod = todIdx; SND.pk = null; }
    else if (todIdx !== SND.ltod) { SND.ltod = todIdx; const gp = bgGroup(); if (gp && gp.map) SND.cnt[gp.g] = (SND.cnt[gp.g] == null ? -1 : SND.cnt[gp.g]) + 1; SND.pk = null; }
    const gp = bgGroup(); if (gp && gp.fixed) SND.pk = null; /* contrarreloj: siempre recalcula (mapa / carrera) */
    if (!SND.pk) { const pk = bgPick(); if (pk !== null) SND.pk = pk || ''; }
    let want = SND.pk || null;
    /* en el mundo música: o suena la música de BBazz o suena el fondo, nunca las dos */
    const own = (typeof MP !== 'undefined' && MP.st === 'play') || AUD.playing >= 0 || SHOW.on; if (own) want = null;
    SND.bgWant = want; if (want) bgEl(want);
    const hush = SNDM.on || paused || !SND.on || AUDV.mm;
    if (AUD.el) { try { AUD.el.volume = AUDV.m; AUD.el.muted = AUDV.mm || SNDM.on; } catch (e) {} }
    Object.keys(SND.bg).forEach(k => {
      const b = SND.bg[k]; if (!b.el) return; const tgt = (k === want && !hush) ? SND.bgVol * AUDV.m : 0; b.v += Math.max(-dt * .9, Math.min(dt * .9, tgt - b.v)); b.el.volume = Math.max(0, Math.min(1, b.v));
      if (tgt > 0 && b.el.paused) { const pr = b.el.play(); if (pr && pr.catch) pr.catch(() => {}); } else if (tgt === 0 && b.v <= .001 && !b.el.paused) { b.el.pause(); }
    });
  }
  /* estado del juego -> sonidos */
  function sndTick() {
    const nw = performance.now(), dt = Math.min(.25, Math.max(.01, (nw - SND.lt) / 1000)); SND.lt = nw;
    bgTick(dt);
    const pl = player, hush = SNDM.on || paused || !SND.on || pl.warp || AUDV.fm; const sp = Math.hypot(pl.x - SND.px, pl.z - SND.pz) / dt, vy = (pl.y - SND.py) / dt; SND.px = pl.x; SND.pz = pl.z; SND.py = pl.y;
    const riding = pl.riding, jet = JET.on, still = modalOpen;
    /* aterrizaje: caer desde un salto o una altura */
    if (pl.air && !SND.wasAir) { SND.airT = 0; SND.pkY = pl.y; } if (pl.air) { SND.airT += dt; if (pl.y > SND.pkY) SND.pkY = pl.y; }
    if (SND.wasAir && !pl.air && SND.airT > .3 && !riding && !hush && !pl.sliding && !pl.ctl) sfx('aterrizaje', SND.pkY - pl.y >= 4 ? 1 : .6); SND.wasAir = pl.air;
    /* pasos: un "paso" por cada vez que una pierna cruza el centro de la zancada */
    const climbing = CRN.act && (CRN.mode === 'climb' || CRN.mode === 'tclimb');
    const walking = !riding && !pl.air && !pl.ctl && !pl.sliding && !still && !hush && sp > .9;
    const sn = Math.floor(pl.ph * 2.4 / Math.PI); if (walking) { if (SND.stp !== sn) { if (SND.stp !== -1) sfx('paso', .8, .94 + Math.random() * .12); SND.stp = sn; } } else SND.stp = -1;
    sndLoop('escalera', climbing && !hush && Math.abs(vy) > .25 ? 1 : 0, 1);
    /* moto: cada una con su sonido quieta / andando */
    const mk = SND_MK[BSKIN] || 'fz', sets = ['fz', 'kawasaki', 'bobber'], q = {}, a = {};
    sets.forEach(k => { q[k] = 0; a[k] = 0; });
    if (riding && !hush) {
      const spd = Math.abs(bike.speed || 0); SND.mv = SND.mv ? spd > .45 : spd > .9;
      if (jet || !SND.mv) q[mk] = 1; else { a[mk] = 1; SND.rate = .96 + Math.min(1, spd / 34) * .2; }
    } else SND.mv = false;
    sets.forEach(k => { sndLoop('motos/' + k + '_quieta', q[k], k === 'kawasaki' ? 1.05 : 1); sndLoop('motos/' + k + '_andando', a[k], SND.rate || 1); });
    /* jetpack: 50 % puesto, 100 % propulsando */
    const thr = jet && !hush && (jumpHeld || JET.up || JET.dn) && !still;
    { const jt = jet && !hush ? (thr ? 1.1 : .93) : 1; SND.jr = (SND.jr || 1) + (jt - (SND.jr || 1)) * Math.min(1, dt * 4); sndLoop('jetpack', jet && !hush ? (thr ? 1 : .5) : 0, SND.jr); } /* el tono sube al propulsar y baja en reposo */
    /* mascotas en sus animaciones de inactividad: Mostaza ladra 2 veces como máximo, Shushu maúlla 2 o 3, por animación */
    { const nw = performance.now(); pets.forEach(p => {
      if (!p.found) return; const q = p._sq || (p._sq = { on: false, n: 0, t: 0 });
      if (p._ax && !hush) { if (!q.on) { q.on = true; q.n = p.id === 'gato' ? 2 + (Math.random() < .5 ? 1 : 0) : 2; q.t = nw + 500; }
        if (q.n > 0 && nw >= q.t) { q.n--; sfx(p.id === 'gato' ? 'shushu' : 'mostaza'); q.t = nw + 1500 + Math.random() * 1400; } }
      else if (!p._ax) q.on = false; }); }
  }
  /* se activa tras el primer gesto del usuario (política de audio de los navegadores) */
  function sndUnlock() {
    if (SND.on) return; const c = ac(); if (!c) return; SND.on = true; SND.lt = performance.now(); sndOut(); SND_FX.forEach(n => sndBuf(n));
    setInterval(() => { try { sndTick(); } catch (e) { if (!sndTick.err) { sndTick.err = 1; console.error('sndTick', e); } } }, 50);
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, sndUnlock, { once: false, passive: true, capture: true }));
  /* botón de silencio */
  { const st = document.createElement('style'); st.textContent = '#btnMute{position:fixed;z-index:9;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(112px + env(safe-area-inset-bottom,0px));width:46px;height:46px;border-radius:50%;border:3px solid var(--ink,#14213d);background:#fff8e7;color:var(--ink,#14213d);font:700 22px/1 var(--body);cursor:pointer;box-shadow:0 3px 0 var(--ink,#14213d);display:grid;place-items:center;padding:0}#btnMute[aria-pressed=true]{background:#ff6b6b}@media (pointer:coarse){#btnMute{bottom:calc(256px + env(safe-area-inset-bottom,0px))}}';
    document.head.appendChild(st); }
  const btnMute = document.createElement('button'); btnMute.id = 'btnMute'; btnMute.type = 'button'; btnMute.setAttribute('aria-label', 'Música y sonido'); btnMute.setAttribute('aria-expanded', 'false'); document.body.appendChild(btnMute);
  /* panel: MÚSICA y EFECTOS DE SONIDO, cada uno con silencio y volumen */
  { const st2 = document.createElement('style'); st2.textContent = '#sndPanel{position:fixed;z-index:30;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(166px + env(safe-area-inset-bottom,0px));width:min(320px,calc(100vw - 24px));box-sizing:border-box;background:#14213d;color:#fff;border:4px solid #ffd23f;border-radius:20px;box-shadow:0 6px 0 #000a;padding:12px 14px 14px}#sndPanel[hidden]{display:none}'
    + '#sndPanel h3{margin:0 0 8px;font:700 16px var(--display);color:#ffd23f;letter-spacing:.04em}#sndPanel .sr1{display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:center;margin:0 0 12px}#sndPanel .sr1 b{font:700 14px var(--display);letter-spacing:.03em}'
    + '#sndPanel .sr1 button{width:42px;height:38px;border:3px solid #fff;border-radius:12px;background:#2b3a63;color:#fff;font:700 18px/1 var(--body);cursor:pointer;padding:0}#sndPanel .sr1 button[aria-pressed=true]{background:#d62839}#sndPanel .sr1 .rg{grid-column:1 / -1;display:flex;align-items:center;gap:10px}#sndPanel .sr1 input[type=range]{flex:1;min-width:0;height:28px;accent-color:#ffd23f}#sndPanel .sr1 .rg span{font:700 13px var(--body);min-width:3.2em;text-align:right;color:#b9c6e6}'
    + '@media (max-width:760px){#sndPanel{bottom:calc(150px + env(safe-area-inset-bottom,0px))}}'; document.head.appendChild(st2); }
  const sndP = document.createElement('div'); sndP.id = 'sndPanel'; sndP.hidden = true; sndP.setAttribute('role', 'dialog'); sndP.setAttribute('aria-label', 'Sonido');
  sndP.innerHTML = '<h3>SONIDO</h3>' + [['m', 'mm', '🎵 MÚSICA'], ['f', 'fm', '✨ EFECTOS DE SONIDO']].map(q => '<div class="sr1" data-v="' + q[0] + '"><b>' + q[2] + '</b><button type="button" data-k="' + q[1] + '" aria-label="Silenciar ' + q[2] + '">🔊</button><div class="rg"><input type="range" min="0" max="100" step="1" aria-label="Volumen ' + q[2] + '"><span></span></div></div>').join('');
  document.body.appendChild(sndP);
  function sndSave() { try { localStorage.setItem('isla-aud', JSON.stringify(AUDV)); } catch (e) {} }
  function sndUI() {
    sndP.querySelectorAll('.sr1').forEach(r => { const v = r.dataset.v, k = $('button', r).dataset.k, inp = $('input', r); inp.value = Math.round(AUDV[v] * 100); $('span', r).textContent = Math.round(AUDV[v] * 100) + '%'; const b = $('button', r); b.textContent = AUDV[k] ? '🔇' : '🔊'; b.setAttribute('aria-pressed', String(!!AUDV[k])); });
    btnMute.textContent = (AUDV.mm && AUDV.fm) ? '🔇' : '🎵'; btnMute.title = 'Música y sonido';
  }
  function sndApply() {
    SNDM.on = AUDV.mm && AUDV.fm;
    try { if (JM) JM.gain.value = AUDV.fm ? 0 : AUDV.f; if (AUD.el) { AUD.el.volume = AUDV.m; AUD.el.muted = AUDV.mm || SNDM.on; }
      if (AUD.ctx) { if (AUDV.mm || SNDM.on) AUD.ctx.suspend(); else AUD.ctx.resume(); } if (jctx) { if (SNDM.on) jctx.suspend(); else if (!paused) jctx.resume(); } } catch (e) {}
    if (AUDV.fm || SNDM.on) Object.keys(SND.loops).forEach(k => sndLoop(k, 0, 1));
    sndUI(); sndSave();
  }
  sndP.addEventListener('input', e => { const r = e.target.closest('.sr1'); if (!r) return; AUDV[r.dataset.v] = +e.target.value / 100; if (AUDV[r.dataset.v] > 0) AUDV[$('button', r).dataset.k] = false; sndApply(); });
  sndP.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; AUDV[b.dataset.k] = !AUDV[b.dataset.k]; sndApply(); if (!AUDV[b.dataset.k] && b.dataset.k === 'fm') sfx('hoja', .8); });
  function sndPanelToggle(on) { sndP.hidden = !on; btnMute.setAttribute('aria-expanded', String(on)); }
  btnMute.addEventListener('click', e => { e.stopPropagation(); sndPanelToggle(sndP.hidden); if (sndP.hidden) cv.focus({ preventScroll: true }); });
  addEventListener('pointerdown', e => { if (!sndP.hidden && !e.target.closest('#sndPanel') && e.target !== btnMute) sndPanelToggle(false); }, true);
  addEventListener('keydown', e => { if (!sndP.hidden && e.code === 'Escape') { sndPanelToggle(false); e.stopImmediatePropagation(); } }, true);
  { try { if (localStorage.getItem('isla-aud') === null && localStorage.getItem('isla-mute') === '1') { AUDV.mm = AUDV.fm = true; } } catch (e) {} sndApply(); }
  setInterval(() => { try { const bp = document.getElementById('btnPause'); btnMute.style.display = bp && getComputedStyle(bp).display === 'none' ? 'none' : ''; if (btnMute.style.display === 'none') sndPanelToggle(false); } catch (e) {} }, 500);
