from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(1000)
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(2500)
    print('gb', ev("__d.TBGB"))
    ev("__d.player.x=22; __d.player.z=-16; __d.player.y=39.5; 0")
    ev("__d.tbBegin(); 0"); pg.wait_for_timeout(800)
    print('mode', ev("__d.CRN.mode"), ev("__d.TB.on"))
    pg.screenshot(path='/tmp/t1_start.png')
    drops=0
    for it in range(900):
        st = ev("(()=>{const T=__d.TB; if(!T.on) return null; const h=T.hang; const top=T.n?T.d[T.n-1].z:-10; return [T.n, h?+(h.z-top).toFixed(2):null, T.lives, T.cool>0]})()")
        if st is None: break
        n, off, lives, cool = st
        ev('__d.TB.lives=3; 0')
        if n>=21: break
        if off is not None and abs(off)<0.5 and not cool:
            ev("__d.tbDrop(); 0"); drops+=1; pg.wait_for_timeout(700)
        else: pg.wait_for_timeout(35)
        if n==6 and not globals().get('s6'):
            globals()['s6']=1; pg.wait_for_timeout(1200); pg.screenshot(path='/tmp/t1_n6.png')
    print('n', ev("__d.TB.n"), 'won', ev("__d.TB.won"), 'lives', ev("__d.TB.lives"), 'drops', drops, 'slabs', ev("__d.TB.slabs.filter(s=>s&&s.visible).length"), 'lift', ev("+__d.TB.lift.toFixed(2)"))
    pg.screenshot(path='/tmp/t1_n24.png')
    pg.screenshot(path='/tmp/t1_n21.png')
    ev("__d.tbFinish('quit'); 0"); pg.wait_for_timeout(1500)
    print('after: mode', ev("__d.CRN.mode"), 'modal', ev("document.getElementById('mBody').innerText.slice(0,160).replace(/\\n/g,' | ')"))
    pg.screenshot(path='/tmp/t1_end.png')
session(run, w=900, h=560, wait=2500)
