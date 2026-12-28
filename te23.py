from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.bike=true; delete __d.PROG.unl.motero; __d.warpTo('carrera')"); pg.wait_for_timeout(2500)
    ev("__d.TR.pts=1990")
    ev("(()=>{__d.player.air=true;__d.player.vy=16;__d.player.y+=.5})()"); pg.wait_for_timeout(500)
    ev("__d.doTrick('roll')"); pg.wait_for_timeout(1800)
    pg.wait_for_timeout(2500)
    print('modal', ev("__d.getModal()"), 'motero', ev("!!__d.PROG.unl.motero"), 'pts', ev("__d.TR.pts"))
    pg.screenshot(path='e10-unlock.png')
session(run, w=1000,h=620)
