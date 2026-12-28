  /* ================= RONDA I: HUD grande, escenario, comentario final ================= */
  { const st = document.createElement('style'); st.textContent = [
    /* --- panel grande de la Bóveda --- */
    '#vHud{position:fixed;z-index:13;top:calc(max(12px,env(safe-area-inset-top,0px)) + 58px);left:50%;transform:translateX(-50%);min-width:min(70vw,260px);box-sizing:border-box;background:rgba(20,33,61,.92);color:#fff;border:3px solid #ffd23f;border-radius:16px;box-shadow:0 4px 0 #000a;padding:3px 12px 5px;text-align:center;pointer-events:none;font-family:var(--display)}',
    '#vHud[hidden]{display:none}',
    '#vHud .vp{display:inline-block;font:700 clamp(12px,2.2vw,15px)/1 var(--display);letter-spacing:.05em;padding:3px 10px;border-radius:999px;background:#ffd23f;color:#14213d;margin:0 0 2px}',
    '#vHud.go .vp{background:#2fd08a;animation:vpl .5s ease-in-out infinite alternate}',
    '@keyframes vpl{to{transform:scale(1.07)}}',
    '#vHud .vl{display:block;font:600 clamp(11px,1.8vw,13px) var(--body);color:#b9c6e6;margin:1px 0 0}',
    '#vHud .vn{display:flex;align-items:baseline;justify-content:center;gap:10px;line-height:1;margin:2px 0 0}',
    '#vHud .vn b{font:700 clamp(26px,5vw,36px)/1 var(--display);color:#fff;text-shadow:0 2px 0 #000a}',
    '#vHud .vn i{font:700 clamp(15px,2.8vw,20px)/1 var(--display);color:#ffd23f;font-style:normal}',
    '#vHud .vq{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:4px 0 1px}',
    '#vHud .vq s{width:9px;height:9px;border-radius:50%;background:#34456f;border:2px solid #0b1424;text-decoration:none}',
    '#vHud .vq s.d{background:#2fd08a}',
    '#vHud .vh{font:700 clamp(24px,4.6vw,34px)/1 var(--display);color:#ff3b57;letter-spacing:.1em;margin-top:6px;text-shadow:0 3px 0 #000a}',
    'body.vOn #mgHud{display:none!important}',
    '@media (max-width:760px){#vHud{top:calc(max(12px,env(safe-area-inset-top,0px)) + 104px);padding:3px 10px 5px}}',
    'body.panel-open #vHud{display:none}',
    /* --- Contrarreloj: tiempo y controles bien grandes --- */
    '#raceHud{padding:8px 30px 10px!important;font:700 clamp(40px,7vw,70px)/1 var(--display)!important;background:#ffd23f!important;border:4px solid var(--ink)!important;border-radius:24px!important;box-shadow:0 7px 0 var(--ink)!important;min-width:min(92vw,360px)}',
    '#raceHud small{font:700 clamp(13px,2.2vw,18px) var(--body)!important;color:#14213d!important;margin-top:2px}',
    '#raceHud #rgate{display:block;font:700 clamp(20px,3.8vw,30px)/1.1 var(--display);color:#fff;background:#14213d;border-radius:12px;padding:5px 12px;margin:8px 0 2px;letter-spacing:.04em}',
    '#raceHud #rgate:empty{display:none}',
    '@media (max-width:760px){#raceHud{top:calc(max(12px,env(safe-area-inset-top,0px)) + 112px)!important}}',
    /* --- cuadro de teclas de la grúa por encima de los botones táctiles --- */
    '#craneKeys[data-m=op]{bottom:calc(150px + env(safe-area-inset-bottom,0px))}','body.inCtl #btnPause,body.inCtl #btnMute,body.inCtl #btnReset{display:none!important}',
    /* --- escenario --- */
    '#showBtn{position:fixed;z-index:14;left:50%;transform:translateX(-50%);bottom:calc(22px + env(safe-area-inset-bottom,0px));min-height:50px;padding:0 22px;border:3px solid var(--ink);border-radius:14px;background:#ffd23f;color:var(--ink);font:700 16px var(--display);box-shadow:0 4px 0 var(--ink);cursor:pointer}',
    '#showBtn[hidden]{display:none}',
    'body.inCtl #showBtn{display:none}','body.inShow #prompt,body.inShow #jump,body.inShow #joy{display:none!important}'
  ].join('\n'); document.head.appendChild(st); }

  /* ---- Bóveda: HUD grande + cuenta atrás gigante ---- */
  const vH = document.createElement('div'); vH.id = 'vHud'; vH.hidden = true; document.body.appendChild(vH);
  const raceGate = document.createElement('b'); raceGate.id = 'rgate'; $('#raceHud').appendChild(raceGate);
  let vKey = '';
  function vaultHud() {
    const on = W === WB && VLT.st !== 'idle' && !modalOpen;
    document.body.classList.toggle('vOn', on);
    const cdEl = $('#cdown');
    if (!on) { vH.hidden = true; vKey = ''; if (W === WB && cdEl && VLT.cdv) { cdEl.hidden = true; VLT.cdv = 0; } return; }
    const L = VLT.seq ? VLT.seq.length : 0, hearts = '♥'.repeat(Math.max(0, VLT.lives)) + '<span style="opacity:.25">' + '♥'.repeat(Math.max(0, 3 - VLT.lives)) + '</span>';
    let key, html;
    if (VLT.st === 'count') {
      const n = Math.max(1, Math.ceil(VLT.cd)); if (cdEl) { cdEl.hidden = true; }
      key = 'c' + VLT.lvl + '|' + VLT.lives + '|' + n;
      html = '<span class="vp">PREPÁRATE</span><div class="vn"><b>' + n + '</b></div><span class="vl">Combinación ' + (VLT.lvl + 1) + ' · una sola oportunidad</span>';
      vH.className = '';
    } else {
      if (cdEl && VLT.cdv) { cdEl.hidden = true; VLT.cdv = 0; }
      if (VLT.st === 'show') {
        const sh = Math.max(0, Math.min(L, VLT.showI + 1)); key = 's' + VLT.lvl + '|' + sh + '|' + VLT.lives;
        html = '<span class="vp">👀 MIRA Y MEMORIZA</span><div class="vn"><b>' + sh + '</b><i>/ ' + L + '</i></div><span class="vl">Combinación ' + (VLT.lvl + 1) + '</span>'; vH.className = '';
      } else {
        const idx = VLT.idx || 0; key = 'i' + VLT.lvl + '|' + idx + '|' + L + '|' + VLT.lives;
        let pips = ''; if (L <= 24) { for (let i = 0; i < L; i++) pips += '<s class="' + (i < idx ? 'd' : '') + '"></s>'; pips = '<div class="vq">' + pips + '</div>'; }
        html = '<span class="vp">¡TU TURNO!</span><div class="vn"><b>' + idx + '</b><i>/ ' + L + '</i></div>' + pips + '<span class="vl">Combinación ' + (VLT.lvl + 1) + ' · pisa las placas en el mismo orden</span>'; vH.className = 'go';
      }
    }
    vH.hidden = false; if (key !== vKey) { vKey = key; vH.innerHTML = html; }
  }
  setInterval(() => { try { vaultHud(); } catch (e) {} }, 70);
  /* el recuento y el tiempo de la contrarreloj: control actual */
  setInterval(() => { try {
    if (W !== WT) return; const run = RACE.state === 'run', tot = WT.gates ? WT.gates.length - 1 : 0;
    const txt = run ? (RACE.gate >= tot ? '🏁 ¡A LA META!' : 'CONTROL ' + (RACE.gate + 1) + ' / ' + tot) : '';
    if (raceGate.textContent !== txt) raceGate.textContent = txt;
  } catch (e) {} }, 100);

  /* ---- Comentario final: aparece al completarlo todo ---- */
  const FIN = { shown: false, asked: false };
  try { FIN.shown = !!localStorage.getItem('isla-final'); } catch (e) {}
  function allDone() {
    try {
      if (!(BYTES_TOTAL > 0 && bytes >= BYTES_TOTAL)) return false;
      if (found < TOTAL) return false;
      if (foundPets() < 2 || !PROG.disc.chispa) return false;
      if (!CHARS.filter(c => !c.extra).every(c => PROG.unl[c.id])) return false;
      if (!PROJECTS.every(k => PROG.visited[k])) return false;
      return true;
    } catch (e) { return false; }
  }
  function finalModal(force) {
    if (modalOpen) return;
    openModal('<span class="tag">¡Lo lograste todo!</span><h2>Dime qué te pareció</h2><p>Juntaste todo, descubriste todos los secretos y completaste cada desafío. Gracias por recorrer la isla hasta el final. ¿Me dejas un comentario sobre el sitio?</p>'
      + '<form id="fnF" novalidate>'
      + '<label class="sr" for="fnM">Tu comentario</label><textarea id="fnM" class="inp" rows="4" maxlength="500" placeholder="Tu comentario sobre el sitio *" data-focus></textarea>'
      + '<p class="sub" style="margin:8px 0 4px"><b>¿Te gustaría ver una versión extendida de la experiencia?</b></p>'
      + '<div class="mrow" role="radiogroup" aria-label="Versión extendida" id="fnR" style="margin:4px 0 8px"><button type="button" class="btn" data-v="si" role="radio" aria-checked="false">Sí, me encantaría</button><button type="button" class="btn" data-v="tal" role="radio" aria-checked="false">Tal vez</button><button type="button" class="btn" data-v="no" role="radio" aria-checked="false">No por ahora</button></div>'
      + '<label class="sr" for="fnN">Tu nombre (opcional)</label><input id="fnN" class="inp" maxlength="40" placeholder="Tu nombre (opcional)" autocomplete="name">'
      + '<label class="sr" for="fnE">Tu correo (opcional)</label><input id="fnE" class="inp" type="email" maxlength="80" placeholder="Tu correo (opcional, solo si quieres que te responda)" autocomplete="email" inputmode="email">'
      + '<input id="fnW" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'
      + '<p class="note" id="fnOut" role="status" style="margin:6px 0 0">Tu comentario llega directo a mi bandeja.</p>'
      + '<div class="mrow"><button class="btn pri" id="fnS" type="submit">Enviar comentario</button><button class="btn" id="fnX" type="button">Ahora no</button></div></form>', r => {
        let ext = ''; const out = $('#fnOut', r);
        r.querySelectorAll('#fnR [data-v]').forEach(b => b.addEventListener('click', () => { ext = b.dataset.v; r.querySelectorAll('#fnR [data-v]').forEach(q => { const on = q === b; q.setAttribute('aria-checked', String(on)); q.classList.toggle('pri', on); }); }));
        $('#fnX', r).addEventListener('click', closeModal);
        $('#fnF', r).addEventListener('submit', async e => {
          e.preventDefault(); const msg = $('#fnM', r).value.trim(), name = $('#fnN', r).value.trim(), email = $('#fnE', r).value.trim();
          const bad = (m, id) => { out.textContent = m; out.style.color = '#c0243b'; try { $(id, r).focus(); } catch (er) {} };
          if (msg.length < 3) return bad('Escribe tu comentario.', '#fnM');
          if (!ext) { out.textContent = 'Elige una opción sobre la versión extendida.'; out.style.color = '#c0243b'; return; }
          if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad('Ese correo no parece válido (o déjalo vacío).', '#fnE');
          out.style.color = ''; $('#fnS', r).disabled = true; out.textContent = 'Enviando…';
          const rec = { kind: 'feedback', ext, name: name.slice(0, 40), email: email.slice(0, 80), phone: '', msg: msg.slice(0, 500), web: $('#fnW', r).value, t: Date.now() };
          let ok = false, why = ''; try { await API.call('/mensaje.php', rec); ok = true; } catch (er) { why = apiDiag(er); }
          if (!ok) { const l = lsGet('isla-mail-local', []); l.push(rec); lsSet('isla-mail-local', l.slice(-20)); }
          try { localStorage.setItem('isla-final', '1'); } catch (er) {} FIN.shown = true;
          out.textContent = ok ? '¡Gracias! Tu comentario ya está conmigo.' : 'No pude enviarlo (' + why + '). Tu comentario quedó guardado en este navegador.';
          setTimeout(() => { if (modalOpen) closeModal(); }, 2200);
        });
      });
  }
  setInterval(() => { try { if (!FIN.shown && !FIN.asked && !modalOpen && allDone()) { FIN.asked = true; try { localStorage.setItem('isla-final', '1'); } catch (e) {} FIN.shown = true; setTimeout(() => whenFree(() => finalModal()), 2500); } } catch (e) {} }, 2000);

  /* ================= escenario del Mundo Música ================= */
  const SHOW = { on: false, t: 0, ph: '', sx: 0, sy: 0, sz: 0, zoom: 1, pitch: 1, yaw: 0, beat: 0, nb: 0, fw: 0 };
  const stg = WM.stage || { top: 1.4, mx: 0, mz: -1.3 };
  const micG = new T.Group(); micG.visible = false; body.add(micG); micG.position.set(.15, 1.03, .5); micG.rotation.set(-.5, 0, .3); cyl(.04, .032, .3, '#2b2f3a', micG, 0, .15, 0, 8); cyl(.05, .04, .05, '#c9ced8', micG, 0, .31, 0, 8); sph(.085, '#c9ced8', micG, 0, .38, 0, 12, 9); sph(.088, '#3a4152', micG, 0, .38, 0, 6, 5).scale.set(1, .35, 1);
  const mouthM = sph(.07, '#5a1020', body, 0, 1.265, .338, 10, 8); mouthM.visible = false;
  const showBtn = document.createElement('button'); showBtn.id = 'showBtn'; showBtn.type = 'button'; showBtn.hidden = true; showBtn.textContent = '⏹ Bajar del escenario (E)'; document.body.appendChild(showBtn);
  function showStart() {
    if (SHOW.on || W !== WM || player.warp || modalOpen || player.ctl) return;
    if (player.riding) dismount(); if (JET.on) setJet(false, true);
    SHOW.on = true; SHOW.t = 0; SHOW.ph = 'jump'; SHOW.sx = player.x; SHOW.sy = player.y; SHOW.sz = player.z; SHOW.zoom = cam.zoom; SHOW.pitch = cam.pitch; SHOW.yaw = cam.yaw; SHOW.beat = 0; SHOW.fw = 0;
    player.ctl = true; player.vx = player.vz = player.vy = 0; player.air = false; player.on = null; walk = null; showBtn.hidden = false; document.body.classList.add('inShow');
    toast(coarse ? 'Escenario: toca el botón para bajar' : 'Escenario: pulsa E para bajar');
  }
  function showStop() {
    if (!SHOW.on) return; SHOW.on = false; showBtn.hidden = true; document.body.classList.remove('inShow'); player.ctl = false; micG.visible = false; mouthM.visible = false; body.rotation.z = 0; hero.rotation.z = 0; cam.zoom = SHOW.zoom; cam.pitch = SHOW.pitch;
    player.y = stg.top; player.air = false; pets.forEach(p => { p._sh = 0; }); burst(V(player.x, player.y + 1, player.z), 14, 4); toast('¡Gracias, gracias! 🎤');
  }
  function showToggle() { if (SHOW.on) showStop(); else showStart(); }
  showBtn.addEventListener('click', () => { showStop(); cv.focus({ preventScroll: true }); });
  addEventListener('keydown', e => { if (!SHOW.on || MGON || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Escape' || e.code === 'Space') { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) showStop(); } }, true);
  { const ol = WM.onLeave; WM.onLeave = f => { if (SHOW.on) { SHOW.on = false; showBtn.hidden = true; document.body.classList.remove('inShow'); player.ctl = false; micG.visible = false; mouthM.visible = false; cam.zoom = SHOW.zoom; cam.pitch = SHOW.pitch; } if (ol) ol(f); }; }
  const easeO = u => 1 - (1 - u) * (1 - u);
  /* se llama después de la animación normal: sobrescribe pose del héroe, mascotas y chispa */
  function showPose(dt, t) {
    if (!SHOW.on) { if (micG.visible) { micG.visible = false; mouthM.visible = false; } return; }
    if (W !== WM || paused) return;
    SHOW.t += dt; const T0 = SHOW.t;
    const mx = stg.mx, mz = stg.mz;
    if (SHOW.ph === 'jump') {
      const u = Math.min(1, T0 / 1.1); player.x = SHOW.sx + (mx - SHOW.sx) * easeO(u); player.z = SHOW.sz + (mz - SHOW.sz) * easeO(u);
      player.y = SHOW.sy + (stg.top - SHOW.sy) * easeO(u) + Math.sin(u * Math.PI) * 1.6; player.yaw = Math.atan2(mx - SHOW.sx, mz - SHOW.sz); hero.rotation.y = player.yaw;
      if (u >= 1) { SHOW.ph = 'sing'; SHOW.t0 = T0; player.y = stg.top; try { if (MP.st !== 'play') mpPlay(MP.i); } catch (e) {} burst(V(mx, stg.top + .5, mz), 24, 6); }
      return;
    }
    player.x = mx; player.z = mz; player.y = stg.top; player.vx = player.vz = player.vy = 0; player.air = false; player.on = null; player.yaw = 0; hero.rotation.y = 0; hero.position.set(player.x, player.y, player.z);
    const ph = T0 * Math.PI * 4, bt = Math.floor(T0 * 2);
    /* pose de cantante */
    micG.visible = true; armR.rotation.x = -1.62 + Math.sin(ph * .25) * .05; armR.rotation.z = -.62; armR.rotation.y = 0;
    const wave = (Math.floor(T0 / 4) % 2) === 1; armL.rotation.x = wave ? -2.85 + Math.sin(ph) * .3 : -.35 + Math.sin(ph * .5) * .25; armL.rotation.z = wave ? -.35 : -.2;
    body.position.y = Math.abs(Math.sin(ph * .5)) * .06; body.rotation.z = Math.sin(ph * .25) * .07; legL.rotation.x = Math.sin(ph * .5) * .2; legR.rotation.x = -Math.sin(ph * .5) * .2;
    mouthM.visible = true; mouthM.scale.set(1, .35 + Math.abs(Math.sin(T0 * 11.3 + Math.sin(T0 * 3) * 2)) * 1.25, .6);
    { const dy = ((0 - cam.yaw) % TAU + TAU + Math.PI) % TAU - Math.PI; cam.yaw += dy * Math.min(1, dt * 1.6); } cam.pitch += (.62 - cam.pitch) * Math.min(1, dt * 1.6); cam.zoom += (.85 - cam.zoom) * Math.min(1, dt * 1.6);
    /* notas y luces al ritmo */
    if (bt !== SHOW.nb) { SHOW.nb = bt; const cs = ['#ff62b5', '#6fd3ff', '#ffd23f', '#9dff7a']; spawnNote(mx + (Math.random() - .5) * 2.4, stg.top + 2.2, mz + .6, cs[bt % 4]); if (bt % 4 === 0) burst(V(mx + (bt % 8 ? 3.5 : -3.5), stg.top + 1, mz + 1), 5, 3); }
    /* mascotas: una a cada lado, bailando */
    let side = 0;
    pets.forEach((p, i) => {
      if (!p.found) return; const k = p.mk, isCat = p.id === 'gato', sd = isCat ? 1 : -1; side++;
      const hx = mx + sd * 3.3, hz = mz + .2, a = T0 * Math.PI * 4 + (isCat ? 1.3 : 0), cyc = (T0 + (isCat ? 1.6 : 0)) % 8, spinning = cyc > 6.2;
      p._sh = 1; p.x = hx; p.z = hz; p.y = stg.top; p.vx = p.vz = 0; p.fly = false; p.up = 0;
      const hop = Math.abs(Math.sin(a * .5)) * .5; k.g.position.set(hx + Math.sin(a * .25) * .35 * sd, stg.top + hop + .0, hz);
      k.g.rotation.set(0, (spinning ? (cyc - 6.2) / 1.8 * Math.PI * 4 : 0) + sd * -.2, Math.sin(a * .5) * .22 * sd);
      k.legs.forEach((l, n) => { l.rotation.x = Math.sin(a + n * 1.7) * .7; }); if (k.tail) k.tail.rotation.y = Math.sin(a * 2) * .7; if (k.head) k.head.rotation.z = Math.sin(a * .5 + 1) * .28;
      if (k.wings && k.wings.L) { const fl = Math.sin(a * 3) * .65 + .35; k.wings.L.rotation.z = -fl; k.wings.R.rotation.z = fl; }
    });
    /* Chispa: figura en ocho sobre el escenario y fuegos artificiales cada pocos segundos */
    if (PROG.disc.chispa && SPK) {
      const c = T0 * .9, cx = mx + Math.sin(c) * 6.5, cz = mz + .5 + Math.sin(c * 2) * 2.4, cy = stg.top + 5.4 + Math.sin(c * 1.6) * 1.2; SPK.visible = true; SPK.position.set(cx, cy, cz); SPK.scale.setScalar(1.15 + Math.abs(Math.sin(ph * .5)) * .35);
      const fi = Math.floor(T0 / 3.4); if (fi !== SHOW.fw && T0 > 1.2) { SHOW.fw = fi; const o = V(mx + (fi % 2 ? -5 : 5), stg.top + 8.5, mz - 1.5); burst(o, 40, 9); try { chSnd('boom'); } catch (e) {} setTimeout(() => { burst(o, 26, 6); try { chSnd('boom2'); } catch (e) {} }, 160); }
      if (bt % 2 === 0 && Math.random() < .6) burst(V(cx, cy, cz), 2, 2);
    }
  }
