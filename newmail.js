  const mailbox = (() => {
    const [mx, mz] = pickSpot(PK.th0 + Math.PI * .72 + 1.5, [29, 30, 28, 31]), g = new T.Group(); g.position.set(mx, 0, mz); g.rotation.y = Math.atan2(-mx, -mz); scene.add(g);
    /* estación de correos: casita, techo, gran buzón, rampa y farol */
    mesh(new T.CylinderGeometry(3.4, 3.6, .3, 20), '#ffe9a8', g, 0, .1, 0).castShadow = false;
    box(4.4, 2.6, 3.0, '#fff3d6', g, -.2, 1.6, -.6); const roof = mesh(flat(new T.ConeGeometry(3.7, 1.5, 4)), '#e63946', g, -.2, 3.65, -.6); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .8);
    box(.9, 1.6, .1, '#14213d', g, -1.2, 1.1, .92); box(1.5, 1.0, .1, '#a8e6ff', g, 1.0, 1.7, .92); box(1.7, .12, .4, '#14213d', g, 1.0, 1.1, 1.05);
    plane(3.0, .9, signTex(512, 150, '#e63946', '#ffffff', 'CORREOS', null, '#14213d'), g, -.2, 2.95, .94);
    /* buzón grande */
    cyl(.2, .26, 1.6, '#35435f', g, 2.5, .8, 1.6, 8); box(2.0, 1.5, 1.2, '#e63946', g, 2.5, 2.35, 1.6); const rf = cyl(.6, .6, 2.0, '#e63946', g, 2.5, 3.1, 1.6, 16); rf.rotation.z = Math.PI / 2;
    box(1.3, .14, .08, '#14213d', g, 2.5, 2.7, 2.22); plane(1.4, .5, signTex(256, 90, 'rgba(0,0,0,0)', '#ffffff', 'CARTAS', null, null), g, 2.5, 2.0, 2.23);
    const fl = box(.16, .8, .06, '#ffd23f', g, 3.55, 2.6, 1.6); fl.rotation.z = -.4; box(.5, .3, .06, '#ffd23f', g, 3.75, 2.95, 1.6);
    cyl(.07, .1, 3.6, '#35435f', g, -2.6, 1.8, 1.8, 8); const bulb = new T.Mesh(new T.SphereGeometry(.32, 12, 10), lampBulbMat); bulb.position.set(-2.6, 3.8, 1.8); g.add(bulb);
    const lb = pill('Buzón para Bastián', '#ffd166'); lb.position.set(0, 6.4, 0); lb.scale.set(4.6, 1.3, 1); g.add(lb);
    circles.push({ x: mx + Math.cos(g.rotation.y) * -.2, z: mz - Math.sin(g.rotation.y) * -.2, r: 2.4 }); SPOTS.push({ id: '__mail', x: mx, z: mz, r: 6.2, label: 'Dejar un mensaje' });
    return { g, x: mx, z: mz };
  })();
