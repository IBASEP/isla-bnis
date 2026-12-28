  /* =====================================================================
     RONDA P6: biblioteca de sonidos sintetizados (S6) y su conexión con las teclas E, monolitos, grúa, tijeras, etc.
     ===================================================================== */
  const S6 = window.S6 = (() => {
    const ok = () => SND.on && !SNDM.on && !AUDV.fm && !paused;
    const last = {};
    const gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    let nb = null;
    function X() { if (!ok()) return null; const c = ac(), o = sndOut(); if (!c || !o) return null; if (!nb || nb.sampleRate !== c.sampleRate) { nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return { c, o, t: c.currentTime + .005 }; }
    /* tono con barrido de frecuencia, vibrato y filtro pasa-bajos opcionales */
    function tn(x, f0, f1, t0, d, g, type, vib, lp) {
      const c = x.c, os = c.createOscillator(), gn = c.createGain(); os.type = type || 'sine'; const T = x.t + t0;
      os.frequency.setValueAtTime(f0, T); if (f1 !== f0) os.frequency.exponentialRampToValueAtTime(Math.max(20, f1), T + d);
      if (vib) { const lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = vib; lg.gain.value = f0 * .05; lf.connect(lg); lg.connect(os.frequency); lf.start(T); lf.stop(T + d + .05); }
      gn.gain.setValueAtTime(.0001, T); gn.gain.exponentialRampToValueAtTime(Math.max(.0002, g), T + .006); gn.gain.exponentialRampToValueAtTime(.0001, T + d);
      let n = os; if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; os.connect(f); n = f; }
      n.connect(gn); gn.connect(x.o); os.start(T); os.stop(T + d + .05);
    }
    /* ruido filtrado con barrido; atk = ataque en s */
    function nz(x, t0, d, g, type, f0, f1, q, atk) {
      const c = x.c, s = c.createBufferSource(), f = c.createBiquadFilter(), gn = c.createGain(), T = x.t + t0; s.buffer = nb; s.loop = true;
      f.type = type; f.frequency.setValueAtTime(f0, T); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), T + d); f.Q.value = q || 1;
      const a = Math.min(atk || .004, d * .5); gn.gain.setValueAtTime(.0001, T); gn.gain.linearRampToValueAtTime(g, T + a); gn.gain.exponentialRampToValueAtTime(.0001, T + d);
      s.connect(f); f.connect(gn); gn.connect(x.o); s.start(T, Math.random() * .5); s.stop(T + d + .05);
    }
    const clk = (x, t0, g, f) => { nz(x, t0, .025, g, 'bandpass', f || 2600, f || 2600, 1.4); tn(x, (f || 2600) * .6, (f || 2600) * .3, t0, .03, g * .35, 'square', 0, 1800); };
    const A = {};
    /* ---- interfaz ---- */
    A.tick = () => { const x = X(); if (!x) return; tn(x, 700, 360, 0, .07, .17, 'sine'); nz(x, 0, .03, .07, 'bandpass', 2400, 2400, 1); };
    A.sel = () => { const x = X(); if (!x) return; tn(x, 523, 523, 0, .2, .13, 'triangle'); tn(x, 1046, 1046, 0, .12, .03, 'sine'); tn(x, 784, 784, .07, .26, .13, 'triangle'); tn(x, 1568, 1568, .07, .14, .03, 'sine'); };
    A.page = () => { const x = X(); if (!x) return; nz(x, 0, .22, .1, 'bandpass', 1600, 4300, .7, .05); tn(x, 420, 300, .12, .08, .06, 'sine'); };
    A.mail = () => { const x = X(); if (!x) return; nz(x, 0, .3, .13, 'bandpass', 700, 3600, .8, .08); tn(x, 330, 200, .26, .12, .15, 'sine'); nz(x, .3, .05, .09, 'highpass', 4000, 4000, .5); clk(x, .36, .06, 2000); };
    /* ---- monolitos de la isla ---- */
    /* campana metálica inarmónica (para sonar a metal pesado) */
    const mtl = (x, t0, f, d, g) => [1, 2.76, 5.4, 8.93].forEach((r, i) => tn(x, f * r, f * r * .995, t0, d / (1 + i * .6), g / (1 + i * .9), 'sine'));
    A.vault = () => {
      /* bóveda: giro de la perilla (clics de trinquete), tres cerrojos pesados, palanca, y la puerta enorme abriéndose con rechinido y bum final */
      const x = X(); if (!x) return;
      for (let i = 0; i < 9; i++) { const t = i * .075; clk(x, t, .09, 4200 + (i % 3) * 500); tn(x, 2600 + i * 90, 2400 + i * 90, t, .045, .03, 'triangle'); }
      [.85, 1.05, 1.25].forEach((t, i) => { tn(x, 150 - i * 12, 62, t, .22, .55, 'square', 0, 500); mtl(x, t, 230 - i * 8, .5, .08); nz(x, t, .12, .3, 'bandpass', 900, 500, 1.2); clk(x, t + .1, .1, 1500); });
      nz(x, 1.5, .5, .15, 'bandpass', 300, 900, 1.5, .1); tn(x, 85, 130, 1.5, .5, .08, 'sawtooth', 9, 380);
      tn(x, 120, 250, 2.0, .95, .09, 'sawtooth', 8, 600); tn(x, 300, 380, 2.0, .9, .035, 'sawtooth', 12, 900); nz(x, 2.0, 1.0, .12, 'lowpass', 240, 120, .8, .2);
      tn(x, 70, 32, 3.0, .6, .6, 'sine'); nz(x, 3.0, .45, .3, 'lowpass', 260, 90, .7); mtl(x, 3.02, 95, 1.0, .06);
    };
    /* acortador de enlaces: 1) palanca  2) prensa que comprime el enlace  3) impresión del código QR */
    A.lever = () => { const x = X(); if (!x) return; tn(x, 3200, 3000, 0, .05, .05, 'triangle'); for (let i = 0; i < 5; i++) clk(x, .04 + i * .05, .1, 1500 + i * 150); tn(x, 140, 55, .3, .22, .5, 'square', 0, 600); nz(x, .3, .16, .3, 'bandpass', 800, 400, 1.3); mtl(x, .3, 210, .45, .06); };
    A.compress = () => { const x = X(); if (!x) return; tn(x, 90, 60, 0, .5, .1, 'sawtooth', 6, 300); nz(x, 0, .5, .1, 'bandpass', 1000, 220, 1.2, .1); tn(x, 600, 260, .15, .35, .04, 'sawtooth', 14, 1100); tn(x, 75, 36, .5, .3, .55, 'sine'); nz(x, .5, .14, .35, 'lowpass', 420, 160, .7); clk(x, .52, .12, 1400); nz(x, .85, .45, .13, 'highpass', 3800, 3800, .5, .04); tn(x, 400, 900, .9, .1, .06, 'sine'); };
    A.qr = () => { const x = X(); if (!x) return; for (let i = 0; i < 26; i++) { const t = i * .02 + (i % 3) * .004; nz(x, t, .02, .09 + (i % 4) * .015, 'bandpass', 2400 + (i % 5) * 700, 2400 + (i % 5) * 700, 2.5); } tn(x, 380, 1900, 0, .55, .05, 'sawtooth', 0, 2200); nz(x, .55, .06, .2, 'bandpass', 1800, 900, 2); tn(x, 110, 55, .58, .14, .35, 'sine'); tn(x, 660, 660, .66, .22, .12, 'triangle'); tn(x, 990, 990, .76, .3, .12, 'triangle'); };
    /* ---- grúa de la obra (EDPs) ---- */
    A.cMotor = (d) => { if (!gate('cm', 120)) return; const x = X(); if (!x) return; tn(x, 62, 88, 0, d, .09, 'sawtooth', 5, 300); tn(x, 124, 170, 0, d, .03, 'square', 0, 500); nz(x, 0, d, .05, 'lowpass', 400, 700, .5, .08); };
    A.cWinch = (d, up) => { if (!gate('cw', 120)) return; const x = X(); if (!x) return; const n = Math.max(3, Math.round(d / .07)); for (let i = 0; i < n; i++) clk(x, i * (d / n), .07, 1600 + (up ? i * 12 : -i * 12)); tn(x, up ? 70 : 100, up ? 100 : 66, 0, d, .06, 'sawtooth', 0, 260); };
    A.cGrab = () => { const x = X(); if (!x) return; tn(x, 170, 70, 0, .2, .4, 'square', 0, 700); tn(x, 1900, 1850, 0, .25, .06, 'sine'); tn(x, 2700, 2650, .01, .18, .03, 'sine'); nz(x, 0, .08, .22, 'bandpass', 1400, 900, 1.2); clk(x, .12, .12, 1500); };
    A.cRelease = () => { const x = X(); if (!x) return; nz(x, 0, .32, .12, 'highpass', 4200, 4200, .5, .02); clk(x, .05, .1, 1800); tn(x, 85, 36, .12, .35, .55, 'sine'); nz(x, .12, .22, .22, 'lowpass', 300, 120, .7); tn(x, 640, 600, .14, .12, .05, 'triangle'); };
    A.thud = () => { if (!gate('thud', 80)) return; const x = X(); if (!x) return; tn(x, 110, 45, 0, .3, .5, 'sine'); nz(x, 0, .18, .25, 'lowpass', 400, 140, .7); clk(x, .02, .08, 1200); };
    /* ---- tijeras ---- */
    A.snip = () => { const x = X(); if (!x) return; nz(x, 0, .07, .3, 'bandpass', 5200, 7800, 3.5); tn(x, 3900, 3100, 0, .14, .06, 'triangle'); nz(x, .06, .09, .26, 'bandpass', 7000, 4200, 3.5); tn(x, 2700, 2300, .06, .18, .05, 'triangle'); };
    /* ---- tomates y porotas ---- */
    A.throw = () => { const x = X(); if (!x) return; nz(x, 0, .26, .13, 'bandpass', 500, 2700, 1.1, .08); tn(x, 220, 340, 0, .1, .06, 'sine'); };
    A.splat = () => { const x = X(); if (!x) return; nz(x, 0, .24, .38, 'lowpass', 900, 220, .8); tn(x, 250, 55, 0, .2, .42, 'sine'); nz(x, .02, .28, .2, 'bandpass', 1500, 320, 1.3); tn(x, 520, 150, .06, .1, .18, 'sine', 30); };
    A.shot = () => { const x = X(); if (!x) return; tn(x, 1100, 170, 0, .16, .2, 'triangle', 48); tn(x, 260, 130, 0, .1, .22, 'sine'); nz(x, 0, .05, .08, 'highpass', 3500, 3500, .5); nz(x, .02, .14, .07, 'bandpass', 800, 2400, 1.5); };
    A.hit = () => { const x = X(); if (!x) return; tn(x, 440, 190, 0, .1, .24, 'square', 0, 1500); nz(x, 0, .05, .2, 'bandpass', 2000, 900, 1.5); tn(x, 300, 520, .07, .16, .08, 'triangle', 20); };
    A.miss = () => { const x = X(); if (!x) return; nz(x, 0, .1, .07, 'bandpass', 1200, 400, 1.2); };
    /* ---- objetos y porotera ---- */
    A.pick = () => { const x = X(); if (!x) return; tn(x, 320, 900, 0, .13, .2, 'sine'); tn(x, 900, 1250, .09, .16, .12, 'triangle'); nz(x, 0, .03, .08, 'bandpass', 3000, 3000, 1); };
    A.craft = () => {
      const x = X(); if (!x) return; for (let i = 0; i < 9; i++) clk(x, i * .055 + Math.random() * .02, .08, 1800 + Math.random() * 1800);
      [392, 494, 587, 784, 988].forEach((f, i) => { tn(x, f, f, .55 + i * .11, .5, .16, 'sine'); tn(x, f * 3.01, f * 3.01, .55 + i * .11, .18, .035, 'sine'); });
      tn(x, 1000, 150, 1.2, .2, .18, 'triangle', 44); nz(x, 1.2, .05, .08, 'highpass', 3500, 3500, .5);
    };
    A.equip = () => { const x = X(); if (!x) return; tn(x, 150, 360, 0, .12, .22, 'triangle', 0, 1400); tn(x, 360, 190, .1, .22, .18, 'triangle', 26); clk(x, .02, .1, 1800); };
    A.unequip = () => { const x = X(); if (!x) return; tn(x, 340, 120, 0, .2, .2, 'triangle', 14, 1300); clk(x, .16, .09, 1500); };
    A.boing = () => { if (!gate('boing', 90)) return; const x = X(); if (!x) return; tn(x, 150, 560, 0, .1, .32, 'sine'); tn(x, 560, 180, .09, .34, .3, 'sine', 26); tn(x, 1120, 360, .09, .2, .06, 'sine', 30); nz(x, 0, .05, .08, 'lowpass', 600, 300, .7); };
    A.puff = () => { if (!gate('puff', 100)) return; const x = X(); if (!x) return; nz(x, 0, .22, .13, 'bandpass', 1100, 260, 1, .02); tn(x, 800, 180, 0, .2, .07, 'sine', 18); };
    A.zap = () => { if (!gate('zap', 90)) return; const x = X(); if (!x) return; tn(x, 1900, 380, 0, .09, .07, 'sawtooth', 0, 2200); nz(x, 0, .05, .06, 'highpass', 4500, 4500, .5); };
    A.ouch = () => { if (!gate('ouch', 120)) return; const x = X(); if (!x) return; tn(x, 520, 240, 0, .16, .12, 'sawtooth', 16, 1500); };
    /* para que ningún fallo de audio rompa el juego */
    const S = {}; Object.keys(A).forEach(k => { S[k] = function () { try { return A[k].apply(null, arguments); } catch (e) { if (window.__s6dbg) console.error('S6 ' + k + ' ' + e.message); } }; });
    /* sonido de «apretaste E» según lo que haya cerca */
    S.press = id => {
      const m = { boveda: 'vault', sobre: 'mail' }; id = String(id || '');
      if (m[id]) { S[m[id]](); return; }
      if (id === 'edps') { S.cMotor(.8); return; }
      if (/^(__hist|__perfil|__comp|__contact|__info)/.test(id)) { S.page(); return; }
      S.tick();
    };
    return S;
  })();

  /* E sobre algo (monolitos de la isla, mundos, valle, correo...) */
  { const _int = interact; interact = function (id) { try { S6.press(id); } catch (e) { } return _int.apply(this, arguments); }; }
  /* al abrir cualquier ventana de lectura: crujido suave de papel (si no vino de un E reciente ya sonó el tick) */
  { const _om = openModal; openModal = function () { try { S6.page(); } catch (e) { } return _om.apply(this, arguments); }; }
  /* grúa de la obra: motor del carro, cabrestante, agarre, traslado y suelta */
  { const _cu = craneUpdate; craneUpdate = function (dt, t) {
      const was = site.busy, k0 = site.t, i0 = site.done; const r = _cu.apply(this, arguments);
      if (was) {
        const k1 = site.busy ? site.t : 1, W4 = 4.2, X = (a, b) => k0 < a && k1 >= a;
        if (X(.2, .2)) S6.cWinch(.2 * W4, false);
        if (X(.4, .4)) { S6.cGrab(); setTimeout(() => S6.cWinch(.15 * W4, true), 200); }
        if (X(.55, .55)) S6.cMotor(.25 * W4);
        if (X(.8, .8)) S6.cWinch(.15 * W4, false);
        if (X(.95, .95)) S6.cRelease();
      }
      return r; }; }
  { const _sc = startCrane; startCrane = function () { const w = site.busy; const r = _sc.apply(this, arguments); if (!w && site.busy) S6.cMotor(.8); return r; }; }
  /* acortador: palanca, prensa y QR en los momentos de la animación (3,6 s en total) */
  { const _ss = startShort; startShort = function () { const was = shortener.run; const r = _ss.apply(this, arguments); if (!was) { S6.lever(); setTimeout(S6.compress, 1500); setTimeout(S6.qr, 3150); } return r; }; }
