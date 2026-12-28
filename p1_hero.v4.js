  /* --- personaje (vestuarios intercambiables) --- */
  const player = { x: 0, z: 5.5, vx: 0, vz: 0, yaw: Math.PI, sp: 0, ph: 0, y: 0, vy: 0, air: false, jumps: 0, on: null, riding: false, warp: 0, gv: 0, safe: null, safeT: 0 };
  const hero = new T.Group(); scene.add(hero);
  const body = new T.Group(); hero.add(body);
  const HM = c => new T.MeshToonMaterial({ color: c, gradientMap: grad });
  const mShirt = HM('#ff3b57'), mArm = HM('#ff3b57'), mPants = HM('#2d3a6b'), mShoe = HM('#fffaf0'), mHair = HM('#2a2230'), mSkin = HM('#f1c59b');
  mesh(new T.CylinderGeometry(.34, .42, .74, 14), mShirt, body, 0, .78, 0);
  sph(.37, mSkin, body, 0, 1.42, 0, 18, 14);
  const hair = mesh(new T.SphereGeometry(.395, 18, 10, 0, TAU, 0, Math.PI * .52), mHair, body, 0, 1.43, -.03);
  sph(.055, '#14213d', body, -.14, 1.4, .33, 8, 6); sph(.055, '#14213d', body, .14, 1.4, .33, 8, 6);
  const mkLimb = (r, h, mat, x, y) => { const g = new T.Group(); g.position.set(x, y, 0); const geo = new T.CylinderGeometry(r, r, h, 8); geo.translate(0, -h / 2, 0); const m = new T.Mesh(geo, mat); m.castShadow = true; g.add(m); body.add(g); return g; };
  const armL = mkLimb(.085, .55, mArm, -.45, 1.08), armR = mkLimb(.085, .55, mArm, .45, 1.08);
  const legL = mkLimb(.11, .42, mPants, -.17, .44), legR = mkLimb(.11, .42, mPants, .17, .44);
  [legL, legR].forEach(l => { const s = new T.Mesh(new T.BoxGeometry(.24, .13, .34), mShoe); s.position.set(0, -.4, .05); s.castShadow = true; l.add(s); });
  const acc = {}, ext = {};
  const AG = k => { const g = new T.Group(); g.visible = false; body.add(g); acc[k] = g; return g; };
  { const g = AG('phones'); mesh(new T.TorusGeometry(.42, .05, 8, 22, Math.PI), '#14213d', g, 0, 1.42, 0); [-1, 1].forEach(s => { const c = cyl(.14, .14, .11, '#ffc21a', g, s * .42, 1.4, 0, 14); c.rotation.z = Math.PI / 2; }); }
  { const g = AG('pocket'); box(.22, .2, .08, '#ffc21a', g, 0, .78, .4); }
  { const g = AG('tie'); box(.1, .36, .05, '#d62839', g, 0, .9, .385); box(.14, .1, .07, '#b81f2f', g, 0, 1.1, .37); box(.34, .06, .05, '#ffffff', g, 0, 1.13, .3); }
  { const g = AG('glasses'); [-1, 1].forEach(s => mesh(new T.TorusGeometry(.1, .018, 6, 14), '#14213d', g, s * .14, 1.41, .355)); box(.08, .02, .02, '#14213d', g, 0, 1.42, .36); }
  { const g = AG('badge'); box(.17, .22, .03, '#ffffff', g, -.16, .72, .405); box(.17, .06, .031, '#2b4acb', g, -.16, .8, .405); }
  { const g = AG('stripes'); const t = mesh(new T.TorusGeometry(.39, .04, 8, 24), '#ffc21a', g, 0, 1.0, 0); t.rotation.x = Math.PI / 2; ext.stripes = [armL, armR].map(a => { const c = cyl(.098, .098, .09, '#ffc21a', a, 0, -.14, 0, 8); c.visible = false; return c; }); }
  { const g = AG('shades'); box(.5, .12, .08, '#0d1220', g, 0, 1.43, .31); const bd = mesh(new T.TorusGeometry(.34, .055, 8, 22), '#14213d', g, 0, 1.58, 0); bd.rotation.x = Math.PI / 2; box(.14, .05, .05, '#14213d', g, 0, 1.58, -.4); }
  { const g = AG('vest'); const vr = y => .42 - (y - .41) / .74 * .08; cyl(vr(1.1) + .03, vr(.46) + .03, .64, '#ff8a1f', g, 0, .78, 0, 14); cyl(vr(.72) + .036, vr(.72) + .04, .08, '#e9eef7', g, 0, .66, 0, 14); cyl(vr(.94) + .036, vr(.94) + .04, .08, '#e9eef7', g, 0, .92, 0, 14); }
  { const g = AG('hardhat'); mesh(new T.SphereGeometry(.43, 18, 10, 0, TAU, 0, Math.PI * .55), '#ffd21f', g, 0, 1.42, -.02); cyl(.5, .5, .05, '#ffd21f', g, 0, 1.53, .02, 22); box(.08, .05, .8, '#f5b800', g, 0, 1.86, 0); }
  { const g = AG('band'); const t = mesh(new T.TorusGeometry(.355, .045, 8, 22), '#ff3b3b', g, 0, 1.55, 0); t.rotation.x = Math.PI / 2; }
  { const g = AG('num'); plane(.3, .24, signTex(128, 96, 'rgba(0,0,0,0)', '#ffffff', '10', null, null), g, 0, .88, .375); ext.shorts = [legL, legR].map(l => { const c = cyl(.13, .135, .24, '#14213d', l, 0, -.12, 0, 10); c.visible = false; return c; }); }
  const helmet = new T.Group(); helmet.visible = false; body.add(helmet);
  mesh(new T.SphereGeometry(.46, 20, 12, 0, TAU, 0, Math.PI * .66), '#14161f', helmet, 0, 1.4, -.01);
  box(.58, .2, .12, new T.MeshToonMaterial({ color: '#0b1b3f', gradientMap: grad, emissive: '#1b3a8a' }), helmet, 0, 1.38, .36);
  box(.07, .03, .86, '#ffc21a', helmet, 0, 1.87, 0);
  const HEAD = ['phones', 'hardhat', 'band', 'glasses', 'shades'];
  const CHARS = [
    { id: 'musico', name: 'Músico', sub: 'BBazz y audífonos', dot: '#ff3b57', shirt: '#ff3b57', arms: '#ff3b57', pants: '#2d3a6b', shoes: '#fffaf0', hair: '#2a2230', acc: ['phones', 'pocket'] },
    { id: 'oficina', name: 'Oficinista', sub: 'Camisa, corbata y credencial', dot: '#4c7cff', shirt: '#f4f7ff', arms: '#f4f7ff', pants: '#2b3345', shoes: '#1b1f2a', hair: '#4a3022', acc: ['tie', 'glasses', 'badge'] },
    { id: 'moto', name: 'Motoquero', sub: 'Chaqueta, lentes y bandana', dot: '#ffc21a', shirt: '#242838', arms: '#242838', pants: '#303a52', shoes: '#171a24', hair: '#2a2230', acc: ['stripes', 'shades'] },
    { id: 'obra', name: 'Constructor', sub: 'Casco y chaleco reflectante', dot: '#ff8a1f', shirt: '#5b7fa8', arms: '#5b7fa8', pants: '#b99a63', shoes: '#6b4a2b', hair: '#3a2a20', acc: ['vest', 'hardhat'] },
    { id: 'depor', name: 'Deportista', sub: 'Camiseta, short y cinta', dot: '#19b8a6', shirt: '#19b8a6', arms: '#f1c59b', pants: '#f1c59b', shoes: '#ff6b3d', hair: '#2a2230', acc: ['band', 'shorts', 'num'] }
  ];
  let charIdx = 0;
  function refreshLook() {
    const c = CHARS[charIdx], r = player.riding;
    Object.keys(acc).forEach(k => { acc[k].visible = c.acc.includes(k); });
    Object.keys(ext).forEach(k => ext[k].forEach(m => { m.visible = c.acc.includes(k); }));
    hair.visible = !c.acc.includes('hardhat'); helmet.visible = false;
  }
  function setChar(i, quiet) {
    charIdx = i; const c = CHARS[i];
    mShirt.color.set(c.shirt); mArm.color.set(c.arms); mPants.color.set(c.pants); mShoe.color.set(c.shoes); mHair.color.set(c.hair);
    refreshLook(); try { localStorage.setItem('isla-char', String(i)); } catch (e) {}
    if (!quiet) { burst(V(player.x, player.y + 1, player.z), 14, 4); toast('Ahora eres: ' + c.name); }
  }
