from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.setChar(0)")
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(1700)
    ev("(()=>{__d.player.x=24;__d.player.z=-13.4;__d.player.y=__d.getW().ground(24,-13.4);__d.player.yaw=0;__d.cam.yaw=Math.PI*.8;__d.cam.zoom=1.2;__d.cam.pitch=.5;__d.cam.px=24;__d.cam.pz=-13.4})()")
    pg.wait_for_timeout(600)
    print('prompt', ev("document.querySelector('#prompt, #promptBtn, .prompt')?document.querySelector('#prompt, #promptBtn, .prompt').textContent:'?'"))
    pg.keyboard.press('e'); pg.keyboard.down('w')
    for i in range(18):
        pg.wait_for_timeout(700)
        print(i, ev("JSON.stringify([__d.player.x.toFixed(1),__d.player.y.toFixed(1),__d.player.z.toFixed(1),__d.CRN.mode])"))
        if i in (3,8): pg.screenshot(path='h16-climb%d.png'%i)
    pg.keyboard.up('w'); pg.screenshot(path='h16-top.png')
    print('mode',ev('JSON.stringify([__d.CRN.mode,__d.player.ctl,__d.player.y.toFixed(1)])'))
    ev('(()=>{__d.cam.zoom=1.6;__d.cam.pitch=.5})()'); pg.wait_for_timeout(500); pg.screenshot(path='h16-deck.png')
    # caminar por la pluma: hacia +x (jib)
    ev('(()=>{__d.cam.yaw=Math.PI*.5})()'); pg.keyboard.down('w')
    for i in range(8):
        pg.wait_for_timeout(500); print('jib',ev('JSON.stringify([__d.player.x.toFixed(1),__d.player.y.toFixed(1),__d.player.z.toFixed(1)])'))
    pg.keyboard.up('w'); pg.screenshot(path='h16-jib.png')
session(run, w=900,h=560, wait=3000)
