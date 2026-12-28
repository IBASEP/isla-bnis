from tlib2 import session
def run(pg, ev):
    ev("window.__d.buildPkHelp()"); pg.wait_for_timeout(600)
    ev("(()=>{const d=window.__d; const p=d.PK.pads[0]; d.player.x=p.x*1.15; d.player.z=p.z*1.15; d.player.y=0; d.cam.yaw=1; })()"); pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/pk.png')
session(run, 900, 560, False, 3500)
