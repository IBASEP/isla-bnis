from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.PROG.unl.bike=true")
    ev("__d.warpTo('valle')"); pg.wait_for_timeout(2500)
    ev("__d.mount()"); pg.wait_for_timeout(300)
    ev("""(()=>{const r=__d.RAMPS[0];const p=__d.player,b=__d.bike;p.x=r.x-Math.sin(r.a)*4;p.z=r.z-Math.cos(r.a)*4;p.y=r.base;p.vy=0;p.yaw=r.a;b.yaw=r.a;b.speed=15;})()""")
    pg.keyboard.down('ArrowUp')
    ok=False
    for i in range(40):
        pg.wait_for_timeout(80)
        u=ev("""(()=>{const r=__d.RAMPS[0],p=__d.player;return [(p.x-r.x)*Math.sin(r.a)+(p.z-r.z)*Math.cos(r.a), p.y-r.base, p.air]})()""")
        print(i,[round(v,1) if not isinstance(v,bool) else v for v in u], ev('+__d.bike.speed.toFixed(1)'), ev("+__d.player.vy.toFixed(1)"))
        if 4<u[0]<10 and not ok:
            pg.keyboard.press('Space'); ok=True; print('JUMP')
        if u[0]>20: break
    pg.keyboard.up('ArrowUp')
session(run, w=900,h=560, wait=3000)
