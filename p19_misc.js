  /* =====================================================================
     RONDA L: sonidos de la Chispa (sintetizados), rrum con Ctrl, demora de 0,8 s al abrir mensajes, circuito del cielo -> personaje Motoquero
     ===================================================================== */
  /* ---------- Chispa: sonidos hechos con el sintetizador del navegador ---------- */
  function chTone(c, o, t, f, t0, d, g, type) {
    const os = c.createOscillator(), gn = c.createGain(); os.type = type || 'sine'; os.frequency.value = f; gn.gain.setValueAtTime(.0001, t + t0); gn.gain.exponentialRampToValueAtTime(g, t + t0 + .012); gn.gain.exponentialRampToValueAtTime(.0001, t + t0 + d);
    os.connect(gn); gn.connect(o); os.start(t + t0); os.stop(t + t0 + d + .05); return os;
  }
  function chNoise(c, o, t, t0, d, g, hp) {
    const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), gn = c.createGain(); s.buffer = b; f.type = hp > 0 ? 'highpass' : 'lowpass'; f.frequency.value = Math.abs(hp); gn.gain.value = g; s.connect(f); f.connect(gn); gn.connect(o); s.start(t + t0);
  }
  /* P6: la Chispa ya no suena a avisos del PC: ahora son "trinos" con glissando, vibrato y chisporroteo (nada de pitidos limpios) */
  function chGl(c, o, t, f0, f1, t0, d, g, type, vib, q) {
    const os = c.createOscillator(), gn = c.createGain(), fl = c.createBiquadFilter(); os.type = type || 'triangle';
    os.frequency.setValueAtTime(f0, t + t0); os.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + t0 + d);
    if (vib) { const lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = vib; lg.gain.value = f0 * .045; lf.connect(lg); lg.connect(os.frequency); lf.start(t + t0); lf.stop(t + t0 + d + .05); }
    fl.type = 'bandpass'; fl.frequency.value = Math.sqrt(f0 * f1) * 1.6; fl.Q.value = q || 1.2;
    gn.gain.setValueAtTime(.0001, t + t0); gn.gain.linearRampToValueAtTime(g, t + t0 + Math.min(.03, d * .3)); gn.gain.exponentialRampToValueAtTime(.0001, t + t0 + d);
    os.connect(fl); fl.connect(gn); gn.connect(o); os.start(t + t0); os.stop(t + t0 + d + .05);
  }
  function chCrk(c, o, t, t0, n, g, f) { for (let i = 0; i < n; i++) chNoiseBP(c, o, t, t0 + i * (.025 + Math.random() * .04), .03 + Math.random() * .03, g * (.5 + Math.random() * .6), (f || 3500) * (.7 + Math.random() * .9)); }
  function chNoiseBP(c, o, t, t0, d, g, f) {
    const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = c.createBufferSource(), f2 = c.createBiquadFilter(), gn = c.createGain(); s.buffer = b; f2.type = 'bandpass'; f2.frequency.value = f; f2.Q.value = 2.5; gn.gain.value = g; s.connect(f2); f2.connect(gn); gn.connect(o); s.start(t + t0);
  }
  function chSnd(kind) {
    if (!SND.on || SNDM.on || AUDV.fm || paused) return; const c = ac(), o = sndOut(); if (!c || !o) return; const t = c.currentTime + .01;
    switch (kind) {
      case 'find': /* la encontraste: trino alegre que sube + lluvia de chispitas */
        chGl(c, o, t, 520, 1500, 0, .38, .11, 'triangle', 18); chGl(c, o, t, 900, 2200, .3, .45, .09, 'triangle', 22); chGl(c, o, t, 1400, 600, .75, .6, .08, 'sine', 9); chCrk(c, o, t, .05, 14, .05, 5200); chGl(c, o, t, 700, 2400, 1.1, .5, .07, 'sawtooth', 26, 2.5); break;
      case 'j': chGl(c, o, t, 400, 1300, 0, .22, .09, 'triangle', 20); chCrk(c, o, t, 0, 6, .04, 4200); break; /* jetpack: "fiuuu" ascendente */
      case 'b': chGl(c, o, t, 300, 900, 0, .25, .08, 'sawtooth', 34, 3); chGl(c, o, t, 900, 380, .2, .22, .07, 'triangle', 28); chCrk(c, o, t, .1, 5, .04, 3000); break; /* manubrio */
      case 'p': chGl(c, o, t, 500, 1100, 0, .16, .09, 'triangle', 12); chGl(c, o, t, 800, 1700, .1, .2, .07, 'triangle', 16); chCrk(c, o, t, .05, 4, .035, 4800); break; /* plataforma */
      case 'g': chGl(c, o, t, 900, 520, 0, .4, .07, 'sine', 7); chCrk(c, o, t, .1, 3, .025, 3000); break; /* suelo: suspiro suave */
      case 'tw': { const r = Math.random(); if (r < .34) { chGl(c, o, t, 620, 940, 0, .16, .05, 'triangle', 16); chGl(c, o, t, 1000, 700, .17, .2, .045, 'triangle', 14); } else if (r < .67) { chCrk(c, o, t, 0, 7, .035, 4300); chGl(c, o, t, 1500, 800, .08, .24, .03, 'sine', 11); } else { chGl(c, o, t, 450, 1250, 0, .28, .045, 'triangle', 24, 2); } break; } /* ambiente: cada vez un "fsss-piu" distinto */
      case 'boom': chTone(c, o, t, 110, 0, .35, .22); chTone(c, o, t, 55, 0, .5, .2); chNoise(c, o, t, 0, .5, .12, -900); chNoise(c, o, t, .12, .9, .05, 4500); break; /* fuegos artificiales */
      case 'boom2': chTone(c, o, t, 140, 0, .25, .16); chNoise(c, o, t, 0, .4, .08, -1200); chNoise(c, o, t, .1, .7, .04, 5500); for (let i = 0; i < 5; i++) chCrk(c, o, t, .15 + i * .09, 3, .04, 4000); break;
      default: chSnd('tw');
    }
  }
  const CHA = { t: 2.5 };
  function chAmb(dt) { CHA.t -= dt; if (CHA.t <= 0) { CHA.t = 3.2 + Math.random() * 2.4; chSnd('tw'); } }

  /* ---------- Ctrl en moto: "rrum" con sonido y brazo derecho ---------- */
  const RV = { t: 0, cool: 0 };
  addEventListener('keydown', e => {
    if ((e.code !== 'ControlLeft' && e.code !== 'ControlRight') || e.repeat || !player.riding || modalOpen || paused || player.warp || player.ctl || JET.on) return;
    if (performance.now() < RV.cool) return; RV.cool = performance.now() + 900; RV.t = 1.0; sndRrum();
  }, true);
  function rrumPose(dt, t) {
    if (RV.t <= 0) return; if (!player.riding || paused) { RV.t = 0; return; }
    RV.t -= dt; const u = Math.max(0, RV.t), env = u > .75 ? (1 - u) / .25 : u / .75, B = bike;
    B.rw.rotation.x += (10 + env * 40) * dt; B.g.position.y += (Math.sin(t * 61) * .012 + Math.sin(t * 43) * .008) * (.3 + env); B.L.rotation.z += Math.sin(t * 37) * .012 * env;
    body.rotation.x += .07 * env; armL.rotation.x -= .32 * env + Math.sin(t * 30) * .05 * env; armL.rotation.z -= .08 * env; armR.rotation.x -= .08 * env; /* armL es el brazo derecho del personaje (x negativo) */
    if (env > .25 && Math.random() < dt * 24 * env) { const yw = B.yaw, bx = B.x - Math.sin(yw) * 1.45, bz = B.z - Math.cos(yw) * 1.45; try { puff(bx + (Math.random() - .5) * .2, B.y + .5, bz + (Math.random() - .5) * .2, -Math.sin(yw) * 1.5 + (Math.random() - .5) * .8, -Math.cos(yw) * 1.5 + (Math.random() - .5) * .8); } catch (e) {} }
  }

  /* ---------- mensajes: 0,8 s sin poder pulsar nada (se oscurece el juego primero) ---------- */
  let MLK = 0;
  function modalLock() { MLK = performance.now() + 800; modal.classList.add('mlock'); setTimeout(() => { if (performance.now() >= MLK - 20) modal.classList.remove('mlock'); }, 820); }
  { const st = document.createElement('style'); st.textContent = '#modal.mlock .mrow,#modal.mlock .btn,#modal.mlock #mClose{opacity:.45;transition:none}#modal .mrow,#modal .btn,#modal #mClose{transition:opacity .25s}'; document.head.appendChild(st); }
  ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'keydown', 'keyup'].forEach(ev => modal.addEventListener(ev, e => { if (modalOpen && performance.now() < MLK) { e.stopPropagation(); e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); } }, true));

  /* ---------- circuito del cielo (pista flotante de la isla): al llegar al final se gana el personaje Motoquero ---------- */
  const SKYC = { mx: 0 };
  setInterval(() => {
    try {
      if (PROG.unl.moto || W !== W1 || !player.on || player.on !== roadPlat || modalOpen) return;
      let bi = 0, bd = 1e12; for (let i = 0; i < road.length; i++) { const d = (road[i][0] - player.x) ** 2 + (road[i][1] - player.z) ** 2; if (d < bd) { bd = d; bi = i; } }
      const f = bi / (road.length - 1); if (f > SKYC.mx && f - SKYC.mx < .14) SKYC.mx = f;
      if (SKYC.mx > .8 && f > .92) unlockSuit('moto', 'Completaste la pista del cielo.');
    } catch (e) { if (!SKYC.err) { SKYC.err = 1; console.warn('SKYC', e && e.message); } }
  }, 150);
