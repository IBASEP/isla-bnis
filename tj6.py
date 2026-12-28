from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.PROG.unl.bobber=true; __d.PROG.unl.ninja=true")
    pg.mouse.click(300,300); pg.wait_for_timeout(2500)
    st = lambda: ev("(()=>{const o={}; for(const k in __d.SND.loops){const L=__d.SND.loops[k]; if(L.src) o[k]=+(L.g.gain.value).toFixed(2);} const bg={}; for(const k in __d.SND.bg){const b=__d.SND.bg[k]; if(b.el&&!b.el.paused) bg[k]=+b.el.volume.toFixed(2);} return {loops:o,bg:bg,on:__d.SND.on,muted:__d.SNDM.on};})()")
    print('start', st())
    # caminar
    pg.keyboard.down('KeyW'); pg.wait_for_timeout(900); print('walk', st()); pg.keyboard.up('KeyW'); pg.wait_for_timeout(900)
    print('idle', st())
    # moto
    ev("(()=>{const d=__d; d.bike.x=d.player.x;d.bike.z=d.player.z;d.bike.y=d.player.y;d.bike.world=d.getW();d.mount();})()"); pg.wait_for_timeout(900); print('mounted still', st())
    pg.keyboard.down('KeyW'); pg.wait_for_timeout(1800); print('riding', st()); pg.keyboard.up('KeyW'); pg.wait_for_timeout(1500)
    # jetpack + moto
    ev("__d.JET.has=true; __d.setJet(true)"); pg.wait_for_timeout(800); print('jet+bike', st())
    pg.keyboard.down('Space'); pg.wait_for_timeout(700); print('jet thrust', st()); pg.keyboard.up('Space')
    ev("__d.setJet(false,true); __d.dismount()"); pg.wait_for_timeout(1500)
    # mute
    pg.click('#btnMute'); pg.wait_for_timeout(500); print('muted', st())
    pg.click('#btnMute'); pg.wait_for_timeout(500)
    # mapas
    for w in ['historia','valle','carrera','musica','edps','boveda','url']:
        ev("__d.warpTo('%s')"%w); pg.wait_for_timeout(2600); ev("document.querySelector('#mOk')&&document.querySelector('#mOk').click()")
        print(w, ev("__d.SND.bgWant"), st()['bg'] if False else st()['bg'])
    # musica propia
    ev("__d.warpTo('musica')"); pg.wait_for_timeout(2500); print('musica bg', st()['bg'])
    ev("__d.AUD? 0:0")
session(run, w=1000, h=620, wait=3500)
