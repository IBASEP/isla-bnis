from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('edps',true)"); pg.wait_for_timeout(2500)
    print(ev("""(()=>{const d=window.__d,A=window.AUTOSOLID,Wd=d.WORLDS.edps; const c=A.collect(Wd).filter(q=>Math.hypot(q.cx-9.4,q.cz+4)<3); return JSON.stringify(c.map(q=>({sx:q.sx,sz:q.sz,sy:q.sy,ty:q.ty,cov:A.covered(Wd,q.cx,q.cz,q.ty)})))+' add='+A.collect(Wd).filter(q=>Math.hypot(q.cx-9.4,q.cz+4)<3&&q.sx>3).map(q=>A.addCircles(Wd,q))+' now='+JSON.stringify(Wd.circles.filter(c=>Math.hypot(c.x-9.4,c.z+4)<5));})()"""))
session(run, 800, 500, False, 3500)
