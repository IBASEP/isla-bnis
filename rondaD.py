# Ronda D: post-proceso sobre isla-bnis.html (HTML/CSS + parches finos de JS)
_s = open('isla-bnis.html').read()
_qr = open('qr_data.js').read()

def R(a, b, n=1):
    global _s
    assert _s.count(a) == n, ('rondaD', a[:80], _s.count(a))
    _s = _s.replace(a, b)

# ---------- CSS ----------
CSS = r"""
/* ronda D */
#help{white-space:normal;width:min(520px,calc(100vw - 24px));box-sizing:border-box;line-height:1.3;font-size:14px}
#help #helpTxt{display:block}
#toast{white-space:normal;max-width:min(560px,calc(100vw - 24px));text-align:center;border-radius:22px;line-height:1.3}
#btnMenu,#btnMail{display:none}
#btnJet,#btnDown{position:fixed;z-index:9;width:58px;height:58px;border-radius:50%;background:var(--paper);border:3px solid var(--ink);box-shadow:0 4px 0 var(--ink);font:700 22px/1 system-ui,sans-serif;color:var(--ink);display:none;place-content:center;touch-action:none;cursor:pointer;padding:0}
#btnJet[hidden],#btnDown[hidden]{display:none!important}
#btnJet.on{background:#7fe9ff}
@media (pointer:coarse){#btnJet{display:grid;right:calc(max(18px,env(safe-area-inset-right,0px)) + 98px);bottom:calc(52px + env(safe-area-inset-bottom,0px))}#btnDown{display:grid;right:calc(max(18px,env(safe-area-inset-right,0px)) + 13px);bottom:calc(138px + env(safe-area-inset-bottom,0px))}}
@media (pointer:fine){#btnJet{display:grid;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(76px + env(safe-area-inset-bottom,0px));width:50px;height:50px;font-size:20px}}
body.panel-open #btnJet,body.panel-open #btnDown{display:none}
@media (max-width:1000px){
  #btnMenu{display:inline-flex;min-height:40px;min-width:40px;padding:0 10px;font-size:19px;border-width:2px;border-radius:13px;box-shadow:0 3px 0 var(--ink)}
  .tl>.chip:not([id]) small{display:none}
  .tr{display:none;flex-direction:column;align-items:stretch;gap:8px;top:max(12px,env(safe-area-inset-top,0px));left:calc(max(12px,env(safe-area-inset-left,0px)) + 52px);right:auto;max-width:210px}
  body.menu-open .tr{display:flex}
  .tr .btn{justify-content:flex-start}
  #places,#chars{top:max(12px,env(safe-area-inset-top,0px));left:calc(max(12px,env(safe-area-inset-left,0px)) + 52px);right:auto}
}
@media (max-width:640px){
  .tl{display:flex;flex-wrap:wrap;align-items:center;gap:6px;max-width:calc(100vw - 20px)}
  .tl::before{content:'';flex-basis:100%;order:1;height:0}
  .tl>.chip:not([id]){display:none}
  #btnMenu,#btnMail{order:0}
  .tl>.chip[id]{order:2}
  #btnMail::after{content:' Contacto';font:600 14px var(--display)}
  .tl .chip{padding:5px 8px;gap:5px;border-width:2px;border-radius:13px;box-shadow:0 3px 0 var(--ink);flex:none}
  #btnMail{display:inline-flex;min-height:40px;min-width:40px;padding:0 10px;font-size:19px;flex:none;border-width:2px;border-radius:13px;box-shadow:0 3px 0 var(--ink)}
  #btnMenu{flex:none}
  #pchip{white-space:nowrap}
  #btnContact{display:none}
  .tr{top:calc(max(12px,env(safe-area-inset-top,0px)) + 54px);left:max(12px,env(safe-area-inset-left,0px))}
  #places,#chars{top:calc(max(12px,env(safe-area-inset-top,0px)) + 54px);left:max(12px,env(safe-area-inset-left,0px))}
}
"""
R("</style>", CSS + "</style>", 1)

# ---------- HTML ----------
R('<div class="hud tl">\n', '<div class="hud tl">\n  <button class="btn" id="btnMenu" type="button" aria-label="Menú" aria-expanded="false" aria-controls="menuTr">☰</button>\n', 1) if '<div class="hud tl">\n' in _s else None
R('</div>\n<nav class="hud tr" aria-label="Controles">', '  <button class="btn" id="btnMail" type="button" aria-label="Contacto">✉</button>\n</div>\n<nav class="hud tr" id="menuTr" aria-label="Controles">', 1)
R('  <button class="btn" id="btnQuick" type="button">Vista rápida</button>\n</nav>', '  <button class="btn" id="btnContact" type="button">✉ Contacto</button>\n  <button class="btn" id="btnQuick" type="button">Vista rápida</button>\n</nav>', 1)
R('<div id="joy" aria-hidden="true"><i></i></div>', '<button id="btnJet" type="button" aria-label="Jetpack" title="Jetpack (Q)" hidden>🚀</button>\n<button id="btnDown" type="button" aria-label="Bajar" hidden>↓</button>\n<div id="joy" aria-hidden="true"><i></i></div>', 1)

