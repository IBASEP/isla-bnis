from tlib import *
import json
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.bike=true"); ev("__d.warpTo('carrera')"); pg.wait_for_timeout(2500)
    print('world', ev("__d.getW().id"), 'riding', ev("__d.player.riding"), 'pts', ev("JSON.stringify(__d.WT.pts.length)"), ev("JSON.stringify(__d.WT.gates)"))
    print('trickPad hidden', ev("document.getElementById('trickPad').hidden"))
    pg.screenshot(path='e9-track.png')
    # trick success
    ev("localStorage.setItem('isla-tricks','0'); __d.TR.pts=0")
    ev("(()=>{__d.player.air=true;__d.player.vy=16;__d.player.y+=.5})()"); pg.wait_for_timeout(600)
    ev("__d.doTrick('roll')"); pg.wait_for_timeout(1800)
    print('cur/done', ev("JSON.stringify([__d.TR.cur,__d.TR.done])"))
    pg.wait_for_timeout(2500)
    print('pts after clean trick', ev("__d.TR.pts"))
    # crash
    ev("__d.TR.pts=1000"); ev("(()=>{__d.player.air=true;__d.player.vy=16;__d.player.y+=.5})()"); pg.wait_for_timeout(300)
    ev("__d.doTrick('spin')"); pg.wait_for_timeout(2500)
    print('pts after crash', ev("__d.TR.pts"), 'riding', ev("__d.player.riding"), 'crash', ev("__d.TR.crash"))
    pg.screenshot(path='e9-crash.png')
    pg.wait_for_timeout(2500)
    # portal list
    print(ev("JSON.stringify(__d.WT.portals||[])").__str__()[:300])
    # race: teleport through gates
    # race simulation: mount, cross start, teleport through gates
    ev("__d.mount()"); pg.wait_for_timeout(300)
    print('riding', ev("__d.player.riding"), ev("JSON.stringify(__d.RACE.state)"))
    ev("(()=>{const p=__d.WT.pts[__d.WT.iS];__d.player.x=p[0];__d.player.z=p[1]})()"); pg.wait_for_timeout(2500)
    pg.wait_for_timeout(4000); print('state', ev("__d.RACE.state"))
    for g in range(len(json.loads(ev("JSON.stringify(__d.WT.gates)")))):
        ev(f"(()=>{{const p=__d.WT.pts[__d.WT.gates[__d.RACE.gate]];__d.player.x=p[0];__d.player.z=p[1]}})()"); pg.wait_for_timeout(900)
    print('gate', ev('__d.RACE.gate'))
    print('state end', ev("__d.RACE.state"), ev("__d.getModal()"))
    pg.screenshot(path='e9-finish.png')
session(run, w=1100,h=650, wait=3500)
