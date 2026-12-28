from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.PROG.unl.bobber=true; __d.PROG.unl.ninja=true")
    pg.mouse.click(300,300); pg.wait_for_timeout(2500)
    st = lambda: ev("(()=>{const o={}; for(const k in __d.SND.loops){const L=__d.SND.loops[k]; if(L.src) o[k]=+(L.g.gain.value).toFixed(2);} return {loops:o, want:__d.SND.bgWant, cnt:__d.SND.cnt, base:__d.SND.base};})()")
    print('start', st())
    for tod in [1,2,0]:
        ev("__d.setTod(%d,true)"%tod); pg.wait_for_timeout(700); print('tod',tod, st())
    # walking => pasos
    ev("window.__n=0; const o=__d.sfx; ")
    pg.keyboard.down('KeyW'); pg.wait_for_timeout(1000); print('walk', st()); pg.keyboard.up('KeyW')
    ev("(()=>{const d=__d; d.bike.x=d.player.x;d.bike.z=d.player.z;d.bike.y=d.player.y;d.bike.world=d.getW();d.mount();})()"); pg.wait_for_timeout(900); print('mounted', st())
    pg.keyboard.down('KeyW'); pg.wait_for_timeout(1800); print('riding', st()); pg.keyboard.up('KeyW'); pg.wait_for_timeout(1200)
    ev("__d.JET.has=true; __d.setJet(true)"); pg.wait_for_timeout(800); print('jet+bike', st())
    ev("__d.setJet(false,true); __d.dismount()"); pg.wait_for_timeout(800)
    for w in ['historia','historia','valle','isla','carrera','musica','musica','musica','musica','musica','edps','edps','boveda','url']:
        ev("__d.warpTo('%s')"%w); pg.wait_for_timeout(2300); ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()")
        r=st(); print(w, r['want'], r['cnt'])
session(run, w=1000, h=620, wait=3500)
