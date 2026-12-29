from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(2500)
    print(ev("""(()=>{const C=window.__d.CITY, ch=C.CH[0], c=C.cre.find(q=>q.kind===0&&!q.special&&q.state==='on');
      const z=ch.axis==='x'?(ch.z0+ch.z1)/2:ch.z0-8, x=ch.axis==='x'?ch.x0-1.5:(ch.x0+ch.x1)/2;
      window.__tc=c; c.x=x; c.z=z; c.y=0; c.air=false; c.roof=null; c.yaw=ch.axis==='x'?Math.PI/2:0; c.wx=null;
      const p=window.__d.player; p.x=ch.axis==='x'?ch.x1+8:x; p.z=ch.axis==='x'?z:ch.z1+8; p.y=0; p.vx=p.vz=0;
      return JSON.stringify([ch.axis,ch.x0,ch.x1,ch.z0,ch.z1,x,z, C.gnd(x,z)])})()"""))
    for i in range(30):
        pg.wait_for_timeout(500)
        print(ev("(()=>{const c=window.__tc; return JSON.stringify([+c.x.toFixed(1),+c.y.toFixed(1),+c.z.toFixed(1),c.state,!!c.fall])})()"))
session(run, 800, 500, False, 3000)
