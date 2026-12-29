from tlib2 import session
import json, math
def run(pg, ev):
    # 1) relieve: pendiente máxima, altura máxima, saltos por paso (0.17 m ~ 10 m/s a 60 fps)
    r = ev("""(()=>{const d=window.__d, G=d.W1.ground; let maxH=0, maxS=0, up=0, down=0, bad=0, n=0;
      for(let a=0;a<360;a+=.5){ const th=a*Math.PI/180; let prev=G(Math.cos(th)*30,Math.sin(th)*30);
        for(let r=30;r<=37.1;r+=.17){ const h=G(Math.cos(th)*r,Math.sin(th)*r); if(!isFinite(h)||h<-1) bad++; maxH=Math.max(maxH,h); const dh=h-prev; up=Math.max(up,dh); down=Math.min(down,dh); maxS=Math.max(maxS,Math.abs(dh)/.17); prev=h; n++; } }
      // tangencial
      let tUp=0; for(let r=33;r<=37;r+=1){ let p=G(r,0); for(let a=0;a<2*Math.PI;a+=.17/r){ const h=G(Math.cos(a)*r,Math.sin(a)*r); tUp=Math.max(tUp,Math.abs(h-p)); p=h; } }
      return {maxH:+maxH.toFixed(2), maxSlope:+maxS.toFixed(2), maxUpStep:+up.toFixed(2), maxDownStep:+down.toFixed(2), tangStep:+tUp.toFixed(2), bad, n, entrance:[G(Math.cos(d.PK.th0)*36,Math.sin(d.PK.th0)*36), G(Math.cos(d.PK.th0)*33,Math.sin(d.PK.th0)*33)]};})()""")
    print('RELIEVE', json.dumps(r))
    # 2) caminar de verdad: empujar al jugador por la cresta con las teclas y ver que sigue el suelo
    res = ev("""(()=>{const d=window.__d; const a=Math.PI*1.1+d.PK.th0*0; const x0=Math.cos(2.1)*30, z0=Math.sin(2.1)*30; d.player.x=x0; d.player.z=z0; d.player.y=0; d.player.air=false; return [x0,z0]})()""")
    
    ev("window.__d.keys.up=0")
    samples=[]
    for i in range(10):
        ev("(()=>{const d=window.__d; d.player.vx=Math.cos(2.1)*7; d.player.vz=Math.sin(2.1)*7;})()")
        pg.wait_for_timeout(500)
        samples.append(ev("(()=>{const d=window.__d,p=d.player; return [+Math.hypot(p.x,p.z).toFixed(1), +p.y.toFixed(2), +d.W1.ground(p.x,p.z).toFixed(2), p.air]})()"))
    
    print('CAMINATA', samples)
    # 3) coste de render (dibujos, triángulos) con la vista de inicio
    ev("(()=>{const d=window.__d; d.player.x=0; d.player.z=5.5; d.player.y=0; d.cam.yaw=.45; d.cam.pitch=.98; d.cam.zoom=1;})()")
    pg.wait_for_timeout(2500)
    info = ev("(()=>{const i=window.__d.renderer.info; return {calls:i.render.calls, tris:i.render.triangles, geoms:i.memory.geometries, tex:i.memory.textures}})()")
    print('RENDER inicio', info)
    ev("(()=>{const d=window.__d; d.cam.pitch=-.3; d.cam.zoom=2.2;})()"); pg.wait_for_timeout(2500)
    print('RENDER abajo', ev("(()=>{const i=window.__d.renderer.info; return {calls:i.render.calls, tris:i.render.triangles}})()"))
    print('BOSQUE', ev("(()=>{let n=0,t=0; window.__d.scene.traverse(o=>{ if(o.isInstancedMesh){ n+=o.count; } }); return n})()"), 'instancias totales')
session(run, 1280, 720, False, 5000)
