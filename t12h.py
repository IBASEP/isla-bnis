from tlib2 import session
def run(pg, ev):
    ev("localStorage.setItem('isla-pk-help','1')")
    pg.reload(); pg.wait_for_timeout(4000)
    ev("(()=>{const d=window.__d; ['bbazz','edps','url','boveda'].forEach(k=>d.PROG.visited[k]=true);})()")
    print(ev("JSON.stringify(window.__d.support(-46.1,-5.3,27.3,.45).y)"))
    # jugador sobre el pastelón 30, empujar hacia afuera
    r=ev("""(()=>{const d=window.__d, H=d.W1.plats.filter(p=>p.help), p=H[30], q=H[31]; const dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);
      d.player.x=p.x; d.player.z=p.z; d.player.y=p.lh!==undefined?p.lh:p.top; d.player.air=false; d.player.vx=d.player.vz=0;
      window.__lat=[-dz/L,dx/L]; window.__c=[p.x,p.z]; return JSON.stringify([p.x,p.z,d.player.y])})()""")
    print(r)
    pg.wait_for_timeout(600)
    for i in range(8):
        ev("(()=>{const d=window.__d; d.player.vx=window.__lat[0]*9; d.player.vz=window.__lat[1]*9;})()")
        pg.wait_for_timeout(200)
        print(ev("(()=>{const p=window.__d.player; const l=window.__lat,c=window.__c; return JSON.stringify([+((p.x-c[0])*l[0]+(p.z-c[1])*l[1]).toFixed(2), +p.y.toFixed(2), p.air, +p.x.toFixed(1), +p.z.toFixed(1)])})()"))
    print(ev("(()=>{const p=window.__d.player; const l=window.__lat,c=window.__c; return JSON.stringify([+((p.x-c[0])*l[0]+(p.z-c[1])*l[1]).toFixed(2), +p.y.toFixed(2), p.air])})()"))
session(run, 800, 500, False, 3000)
