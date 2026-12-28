from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.PROG.unl.bike=true")
    print(ev("JSON.stringify([__d.MOS, __d.TY])"))
    ev("""(()=>{const M=__d.MOS;const p=__d.player;
      // start 14 units back from the platform along lateral axis at road height
      const sx=M.x - M.tx*26, sz=M.z - M.tz*26; p.x=sx;p.z=sz;p.y=__d.TY;p.vy=0;p.air=true; })()""")
    pg.wait_for_timeout(600)
    print('start', ev("JSON.stringify([__d.player.x,__d.player.z,__d.player.y,__d.player.on&&1])"))
    ev("__d.mount()"); pg.wait_for_timeout(300)
    ev("""(()=>{const M=__d.MOS;const p=__d.player;p.yaw=Math.atan2(M.tx,M.tz);__d.bike.yaw=p.yaw;})()""")
    pg.keyboard.down('ArrowUp'); pg.keyboard.down('Shift')
    for i in range(30):
        pg.wait_for_timeout(150)
        s=ev("JSON.stringify([+__d.player.x.toFixed(1),+__d.player.z.toFixed(1),+__d.player.y.toFixed(1),+__d.bike.speed.toFixed(1),+Math.hypot(__d.player.x-__d.MOS.x,__d.player.z-__d.MOS.z).toFixed(1)])")
        print(i,s)
        if ev("__d.player.y")<__d.MOS['top']+1 if False else False: break
    pg.keyboard.up('ArrowUp'); pg.keyboard.up('Shift')
session(run, w=900,h=560, wait=3000)