# ---------- JS ----------
# 1) letreros de 3 líneas
R("    if (l2) { fit(x, l1, w * .86, h * .5, 700); x.fillText(l1, w / 2, h * .4); fit(x, l2, w * .86, h * .24, 500); x.fillText(l2, w / 2, h * .74); }",
  "    if (Array.isArray(l2)) { fit(x, l1, w * .86, h * .24, 600); x.fillText(l1, w / 2, h * .2); fit(x, l2[0], w * .9, h * .27, 700); x.fillText(l2[0], w / 2, h * .5); fit(x, l2[1], w * .9, h * .21, 500); x.fillText(l2[1], w / 2, h * .79); }\n    else if (l2) { fit(x, l1, w * .86, h * .5, 700); x.fillText(l1, w / 2, h * .4); fit(x, l2, w * .86, h * .24, 500); x.fillText(l2, w / 2, h * .74); }")

# 2) QR real (datos + textura) antes del acortador
QRJS = _qr + r"""  function qrCanvas(sz) { const c = document.createElement('canvas'); c.width = c.height = sz; const x = c.getContext('2d'), n = QRM.n, q = 4, s = sz / (n + 2 * q), bin = atob(QRM.b); x.fillStyle = '#ffffff'; x.fillRect(0, 0, sz, sz); x.fillStyle = '#0b1020';
    for (let i = 0; i < n * n; i++) { if ((bin.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1) { const gx = i % n, gy = (i / n) | 0; x.fillRect(Math.floor((gx + q) * s), Math.floor((gy + q) * s), Math.ceil(s), Math.ceil(s)); } } return c; }
  function qrTex(sz) { const t = new T.CanvasTexture(qrCanvas(sz)); t.magFilter = T.NearestFilter; t.minFilter = T.LinearFilter; t.generateMipmaps = false; t.anisotropy = 8; return t; }
"""
R("  const shortener = (() => {", QRJS + "  const shortener = (() => {", 1)
a = _s.index("    const qt = ctex(300, 300, (x) => { const R = mkRng(99)"); b = _s.index("\n", a)
_s = _s[:a] + "    const qt = qrTex(512);" + _s[b:]

# 3) sin flores esparcidas
R("  scene.add(fl);\n", "  /* (sin flores esparcidas) */\n", 1)

# 4) salto estilo Mario: mantener = más alto, doble salto con voltereta
a = _s.index("  function jump() {"); b = _s.index("\n", a)
_s = _s[:a] + "  function jump() { if (quickOn || paused || modalOpen || player.warp) return; if (JET.on || player.ctl) { jumpHeld = true; return; } if (player.riding) { if (!player.air || (player.coy > 0 && player.vy <= 0)) { player.vy = 7.5 + clamp(player.gv || 0, 0, 16) * .35; player.jg = .22; player.air = true; player.on = null; player.coy = 0; player.bj = 0; burst(V(player.x, player.y + .2, player.z), 6, 3); } else if (!player.bj && player.vy > -9) { player.bj = 1; player.vy = Math.max(player.vy, 0) + 6; player.jg = .12; burst(V(player.x, player.y + .2, player.z), 8, 3); } else player.jbuf = .16; return; } if (!player.air || player.jumps < 2) { if (player.air) player.flipT = .55; player.vy = player.air ? 9.4 : 11.8; player.jc = 1; jumpHeld = true; player.air = true; player.jumps++; burst(V(player.x, player.y + .15, player.z), player.jumps > 1 ? 10 : 6, 2.2); } }" + _s[b:]
R("  addEventListener('keyup', e => { if (e.code === 'ShiftLeft'", "  addEventListener('keyup', e => { if (e.code === 'Space') jumpHeld = false; if (e.code === 'ShiftLeft'", 1)
R("  $('#jump').addEventListener('pointerdown', e => { e.preventDefault(); jump(); });", "  $('#jump').addEventListener('pointerdown', e => { e.preventDefault(); jump(); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => $('#jump').addEventListener(n, () => { jumpHeld = false; }));", 1)

# 5) interacción: botones de colores + QR nuevo
R("    if (id === '__qr') { showClue(); return; }", "    if (id.startsWith('__pad')) { padPress(+id.slice(5)); return; } if (id === '__qr') { showClue(); return; }", 1)
R("    let cand = best ? { id: best.id, label: 'Ver ' + CONTENT[best.id].name } : null;\n", "    let cand = best ? { id: best.id, label: 'Ver ' + CONTENT[best.id].name } : null; { const pdn = padNear(); if (pdn) cand = pdn; }\n", 1)

# 6) bucle
R("updRound(dt, t); updWorlds(dt, t);", "updRound(dt, t); updR2(dt, t); updR3(dt, t); updWorlds(dt, t);", 1)

# ---------- Ronda E: textos ----------
R("['Esta isla', 'Está hecha a mano con Three.js y WebGL, sin plantillas ni motores de juego.'],", "['Esta isla', 'Está hecho con Three.js y WebGL, sin plantillas ni motores de juego, con ayuda de Claude.'],")
R("['Contacto', tbd('correo') + tbd('LinkedIn') + tbd('CV en PDF')]", "['Contacto', '<a href=\"#contacto\" data-contact>Escríbeme desde el formulario</a><br><a href=\"https://www.linkedin.com/in/bastianis\" target=\"_blank\" rel=\"noopener\">linkedin.com/in/bastianis</a><br><a href=\"#cv\" data-cv>Descargar CV</a>']")
R("links: [{ t: 'GitHub: isbastian', h: 'https://github.com/isbastian', pri: 1 }]", "links: [{ t: 'GitHub: isbastian', h: 'https://github.com/isbastian', pri: 1 }, { t: 'LinkedIn', h: 'https://www.linkedin.com/in/bastianis' }]")

exec(open('rondaF.py').read())

open('isla-bnis.html', 'w').write(_s)
print('rondaD ok', len(_s))
