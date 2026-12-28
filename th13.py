from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.setChar(0)")
    for w in ['edps','boveda','url','musica','historia','carrera','valle','w1']:
        ev("__d.warpTo('%s')"%w); pg.wait_for_timeout(1700)
        print(w, ev("JSON.stringify({w:__d.getW().id, p:[__d.player.x|0,__d.player.y|0,__d.player.z|0], maps:__d.mapsSeen(), nin:!!__d.PROG.unl.ninja})"))
        pg.screenshot(path='h13-%s.png'%w)
session(run, w=900,h=560, wait=3000)
