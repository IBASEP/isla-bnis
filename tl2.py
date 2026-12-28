from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    pg.mouse.click(300,300); pg.wait_for_timeout(2000)
    st=lambda: ev("__d.SND.bgWant")
    print('start', st())
    for tod in [1,2,0,1,2]:
        ev("__d.setTod(%d,true)"%tod); pg.wait_for_timeout(500); print('tod',tod, st())
    seq=['musica','isla']*4+['edps','isla','edps','isla','boveda','isla','boveda','historia','isla','historia','url','isla','url','carrera','isla']
    for w in seq:
        ev("__d.warpTo('%s')"%w); pg.wait_for_timeout(1500); ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()"); print(w, st())
session(run, w=900, h=560, wait=3000)
