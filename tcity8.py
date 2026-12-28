from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(200,300); pg.wait_for_timeout(800)
    ev("__d.warpTo('valle')"); pg.wait_for_timeout(3000)
    print('arrive', ev("[__d.player.x,__d.player.y,__d.player.z]"))
    ev("__d.CITY.startMission(0)"); pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/c14.png')
    ev("document.getElementById('chBtn').click()"); pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/c15.png')
session(run, w=390, h=800, mobile=True, wait=3000)
