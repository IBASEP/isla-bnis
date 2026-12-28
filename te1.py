from tlib2 import *
def run(pg, ev):
    pg.wait_for_timeout(1500)
    ev("__d.PROG.unl.bike=true; __d.mount(); 0"); pg.wait_for_timeout(800)
    print('riding', ev("__d.player.riding"), 'modal', ev("__d.getModalOpen()"), 'paused', ev("__d.getPaused()"), 'warp', ev("__d.player.warp"), 'ctl', ev("__d.player.ctl"), 'jet', ev("__d.JET?__d.JET.on:'x'") )
    ev("document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'ControlLeft',key:'Control',bubbles:true,ctrlKey:true})); 0"); pg.wait_for_timeout(200)
    print('RV.t', ev("__d.RV.t"))
    # dismount and remount flow
    ev("document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e',bubbles:true})); 0"); pg.wait_for_timeout(500)
    print('after E riding', ev("__d.player.riding"), ev("JSON.stringify([__d.player.x-__d.bike.x,__d.player.z-__d.bike.z,__d.player.y-__d.bike.y])"), ev("document.querySelector('#prompt, .prompt')?.innerText"))
    pg.wait_for_timeout(600)
    ev("document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e',bubbles:true})); 0"); pg.wait_for_timeout(500)
    print('after 2nd E riding', ev("__d.player.riding"))
session(run, w=900, h=600, wait=2500)
