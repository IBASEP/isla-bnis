from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    ev("document.getElementById('places').hidden=false"); pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/d1.png')
    ev("document.querySelectorAll('#places .plh')[1].click()"); pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/d2.png')
    print('groups', ev("[...document.querySelectorAll('#places .plg')].map(g=>g.querySelector('.plh').textContent+':'+g.querySelectorAll('button:not([hidden])').length+(g.hidden?' H':''))"))
    # unlock rules
    print('unl0', ev("[__d.PROG.unl.deadpool,__d.PROG.unl.casstiko]"))
    ev("__d.discMark('mg_music')"); pg.wait_for_timeout(1500)
    print('after music', ev("[__d.PROG.unl.deadpool,__d.PROG.unl.casstiko]"), ev("document.querySelector('#mBody').innerText.slice(0,120)"))
    ev("__d.closeModal()")
    for k in ['mg_race','mg_tower','mg_url','mg_vault']:
        ev("__d.discMark('%s')"%k)
    print('before city', ev("__d.PROG.unl.casstiko"))
    ev("__d.warpTo('valle',true)"); pg.wait_for_timeout(2500)
    ev("__d.CITY.startMission(1)"); ev("(()=>{__d.CITY.cre.filter(c=>c.state==='on').slice(0,8).forEach(c=>__d.CITY.popCre(c,'t'));})(); 0"); pg.wait_for_timeout(1500)
    print('after city', ev("[__d.PROG.unl.casstiko, Object.keys(__d.CITY.ST.done)]"))
session(run, w=900, h=700, wait=2500)
