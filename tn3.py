from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(1500)
    print(ev("(()=>{const r=__d.road; const a=r[0], b=r[r.length-1]; return JSON.stringify({n:r.length,a,b,d:Math.hypot(a[0]-b[0],a[1]-b[1]), mid:r[Math.floor(r.length/2)]})})()"))
    # walk along the road teleporting, on roadPlat
    ev("__d.player.on=__d.roadPlat; 0")
    n = ev("__d.road.length")
    for i in range(0, n, max(1, n//40)):
        ev("(()=>{const p=__d.road[%d]; __d.player.x=p[0]; __d.player.z=p[1]; __d.player.on=__d.roadPlat; __d.player.y=(__d.roadSample(p[0],p[1])||30)+.05; __d.player.vy=0; })(); 0" % i)
        pg.wait_for_timeout(180)
    print('dbg', ev("JSON.stringify({on:__d.player.on===__d.roadPlat, y:__d.player.y, top:__d.roadPlat.top, lh:__d.roadPlat.lh, air:__d.player.air})"))
    print('mo', ev('__d.getModalOpen()'))
    print('mx', ev("__d.SKYC.mx"), 'unl', ev("JSON.stringify(__d.PROG.unl)"))
    pg.wait_for_timeout(1500)
    print('modal', ev("document.getElementById('mBody').innerText.slice(0,260)"))
session(run, w=640, h=400, wait=2500)
