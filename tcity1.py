from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    ev("__d.warpTo('valle', true)"); pg.wait_for_timeout(3500)
    print('pos', ev("[__d.player.x,__d.player.y,__d.player.z]"))
    pg.screenshot(path='/tmp/c1.png')
    ev("(()=>{__d.cam.pitch=.9;__d.cam.zoom=6;})(); 0"); pg.wait_for_timeout(800)
    pg.screenshot(path='/tmp/c2.png')
    st = ev("({cre:__d.CITY.cre.filter(c=>c.state==='on').length, pads:__d.CITY.PADS.length, bld:__d.CITY.BLD.length, ch:__d.CITY.CH.length, towers:(__d.CITY.TOWERS||[]).length})")
    print(st)
session(run, w=1000, h=600, wait=3000)
