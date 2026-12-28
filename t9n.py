from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('historia',false)"); pg.wait_for_timeout(4500)
    pg.screenshot(path='/tmp/f1.png')
    ev("(()=>{const d=window.__d;d.player.x=-14;d.player.z=48;d.player.y=d.WH.ground(-14,48);d.cam.yaw=1.9;d.cam.zoom=1.2;d.cam.pitch=.3})()"); pg.wait_for_timeout(2000); pg.screenshot(path='/tmp/f2.png')
session(run, 1000, 640, False, 3500)
