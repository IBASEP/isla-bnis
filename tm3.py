from tlib3 import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    pg.touchscreen.tap(200,300); pg.wait_for_timeout(1500)
    ev("__d.warpTo('musica')"); pg.wait_for_timeout(2500); ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()")
    ev("__d.showStart()"); pg.wait_for_timeout(3500)
    pg.screenshot(path='/tmp/tm3_stage.png')
    print('rows', ev("[...document.querySelectorAll('#spL li')].map(l=>l.innerText.replace(/\\n/g,' | '))"))
    pg.tap('#spL .spr'); pg.wait_for_timeout(1200); pg.screenshot(path='/tmp/tm3_rec.png')
    print('rec', ev("document.querySelector('#mBody').innerText.replace(/\\n/g,' | ').slice(0,200)"))
    pg.tap('#rhPlay'); pg.wait_for_timeout(500)
    for i in range(40):
        pg.wait_for_timeout(500)
        if ev("__d.RH.st")=='play': break
    pg.wait_for_timeout(2600); 
    # toques en pads
    for l in [0,1,2,3,0,1]:
        pg.tap('#rhPads button[data-l="%d"]'%l); pg.wait_for_timeout(120)
    pg.screenshot(path='/tmp/tm3_play.png')
    print('score', ev("__d.RH.score"), ev("__d.RH.st"))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(600)
    print('after esc', ev("[__d.RH.on, __d.SHOW.on, __d.MP.st, document.body.className]"))
    pg.screenshot(path='/tmp/tm3_after.png')
session(run, w=420, h=800, mobile=True, wait=3500)
