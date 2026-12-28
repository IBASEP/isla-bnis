from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('boveda',true)"); pg.wait_for_timeout(2500)
    ev("(()=>{const d=window.__d; d.player.x=0; d.player.z=-17.4; d.player.y=0; d.cam.yaw=Math.PI; })()"); pg.wait_for_timeout(1200)
    pg.screenshot(path='/tmp/v0.png')
    ev("window.__d.vaultStart&&window.__d.vaultStart()"); pg.wait_for_timeout(1800)
    pg.screenshot(path='/tmp/v1.png'); print(ev("window.__d.VLT.st+' '+window.__d.cam.pitch+' '+window.__d.cam.zoom"))
session(run, 900, 560, False, 3500)
