(function(){
  /* --- personaje (vestuarios intercambiables) --- */
  const player = { x: 0, z: 5.5, vx: 0, vz: 0, yaw: Math.PI, sp: 0, ph: 0, y: 0, vy: 0, air: false, jumps: 0, on: null, riding: false, warp: 0, gv: 0, safe: null, safeT: 0 };
  const hero = new T.Group(); scene.add(hero);
  const body = new T.Group(); hero.add(body);
  const HM = c => new T.MeshToonMaterial({ color: c, gradientMap: grad });
  const mShirt = HM('#ff3b57'), mArm = HM('#ff3b57'), mPants = HM('#2d3a6b'), mShoe = HM('#fffaf0'), mHair = HM('#2a2230'), mSkin = HM('#f1c59b');
  const torso = mesh(new T.CylinderGeometry(.34, .42, .74, 18), mShirt, body, 0, .78, 0);
  sph(.37, mSkin, body, 0, 1.42, 0, 18, 14);
  const hair = mesh(new T.SphereGeometry(.395, 18, 10, 0, TAU, 0, Math.PI * .52), mHair, body, 0, 1.43, -.03);
  sph(.055, '#14213d', body, -.14, 1.4, .33, 8, 6); sph(.055, '#14213d', body, .14, 1.4, .33, 8, 6);
  const mkLimb = (r, h, mat, x, y) => { const g = new T.Group(); g.position.set(x, y, 0); const geo = new T.CylinderGeometry(r, r, h, 8); geo.translate(0, -h / 2, 0); const m = new T.Mesh(geo, mat); m.castShadow = true; g.add(m); body.add(g); return g; };
  const armL = mkLimb(.085, .55, mArm, -.45, 1.08), armR = mkLimb(.085, .55, mArm, .45, 1.08);
  const legL = mkLimb(.11, .42, mPants, -.17, .44), legR = mkLimb(.11, .42, mPants, .17, .44);
  [legL, legR].forEach(l => { const s = new T.Mesh(new T.BoxGeometry(.24, .13, .34), mShoe); s.position.set(0, -.4, .05); s.castShadow = true; l.add(s); });
  const acc = {}, ext = {};
  const AG = k => { const g = new T.Group(); g.visible = false; body.add(g); acc[k] = g; return g; };
  const helmet = new T.Group(); helmet.visible = false; body.add(helmet);
  const MBK = HM('#15171f'), MJ = new T.MeshToonMaterial({ color: '#17181f', gradientMap: grad, side: T.DoubleSide });
  /* Deportista */
  { const g = AG('band'); const t = mesh(new T.TorusGeometry(.355, .045, 8, 22), '#ff3b3b', g, 0, 1.55, 0); t.rotation.x = Math.PI / 2; }
  { const g = AG('num'); plane(.3, .24, signTex(128, 96, 'rgba(0,0,0,0)', '#ffffff', '10', null, null), g, 0, .88, .375); ext.shorts = [legL, legR].map(l => { const c = cyl(.13, .135, .24, '#14213d', l, 0, -.12, 0, 10); c.visible = false; return c; }); }
  /* Constructor */
  { const g = AG('vest'); const vr = y => .42 - (y - .41) / .74 * .08; cyl(vr(1.1) + .03, vr(.46) + .03, .64, '#ff8a1f', g, 0, .78, 0, 14); cyl(vr(.72) + .036, vr(.72) + .04, .08, '#e9eef7', g, 0, .66, 0, 14); cyl(vr(.94) + .036, vr(.94) + .04, .08, '#e9eef7', g, 0, .92, 0, 14); }
  { const g = AG('hardhat'); mesh(new T.SphereGeometry(.43, 18, 10, 0, TAU, 0, Math.PI * .55), '#ffd21f', g, 0, 1.42, -.02); cyl(.5, .5, .05, '#ffd21f', g, 0, 1.53, .02, 22); box(.08, .05, .8, '#f5b800', g, 0, 1.86, 0); }
  /* Motoquero: casco integral negro, visera gris clara, chaqueta sin mangas abierta, guantes, botas */
  { const g = AG('fullhelmet'); mesh(new T.SphereGeometry(.47, 20, 14), '#15171f', g, 0, 1.42, -.02);
    const vz = new T.MeshToonMaterial({ color: '#c9d2de', gradientMap: grad, transparent: true, opacity: .93 }); mesh(new T.SphereGeometry(.485, 18, 10, -.85, 1.7, 1.0, .95), vz, g, 0, 1.42, -.02).rotation.y = Math.PI / 2 - .0;
    box(.34, .13, .2, '#15171f', g, 0, 1.13, .32); box(.5, .05, .06, '#ffc21a', g, 0, 1.9, .0).castShadow = false; }
  { const g = AG('jacket'); const geo = new T.CylinderGeometry(.375, .455, .76, 20, 1, true, .62, TAU - 1.24); mesh(geo, MJ, g, 0, .78, 0);
    [-1, 1].forEach(sd => { const e = box(.05, .74, .05, '#2a2c38', g, sd * .262, .78, .372); e.rotation.y = sd * .62; e.castShadow = false; }); box(.7, .08, .6, '#17181f', g, 0, 1.13, -.02).castShadow = false; }
  ext.sleevesW = [armL, armR].map(a => { const c = cyl(.105, .105, .24, '#ffffff', a, 0, -.12, 0, 10); c.visible = false; return c; });
  ext.gloves = [armL, armR].map(a => { const c = new T.Group(); a.add(c); c.visible = false; cyl(.11, .1, .16, '#15171f', c, 0, -.47, 0, 10); sph(.115, '#15171f', c, 0, -.57, .02, 10, 8); return c; });
  ext.boots = [legL, legR].map(l => { const c = cyl(.14, .15, .3, '#3a2415', l, 0, -.28, 0, 10); c.visible = false; return c; });
  /* Ingeniero: cinturón con hebilla redonda */
  { const g = AG('belt'); const t = mesh(new T.TorusGeometry(.415, .05, 8, 24), '#16171d', g, 0, .5, 0); t.rotation.x = Math.PI / 2; const bk = cyl(.085, .085, .05, '#d7dbe4', g, 0, .5, .44, 18); bk.rotation.x = Math.PI / 2; cyl(.045, .045, .06, '#8e95a6', g, 0, .5, .445, 14).rotation.x = Math.PI / 2; }
  /* Músico: gorra al revés, audífonos grandes, cadena, pantalón holgado, zapatillas blanco y negro */
  { const g = AG('capback'); mesh(new T.SphereGeometry(.415, 18, 10, 0, TAU, 0, Math.PI * .5), '#15171f', g, 0, 1.47, -.02); const br = box(.5, .045, .3, '#15171f', g, 0, 1.52, -.5); br.rotation.x = -.12; cyl(.43, .43, .06, '#15171f', g, 0, 1.48, -.02, 18); }
  { const g = AG('bigphones'); const t = mesh(new T.TorusGeometry(.47, .055, 8, 22, Math.PI), '#15171f', g, 0, 1.4, 0); [-1, 1].forEach(sd => { const c = cyl(.19, .19, .15, '#15171f', g, sd * .47, 1.38, 0, 16); c.rotation.z = Math.PI / 2; const r = cyl(.13, .13, .17, '#2c303c', g, sd * .475, 1.38, 0, 14); r.rotation.z = Math.PI / 2; }); }
  { const g = AG('chain'); const t = mesh(new T.TorusGeometry(.36, .03, 6, 26), '#aab1c0', g, 0, 1.06, 0); t.rotation.x = Math.PI / 2 - .25; const t2 = mesh(new T.TorusGeometry(.21, .025, 6, 20, Math.PI), '#aab1c0', g, 0, .96, .26); t2.rotation.set(Math.PI / 2 + .35, 0, Math.PI); sph(.07, '#c9cfdb', g, 0, .84, .34, 10, 8); }
  ext.sleevesR = [armL, armR].map(a => { const c = cyl(.105, .105, .22, '#e8283c', a, 0, -.11, 0, 10); c.visible = false; return c; });
  ext.baggy = [legL, legR].map(l => { const c = cyl(.18, .205, .5, '#3a66c9', l, 0, -.2, 0, 12); c.visible = false; return c; });
  ext.soles = [legL, legR].map(l => { const c = box(.27, .06, .39, '#15171f', l, 0, -.465, .05); c.visible = false; const d = box(.1, .1, .1, '#15171f', l, 0, -.4, .2); d.visible = false; c.userData.d = d; return c; });
  ext.solesD = [legL, legR].map(l => l.children[l.children.length - 1]);
  const stripeTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 8; const x = c.getContext('2d'); x.fillStyle = '#e8283c'; x.fillRect(0, 0, 256, 8); x.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) x.fillRect(i * 21.33 + 6, 0, 8, 8); const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.anisotropy = 2; return t; })();
  const CHARS = [
    { id: 'depor', name: 'Deportista', sub: 'Camiseta, short y cinta', dot: '#19b8a6', shirt: '#19b8a6', arms: '#f1c59b', pants: '#f1c59b', shoes: '#ff6b3d', hair: '#2a2230', acc: ['band', 'shorts', 'num'], how: '' },
    { id: 'moto', name: 'Motoquero', sub: 'Casco integral, chaqueta y botas', dot: '#ffc21a', shirt: '#ffffff', arms: '#f1c59b', pants: '#4d6d8f', shoes: '#3a2415', hair: '#2a2230', acc: ['fullhelmet', 'jacket', 'sleevesW', 'gloves', 'boots'], how: 'Junta las 7 tuercas' },
    { id: 'ingeniero', name: 'Ingeniero', sub: 'Camisa rosa y cinturón', dot: '#f08fb0', shirt: '#f4b6c9', arms: '#f4b6c9', pants: '#1c1f2a', shoes: '#14161f', hair: '#4a3022', acc: ['belt'], how: 'Visita los 4 proyectos de la isla' },
    { id: 'musico', name: 'Músico', sub: 'Polera a rayas, gorra y audífonos', dot: '#e8283c', shirt: '#e8283c', stripes: true, arms: '#f1c59b', pants: '#3a66c9', shoes: '#ffffff', hair: '#2a2230', acc: ['capback', 'bigphones', 'chain', 'sleevesR', 'baggy', 'soles'], how: 'Junta todas las notas musicales' },
    { id: 'obra', name: 'Constructor', sub: 'Casco y chaleco reflectante', dot: '#ff8a1f', shirt: '#5b7fa8', arms: '#5b7fa8', pants: '#b99a63', shoes: '#6b4a2b', hair: '#3a2a20', acc: ['vest', 'hardhat'], how: 'Completa la obra de la grúa' }
  ];
  let charIdx = 0;
  function refreshLook() {
    const c = CHARS[charIdx];
    Object.keys(acc).forEach(k => { acc[k].visible = c.acc.includes(k); });
    Object.keys(ext).forEach(k => ext[k].forEach(m => { m.visible = c.acc.includes(k === 'solesD' ? 'soles' : k); }));
    hair.visible = !c.acc.includes('hardhat') && !c.acc.includes('fullhelmet'); helmet.visible = false;
  }
  function setChar(i, quiet) {
    charIdx = i; const c = CHARS[i];
    if (c.stripes) { mShirt.map = stripeTex; mShirt.color.set('#ffffff'); } else { mShirt.map = null; mShirt.color.set(c.shirt); } mShirt.needsUpdate = true;
    mArm.color.set(c.arms); mPants.color.set(c.pants); mShoe.color.set(c.shoes); mHair.color.set(c.hair);
    refreshLook(); try { localStorage.setItem('isla-char', c.id); } catch (e) {}
    if (!quiet) { burst(V(player.x, player.y + 1, player.z), 14, 4); toast('Ahora eres: ' + c.name); }
  }
})
