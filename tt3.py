from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(1000)
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(2500)
    ev("__d.player.x=22; __d.player.z=-16; __d.player.y=39.5; 0")
    ev("__d.tbBegin(); 0")
    for it in range(500):
        st = ev("(()=>{const T=__d.TB; if(!T.on) return null; const h=T.hang; const top=T.n?T.d[T.n-1].z:-10; return [T.n, h?+(h.z-top).toFixed(2):null, T.cool>0]})()")
        if st is None or st[0]>=8: break
        ev('__d.TB.lives=3; 0')
        if st[1] is not None and abs(st[1])<0.5 and not st[2]: ev("__d.tbDrop(); 0"); pg.wait_for_timeout(700)
        else: pg.wait_for_timeout(35)
    # Esc finishes
    pg.keyboard.press('Escape'); pg.wait_for_timeout(1500)
    print('n', ev("__d.TB.n"), 'mode', repr(ev("__d.CRN.mode")), 'modal', ev("document.getElementById('mBody').innerText.slice(0,40).replace(/\\n/g,' ')"))
    ev("__d.closeModal(); 0"); pg.wait_for_timeout(500)
    # place player at base and climb
    ev("__d.player.x=13; __d.player.z=-10; __d.player.y=0; __d.player.ctl=false; 0")
    ev("__d.tbClimbStart(false); 0"); pg.wait_for_timeout(300)
    print('climb mode', ev("__d.CRN.mode"))
    ev("__d.player.y=13; 0"); pg.keyboard.down('KeyW'); pg.wait_for_timeout(1500)
    print('y top', ev("+__d.player.y.toFixed(1)"), 'topY', ev("__d.TB.n*1.9"), 'mode', repr(ev("__d.CRN.mode")))
    pg.wait_for_timeout(1500); pg.keyboard.up('KeyW'); pg.wait_for_timeout(600)
    print('after top: mode', repr(ev("__d.CRN.mode")), 'y', ev("+__d.player.y.toFixed(2)"), 'air', ev("__d.player.air"), 'on', ev("!!__d.player.on"))
    pg.screenshot(path='/tmp/t3_top.png')
    ev("__d.tbClimbStart(true); 0"); pg.wait_for_timeout(200)
    ev("__d.player.y=3; 0"); pg.keyboard.down('KeyS'); pg.wait_for_timeout(2500); pg.keyboard.up('KeyS'); pg.wait_for_timeout(300)
    print('down: mode', repr(ev("__d.CRN.mode")), 'y', ev("+__d.player.y.toFixed(2)"))
    ev("__d.player.x=22; __d.player.z=-16; __d.player.y=39.5; __d.player.ctl=false; 0"); ev("__d.tbAsk(); 0"); pg.wait_for_timeout(1200)
    print('ask modal', ev("document.getElementById('mBody').innerText.slice(0,70).replace(/\\n/g,' ')"))
session(run, w=900, h=560, wait=2500)
