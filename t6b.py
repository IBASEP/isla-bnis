from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    ev("window.__d.PROG.unl.bike=true")
    r = ev("""(()=>{const d=window.__d,C=d.CITY,out=[]; const ids=C.MIS.map(m=>m.id); out.push(ids.length+' misiones');
      const i=ids.indexOf('amarillos'); C.startMission(i); out.push('pl '+d.player.x.toFixed(0)+','+d.player.z.toFixed(0)); 
      const ys=C.cre.filter(c=>c.kind===3&&c.state==='on'); out.push('yel '+ys.length);
      const c0=ys.sort((a,b)=>Math.hypot(a.x-d.player.x,a.z-d.player.z)-Math.hypot(b.x-d.player.x,b.z-d.player.z))[0]; out.push('nearest '+Math.hypot(c0.x-d.player.x,c0.z-d.player.z).toFixed(1));
      return out.join('\\n');})()""")
    print(r)
    pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/y1.png')
    pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/y2.png')
    r = ev("""(()=>{const d=window.__d,C=d.CITY; const j=C.MIS.findIndex(m=>m.id==='morados'); C.startMission(j); return 'pur '+C.cre.filter(c=>c.kind===4&&c.state==='on').length;})()""")
    print(r); pg.wait_for_timeout(6000); pg.screenshot(path='/tmp/p1.png')
session(run, 900, 560, False, 4500)
