from tlib import *
def run(pg, ev):
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true);__d.PROG.unl.bike=true;__d.refreshLock&&__d.refreshLock()")
    ev("document.getElementById('help').style.display='none'")
    keys = ev("Object.keys(__d.WREG)")
    print(keys)
    for k in keys:
        ev(f"__d.warpTo('{k}',true)"); pg.wait_for_timeout(1800)
        ev("document.getElementById('mClose').click()")
        print(k, ev("JSON.stringify([__d.getW().id, +__d.player.y.toFixed(1), __d.player.x|0, __d.player.z|0])"))
    # night in valley
    ev("__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    ev("document.getElementById('btnTod').click()"); ev("document.getElementById('btnTod').click()"); pg.wait_for_timeout(2500)
    print(ev("JSON.stringify({ow:__d.fau.ow.filter(o=>o.w===__d.getW()&&(o.g||o.m).visible).length, ff:__d.fau.ff.filter(o=>(o.g||o.m||o).visible).length})"))
    pg.screenshot(path='night-valle.png')
session(run)
