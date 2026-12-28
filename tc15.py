from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    print('valle hidden at start:', ev("document.querySelector('#places [data-id=valle]').hidden"))
    ev("window.__mx=0;setInterval(()=>{window.__mx=Math.max(window.__mx,__d.player.y)},16)")
    def meas(hold):
        ev("window.__mx=0"); pg.keyboard.down('Space'); pg.wait_for_timeout(hold); pg.keyboard.up('Space'); pg.wait_for_timeout(1500); return ev("window.__mx")
    print('tap', round(meas(60),2)); print('hold', round(meas(700),2))
    # double jump
    ev("window.__mx=0"); pg.keyboard.down('Space'); pg.wait_for_timeout(120); pg.keyboard.up('Space'); pg.wait_for_timeout(150); pg.keyboard.down('Space'); pg.wait_for_timeout(500); pg.keyboard.up('Space')
    pg.wait_for_timeout(1200); print('double', round(ev("window.__mx"),2))
    # run speed
    ev("(()=>{__d.player.x=0;__d.player.z=0})()"); pg.keyboard.down('w'); pg.keyboard.down('Shift'); pg.wait_for_timeout(1200)
    print('speed', ev("__d.player.sp")); pg.keyboard.up('w'); pg.keyboard.up('Shift')
session(run)
