from tlib import *
import base64
def run(pg, ev):
    data = ev("__d.qrCanvas(520).toDataURL('image/png')")
    open('qr_game.png','wb').write(base64.b64decode(data.split(',')[1]))
    ev("__d.showClue()") if False else None
    # open the modal through interact
    ev("__d.warpTo('url',true)"); pg.wait_for_timeout(2500)
    ev("(()=>{const p=__d.player;p.x=0;p.z=16;p.y=0})()"); pg.wait_for_timeout(600)
    print(ev("document.getElementById('prompt').hidden+'|'+document.getElementById('prompt').textContent"))
    ev("document.getElementById('prompt').click()"); pg.wait_for_timeout(600)
    pg.screenshot(path='qr-modal.png')
    ev("document.getElementById('mClose').click()"); pg.wait_for_timeout(300)
    ev("document.querySelectorAll('.hud').forEach(h=>h.style.display='none');__d.cam.pitch=1.3;__d.cam.zoom=1.4"); pg.wait_for_timeout(800)
    pg.screenshot(path='qr-floor.png')
session(run, w=900, h=700)
