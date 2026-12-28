from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.pets.forEach(p=>{if(!p.found) __d.foundPet(p)})")
    pg.mouse.click(300,300); pg.wait_for_timeout(1500); ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()")
    st = lambda: ev("(()=>{const o={}; for(const k in __d.SND.loops){const L=__d.SND.loops[k]; if(L.src) o[k]=+(L.g.gain.value).toFixed(2);} const bg={}; for(const k in __d.SND.bg){const b=__d.SND.bg[k]; if(b.el&&!b.el.paused) bg[k]=+b.el.volume.toFixed(2);} return {loops:o,bg:bg};})()")
    ev("__d.setIdle(16)"); 
    for i in range(14):
        pg.wait_for_timeout(700); print(i, ev("[__d.IDL.gt.toFixed(1), __d.pets.map(p=>p._ax)]"), st()['loops'])
    ev("__d.warpTo('carrera')"); pg.wait_for_timeout(2600); ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()")
    print('carrera idle', st()['bg'])
    ev("__d.RACE.state='run'"); pg.wait_for_timeout(2500); print('carrera run', st()['bg'])
    ev("__d.RACE.state='idle'"); pg.wait_for_timeout(2500); print('carrera idle again', st()['bg'])
    ev("__d.warpTo('musica')"); pg.wait_for_timeout(2600); ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()"); print('musica', st()['bg'])
    ev("__d.mpToggle()"); pg.wait_for_timeout(2500); print('own music playing', ev("__d.MP.st"), st()['bg'])
    ev("__d.mpToggle()"); pg.wait_for_timeout(2500); print('own music paused', ev("__d.MP.st"), st()['bg'])
session(run, w=1000, h=620, wait=3500)
