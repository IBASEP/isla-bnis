from tlib2 import *
def run(pg, ev):
    pg.wait_for_timeout(1500)
    # cola: dos desbloqueos seguidos
    ev("__d.openModal('<span class=\"tag\">A</span><h2>Primero</h2><button id=\"zz\" data-focus>ok</button>'); 0")
    ev("setTimeout(()=>__d.unlockSuit('moto','x'),50); setTimeout(()=>__d.unlockSuit('musico','y'),80); 0")
    pg.wait_for_timeout(1500)
    print('1:', ev("document.querySelector('#mBody').innerText.slice(0,40)"))
    ev("__d.closeModal(); 0"); pg.wait_for_timeout(1200)
    print('2:', ev("document.querySelector('#mBody').innerText.slice(0,40)"))
    ev("__d.closeModal(); 0"); pg.wait_for_timeout(1200)
    print('3:', ev("document.querySelector('#mBody').innerText.slice(0,40)"))
    ev("__d.closeModal(); 0"); pg.wait_for_timeout(1200)
    print('4 open?', ev("__d.getModalOpen()"))
    # E con foco en un boton
    ev("__d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.mount(); 0"); pg.wait_for_timeout(400)
    ev("document.querySelector('#chBtn, button').focus(); 0")
    print('focus', ev("document.activeElement.tagName+':'+(document.activeElement.innerText||'').slice(0,10)"))
    ev("document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e',bubbles:true})); 0"); pg.wait_for_timeout(500)
    print('dismounted with focus on button:', ev("!__d.player.riding"))
    print('prompt:', ev("document.querySelector('#prompt, .prompt, #promptBtn')?.innerText"), ev("JSON.stringify([__d.player.x-__d.bike.x,__d.player.z-__d.bike.z,__d.player.y-__d.bike.y, __d.bike.world===__d.getW()])"))
    ev("document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e',bubbles:true})); 0"); pg.wait_for_timeout(500)
    print('remounted:', ev("__d.player.riding"))
session(run, w=900, h=600, wait=2500)
