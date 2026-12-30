  /* ================= p28b · cielo en shader, luces y niebla desde el cielo, ACES, ambientes por mundo (paso 3 de realismo) =================
     Una sola cúpula de cielo (zenit, horizonte suave, halo de sol, estrellas de noche) dibujada en el infinito.
     El sol y el relleno salen de los colores del cielo; la niebla toma el color del cielo según la dirección en que se mira
     (la misma función en la cúpula, en la niebla de todos los materiales y en la bruma de la cordillera).
     Cada mundo temático tiene su ambiente. No toca controles, reglas, velocidades, escala ni colisiones. */
  const SKYU = {
    uZen: { value: new T.Color('#2f86ea') }, uHor: { value: new T.Color('#c9ecff') }, uGnd: { value: new T.Color('#e2f5ff') }, uGlow: { value: new T.Color('#ffe9b0') }, uAcc: { value: new T.Color('#35e8ff') },
    uSunDir: { value: new T.Vector3(.5, .7, .3).normalize() },
    uP1: { value: new T.Vector4(0, 1, 1, .045) },   /* acento neón, fuerza del halo, cantidad de brillo, radio del disco */
    uP2: { value: new T.Vector4(0, 0, 0, 0) }       /* estrellas, tiempo */
  };
  /* --- función del cielo compartida por la cúpula, la niebla y la bruma --- */
  T.ShaderChunk.bnis_sky = [
    '#ifndef BNIS_SKY_DEF', '#define BNIS_SKY_DEF',
    'uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uGnd; uniform vec3 uGlow; uniform vec3 uAcc; uniform vec3 uSunDir; uniform vec4 uP1; uniform vec4 uP2;',
    'vec3 bnisSky(vec3 d) {',
    '  float h = d.y;',
    '  vec3 c = mix(uHor, uZen, sqrt(clamp(h, 0.0, 1.0)));',
    '  c = mix(c, uGnd, smoothstep(0.0, -0.42, h));',
    '  float ah = abs(h);',
    '  if (uP1.x > 0.001) { float q = max(dot(d.xz, d.xz), 1e-4); float s2 = 2.0 * d.x * d.z / q, c2 = (d.x * d.x - d.z * d.z) / q; c = mix(c, uAcc, uP1.x * (0.45 + 0.55 * (s2 * 0.6469 + c2 * 0.7625)) * exp(-ah * 4.5)); }',
    '  float s = max(dot(d, uSunDir), 0.0);',
    '  float g = exp(-max(h, 0.0) * 2.2) * (s * s * s * s * s * 0.30 + exp((s - 1.0) * uP1.y * 26.0) * 0.55);',
    '  g += s * sqrt(s) * exp(-ah * 6.5) * 0.34;',
    '  return c + uGlow * uP1.z * g;',
    '}',
    'vec3 bnisFogCol(vec3 d) {',
    '  if (uP2.z > 0.5) { vec3 c = mix(uHor, uZen, sqrt(clamp(d.y, 0.0, 1.0))); return mix(c, uGnd, smoothstep(0.0, -0.42, d.y)); }',
    '  return bnisSky(d);',
    '}',
    '#endif'
  ].join('\n');
  T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n\tvarying float fogDepth;\n\t#ifdef BNIS_SKYFOG\n\t\tvarying vec3 fogDir;\n\t#endif\n#endif';
  T.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n\tfogDepth = - mvPosition.z;\n\t#ifdef BNIS_SKYFOG\n\t\tfogDir = mvPosition.xyz * mat3( viewMatrix );\n\t#endif\n#endif';
  T.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\n\tuniform vec3 fogColor;\n\tvarying float fogDepth;\n\t#ifdef FOG_EXP2\n\t\tuniform float fogDensity;\n\t#else\n\t\tuniform float fogNear;\n\t\tuniform float fogFar;\n\t#endif\n\t#ifdef BNIS_SKYFOG\n\t\tvarying vec3 fogDir;\n\t\t#include <bnis_sky>\n\t#endif\n#endif';
  T.ShaderChunk.fog_fragment = '#ifdef USE_FOG\n\t#ifdef FOG_EXP2\n\t\tfloat fogFactor = 1.0 - exp( - fogDensity * fogDensity * fogDepth * fogDepth );\n\t#else\n\t\tfloat fogFactor = smoothstep( fogNear, fogFar, fogDepth );\n\t#endif\n\t#ifdef BNIS_SKYFOG\n\t\tif ( fogFactor > 0.0 ) gl_FragColor.rgb = mix( gl_FragColor.rgb, bnisFogCol( normalize( fogDir ) ), fogFactor );\n\t#else\n\t\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );\n\t#endif\n#endif';
  /* los materiales del renderizador principal usan la niebla por dirección (el de los bonus conserva la suya) */
  window.__skyHook = function (sh, rend) {
    if (rend !== renderer) return;
    Object.keys(SKYU).forEach(k => { sh.uniforms[k] = SKYU[k]; });
    sh.vertexShader = '#define BNIS_SKYFOG\n' + sh.vertexShader; sh.fragmentShader = '#define BNIS_SKYFOG\n' + sh.fragmentShader;
  };
  T.Material.prototype.onBeforeCompile = function (sh, rend) { window.__skyHook(sh, rend); };
  /* sprites y carteles con textura no pasan por ACES (conservan su color) */
  Object.defineProperty(T.SpriteMaterial.prototype, 'toneMapped', { get() { return false; }, set(v) {} });
  Object.defineProperty(T.MeshBasicMaterial.prototype, 'toneMapped', { get() { return !this.map; }, set(v) {} });
  /* ACES con la curva de Narkowicz por canal y un leve refuerzo de saturación: mantiene los colores toon vivos (la versión con matrices los apaga) */
  T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 ACESFilmicToneMapping(', 'vec3 ACESFilmicToneMappingOrig(') + '\nvec3 ACESFilmicToneMapping( vec3 c ) {\n\tc *= toneMappingExposure;\n\tvec3 m = clamp( ( c * ( 2.51 * c + 0.03 ) ) / ( c * ( 2.43 * c + 0.59 ) + 0.14 ), 0.0, 1.0 );\n\tfloat l = dot( m, vec3( 0.2126, 0.7152, 0.0722 ) );\n\treturn clamp( mix( vec3( l ), m, 1.3 ), 0.0, 1.0 );\n}\n';
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

  /* --- cúpula de cielo: unidad esférica fijada al fondo (profundidad 1), sin importar el alcance de la cámara --- */
  const skyMat = new T.ShaderMaterial({
    uniforms: SKYU, depthWrite: false, depthTest: true, side: T.BackSide, fog: false,
    vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4( mat3( viewMatrix ) ) * vec4( position, 1.0 ); gl_Position = p.xyww; }',
    fragmentShader: '#include <bnis_sky>\nvarying vec3 vD;\n'
      + 'float h31(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }\n'
      + 'void main() {\n'
      + '  vec3 d = normalize(vD); vec3 c = bnisSky(d);\n'
      + '  float up = smoothstep(-0.03, 0.05, d.y);\n'
      + '  float a = acos(clamp(dot(d, uSunDir), -1.0, 1.0)); float r = uP1.w;\n'
      + '  c += uGlow * (1.0 - smoothstep(r * 0.82, r * 1.18, a)) * 1.7 * up;\n'
      + '  if (uP2.x > 0.01 && d.y > -0.05) {\n'
      + '    vec3 p = d * 70.0, id = floor(p), f = fract(p) - 0.5; float q = h31(id);\n'
      + '    if (q > 0.945) { vec3 o = (vec3(h31(id + 7.1), h31(id + 13.3), h31(id + 19.7)) - 0.5) * 0.62; float dd = length(f - o); float tw = 0.78 + 0.22 * sin(uP2.y * (1.4 + q * 3.0) + q * 60.0);\n'
      + '      float st = smoothstep(0.26, 0.0, dd) * tw * (0.45 + (q - 0.945) / 0.055 * 1.0); c += mix(vec3(1.0), uGlow, 0.25) * st * uP2.x * smoothstep(-0.02, 0.2, d.y); }\n'
      + '  }\n'
      + '  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;\n'
      + '  gl_FragColor = vec4(c, 1.0);\n}'
  });
  skyMat.onBeforeCompile = function () {};
  const skyDomeM = new T.Mesh(new T.SphereGeometry(1, 32, 20), skyMat); skyDomeM.frustumCulled = false; skyDomeM.renderOrder = 999; skyDomeM.matrixAutoUpdate = false; scene.add(skyDomeM);
  scene.background = new T.Color('#c9ecff'); starPts.visible = false;

  /* --- paleta del ciclo: de los colores del cielo salen sol, relleno y niebla --- */
  { const C = s => new T.Color(s), W0 = C('#ffffff');
    const mk = (zen, hor, gnd, glow, warmGnd) => ({
      top: C(zen), bot: C(hor), fog: C(gnd), sun: C(glow),
      hs: C(zen).lerp(C(hor), .5).lerp(W0, .4),                      /* relleno: cielo azulado */
      hg: C(gnd).lerp(C(warmGnd), .55)                                     /* rebote: suelo cálido */
    });
    const hx = c => '#' + c.getHexString();
    const P = { day: mk('#2f86ea', '#c9ecff', '#e2f5ff', '#ffdf9c', '#ffdca0'), dusk: mk('#4a55c8', '#ffb089', '#ffcfb0', '#ff8f55', '#c59ad8'), night: mk('#0e1860', '#3a52b4', '#33449e', '#a9bdff', '#5a56b0') };
    ['day', 'dusk', 'night'].forEach(k => { const p = P[k], t = TOD[k]; t.top = hx(p.top); t.bot = hx(p.bot); t.fog = hx(p.fog); t.sun = hx(p.sun); t.hs = hx(p.hs); t.hg = hx(p.hg); });
    TOD.day.hi = .48; TOD.day.si = 1.08; TOD.dusk.hi = .56; TOD.dusk.si = .88; TOD.night.hi = .66; TOD.night.si = .5;
    TOD.dusk.sp = [-28, 9.5, 22];
    TOD.day.ex = 1.02; TOD.dusk.ex = 1.05; TOD.night.ex = 1.15;
  }

  /* --- ambientes de los mundos temáticos --- */
  const AMB0 = {
    musica: { zen: '#1a0a58', hor: '#ff3fae', gnd: '#6e1a98', glow: '#5af2ff', acc: '#35e8ff', accA: .75, sp: [20, 15, -30], sunC: '#ff86e0', si: .82, hs: '#7f5cff', hg: '#ff4fb8', hi: .7, star: .95, fog: [200, 900], ex: 1.08, halo: 1.6, glowA: 1.2, disc: .06 },
    boveda: { zen: '#04101c', hor: '#2f80a6', gnd: '#1b4a63', glow: '#c4e6ff', acc: '#2fb8ff', accA: .12, sp: [-12, 30, 10], sunC: '#cfe6ff', si: .55, hs: '#6aa6d8', hg: '#2a5a7a', hi: .6, star: .4, fog: [150, 700], ex: .95, halo: 1.0, glowA: .55, disc: .03 },
    edps: { zen: '#6f9bc7', hor: '#ead4a8', gnd: '#d8c094', glow: '#ffe2ae', acc: '#ffd9a0', accA: 0, sp: [26, 24, 12], sunC: '#ffd89c', si: .74, hs: '#c4d2e0', hg: '#d9be8e', hi: .46, star: 0, fog: [70, 480], ex: .94, halo: .7, glowA: 1.6, disc: .05 },
    historia: { zen: '#5a9ae0', hor: '#ffd8a2', gnd: '#ffe6c6', glow: '#ffbd6c', acc: '#ffb070', accA: 0, sp: [-30, 12, 18], sunC: '#ffc27c', si: .92, hs: '#9ec8f6', hg: '#e8c88a', hi: .5, star: 0, fog: [140, 760], ex: .95, halo: 1.1, glowA: 1.5, disc: .055 }
  };
  /* cada mundo conserva su carácter en los tres momentos del botón Día / Atardecer / Noche */
  const AMBV = {
    musica: {
      day: { zen: '#3a1c9c', hor: '#ff6fcb', gnd: '#8a2ab0', hs: '#9a7cff', hg: '#ff6fc8', si: .95, hi: .78, star: .45, ex: 1.04 },
      dusk: {},
      night: { zen: '#06021e', hor: '#6a1ab0', gnd: '#2c0a5e', glow: '#5af2ff', accA: .95, sunC: '#8a7cff', hs: '#5a3cd0', hg: '#c02fa0', si: .5, hi: .5, star: 1, ex: 1.2, halo: 1.9 }
    },
    boveda: {
      day: { zen: '#0a2238', hor: '#4fa2c8', gnd: '#2a6283', hs: '#8cc0e8', hg: '#3a6c8c', si: .68, hi: .72, star: .1, ex: 1.0 },
      dusk: { zen: '#0c1a38', hor: '#7284c0', gnd: '#344478', glow: '#ffc8a8', sunC: '#e8d0ff', hs: '#7a88d0', hg: '#4a4a86', si: .52, hi: .55, star: .3, ex: 1.02 },
      night: { zen: '#020810', hor: '#16405e', gnd: '#0e2a40', glow: '#a4d4ff', sunC: '#a8d0ff', hs: '#3a78a8', hg: '#183c58', si: .34, hi: .4, star: .8, ex: 1.14 }
    },
    edps: {
      day: {},
      dusk: { zen: '#6a5c9c', hor: '#ffb27a', gnd: '#e0a070', glow: '#ff9a52', acc: '#ffb070', sp: [-26, 9, 16], sunC: '#ff9c62', hs: '#b8b0d8', hg: '#d59a68', si: .72, hi: .44, ex: .98, halo: 1.1 },
      night: { zen: '#0e1448', hor: '#44559a', gnd: '#34446e', glow: '#b4c4ff', acc: '#9fb4ff', sp: [14, 30, -10], sunC: '#9fb2ff', hs: '#6a78c0', hg: '#4a4a82', si: .42, hi: .56, star: .8, ex: 1.12, halo: .6 }
    },
    historia: {
      day: { zen: '#4a8ee6', hor: '#ffe6bc', gnd: '#fff0d8', hs: '#a8d0f8', si: 1.0, ex: .97 },
      dusk: { zen: '#5a5ac4', hor: '#ff9a78', gnd: '#ffc0a0', glow: '#ff7a4a', acc: '#ff9a70', sp: [-30, 6, 18], sunC: '#ff8c5a', hs: '#a49ae0', hg: '#e8a078', si: .82, hi: .5, ex: 1.0, halo: 1.3 },
      night: { zen: '#0e1860', hor: '#3a52b4', gnd: '#33449e', glow: '#a9bdff', acc: '#7a8cff', sp: [20, 28, -16], sunC: '#aab8ff', hs: '#5a6ec8', hg: '#4a4a94', si: .5, hi: .66, star: .9, ex: 1.14, halo: .7 }
    }
  };
  const AMBW = {}, AC = {};
  Object.keys(AMB0).forEach(w => ['day', 'dusk', 'night'].forEach(n => {
    const a = AMBW[w + '|' + n] = Object.assign({}, AMB0[w], AMBV[w][n]);
    AC[w + '|' + n] = { zen: new T.Color(a.zen), hor: new T.Color(a.hor), gnd: new T.Color(a.gnd), glow: new T.Color(a.glow), acc: new T.Color(a.acc), sunC: new T.Color(a.sunC), hs: new T.Color(a.hs), hg: new T.Color(a.hg), sp: V(...a.sp) };
  }));
  /* valores actuales (se acercan suavemente al ambiente activo) */
  const AMB = { zen: new T.Color(), hor: new T.Color(), gnd: new T.Color(), glow: new T.Color(), acc: new T.Color(), sunC: new T.Color(), hs: new T.Color(), hg: new T.Color(), sp: V(0, 1, 0), accA: 0, si: .7, hi: .5, star: 0, ex: 1.1, halo: 1, glowA: 1, disc: .045, fn: 90, ff: 260, init: false };
  const SUNSP = V(22, 34, 14);
  const tmpC = new T.Color(), tgt = { zen: new T.Color(), hor: new T.Color(), gnd: new T.Color(), glow: new T.Color(), acc: new T.Color(), sunC: new T.Color(), hs: new T.Color(), hg: new T.Color(), sp: V(0, 1, 0) };
  function ambFrame(dt, t) {
    const id = W && W.id, key = id + '|' + ['day', 'dusk', 'night'][todIdx], a = AMBW[key], c = AC[key]; let accA, si, hi, star, ex, halo, glowA, disc, fn, ff;
    if (a) {
      tgt.zen.copy(c.zen); tgt.hor.copy(c.hor); tgt.gnd.copy(c.gnd); tgt.glow.copy(c.glow); tgt.acc.copy(c.acc); tgt.sunC.copy(c.sunC); tgt.hs.copy(c.hs); tgt.hg.copy(c.hg); tgt.sp.copy(c.sp);
      accA = a.accA; si = a.si; hi = a.hi; star = a.star; ex = a.ex; halo = a.halo; glowA = a.glowA; disc = a.disc; fn = a.fog[0]; ff = a.fog[1];
    } else {
      const o = curTod; tgt.zen.copy(o.top); tgt.hor.copy(o.bot); tgt.gnd.copy(o.fog); tgt.glow.copy(o.sun); tgt.acc.copy(o.bot); tgt.sunC.copy(o.sun); tgt.hs.copy(o.hs); tgt.hg.copy(o.hg); tgt.sp.copy(o.sp);
      accA = 0; si = o.si; hi = o.hi; star = o.star; halo = 1; glowA = 1 + .35 * (1 - o.star); disc = o.star > .5 ? .03 : .045;
      /* exposición del ciclo: mezcla entre los tres ajustes según el cielo actual */
      ex = TOD.day.ex + (TOD.night.ex - TOD.day.ex) * o.star + (TOD.dusk.ex - TOD.day.ex) * Math.max(0, Math.min(1, o.lamp * 1.8)) * (1 - o.star);
      fn = W.fog[0]; ff = W.fog[1];
    }
    const k = AMB.init ? 1 - Math.exp(-dt * (a ? 2.6 : 4.5)) : 1; AMB.init = true;
    ['zen', 'hor', 'gnd', 'glow', 'acc', 'sunC', 'hs', 'hg'].forEach(n => AMB[n].lerp(tgt[n], k)); AMB.sp.lerp(tgt.sp, k);
    const L = (x, y) => x + (y - x) * k;
    AMB.accA = L(AMB.accA, accA); AMB.si = L(AMB.si, si); AMB.hi = L(AMB.hi, hi); AMB.star = L(AMB.star, star); AMB.ex = L(AMB.ex, ex); AMB.halo = L(AMB.halo, halo); AMB.glowA = L(AMB.glowA, glowA); AMB.disc = L(AMB.disc, disc); AMB.fn = L(AMB.fn, fn); AMB.ff = L(AMB.ff, ff);
    SKYU.uZen.value.copy(AMB.zen); SKYU.uHor.value.copy(AMB.hor); SKYU.uGnd.value.copy(AMB.gnd); SKYU.uGlow.value.copy(AMB.glow); SKYU.uAcc.value.copy(AMB.acc);
    SKYU.uSunDir.value.copy(AMB.sp).normalize(); SKYU.uP1.value.set(AMB.accA, AMB.halo, AMB.glowA, AMB.disc); SKYU.uP2.value.set(AMB.star, t, typeof PERF !== 'undefined' && PERF.lvl === 0 ? 1 : 0, 0);
    scene.fog.color.copy(AMB.gnd).lerp(AMB.hor, .5); scene.fog.near = AMB.fn; scene.fog.far = AMB.ff; scene.background.copy(AMB.hor);
    hemi.color.copy(AMB.hs); hemi.groundColor.copy(AMB.hg); hemi.intensity = AMB.hi;
    sun.color.copy(AMB.sunC); sun.intensity = AMB.si; SUNSP.copy(AMB.sp);
    renderer.toneMappingExposure = AMB.ex;
    dustFrame(dt, t, id === 'edps');
  }
  /* --- polvo suspendido de la Obra --- */
  const DUST = (() => {
    const n = 170, pos = new Float32Array(n * 3), sd = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { sd[i * 4] = rnd(); sd[i * 4 + 1] = rnd(); sd[i * 4 + 2] = rnd(); sd[i * 4 + 3] = .3 + rnd() * .7; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const tx = ctex(64, 64, (x, w, h) => { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,236,200,.9)'); gr.addColorStop(1, 'rgba(255,236,200,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); });
    const m = new T.PointsMaterial({ size: .22, map: tx, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, color: '#ffe0b0', fog: false });
    const p = new T.Points(g, m); p.frustumCulled = false; p.visible = false; scene.add(p); return { p, pos, sd, n, g, m, a: 0 };
  })();
  function dustFrame(dt, t, on) {
    const D = DUST; D.a += ((on ? 1 : 0) - D.a) * (1 - Math.exp(-dt * 2)); D.p.visible = D.a > .01; if (!D.p.visible) return; D.m.opacity = .5 * D.a;
    const X = 46, Y = 20, cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
    for (let i = 0; i < D.n; i++) {
      const s = D.sd, w = (v, m) => ((v % m) + m) % m;
      D.pos[i * 3] = cx + w(s[i * 4] * X + t * .6 * s[i * 4 + 3], X) - X / 2; D.pos[i * 3 + 1] = cy - 6 + w(s[i * 4 + 1] * Y + t * .25 * s[i * 4 + 3] + Math.sin(t * .7 + i) * .4, Y); D.pos[i * 3 + 2] = cz + w(s[i * 4 + 2] * X - t * .35 * s[i * 4 + 3], X) - X / 2;
    }
    D.g.attributes.position.needsUpdate = true;
  }
  setTod(todIdx, true);
