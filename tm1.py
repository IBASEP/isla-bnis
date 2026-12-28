from tlib3 import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    pg.mouse.click(300,300); pg.wait_for_timeout(1500)
    ev("__d.warpTo('musica')"); pg.wait_for_timeout(2500); ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()")
    ev("__d.showStart()"); pg.wait_for_timeout(3500)
    print('show', ev("[__d.SHOW.on,__d.SHOW.ph,__d.MP.st, __d.stP.hidden]"))
    pg.screenshot(path='/tmp/tm1_stage.png')
    # jugar
    pg.click('#spL .spg'); pg.wait_for_timeout(600)
    pg.screenshot(path='/tmp/tm1_load.png')
    for i in range(40):
        pg.wait_for_timeout(500)
        if ev("__d.RH.st")=='count' or ev("__d.RH.st")=='play': break
    print('state', ev("__d.RH.st"), 'notes', ev("__d.RH.q.length"), 'last', ev("__d.RH.last"))
    print('chart head', ev("JSON.stringify(__d.RH.q.slice(0,16).map(n=>[n.t,n.l]))"))
    pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/tm1_count.png')
    pg.wait_for_timeout(2200)
    # tocar: presionar la tecla justo cuando toca (usa el reloj del juego)
    import time
    t0=time.time(); keys=['KeyU','KeyI','KeyO','KeyP']; shot=False
    while time.time()-t0<28:
        r=ev("(()=>{const t=__d.rhNow(); const n=__d.RH.q.find((n,i)=>i>=__d.RH.lo && !n.s && n.t-t>-.05 && n.t-t<.03); return n? n.l : -1})()")
        if r>=0: pg.keyboard.press(keys[r])
        if not shot and time.time()-t0>6: pg.screenshot(path='/tmp/tm1_play.png'); shot=True
        pg.wait_for_timeout(8)
        if ev("__d.RH.st")!='play': break
    print('score', ev("__d.RH.score"), 'h', ev("__d.RH.h"), 'miss', ev("__d.RH.miss"), 'st', ev("__d.RH.st"))
    pg.screenshot(path='/tmp/tm1_end.png')
session(run, w=1000, h=640, wait=3500)
