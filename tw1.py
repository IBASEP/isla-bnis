from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(2500)
    # fabricar torre de 40 ductos
    ev("(()=>{const T=__d.TB; for(let i=0;i<40;i++){const d=__d.tbGet(); d.st='stack'; d.on=true; d.x=9.7; d.z=-10; d.y=__d.TBGB+i*1.9+.95; d.g.rotation.set(0,0,0); __d.tbSync(d); T.d.push(d);} T.n=T.d.length; __d.tbBuild(__d.tbTopY()-__d.TBGB); })(); 0")
    print('top', ev("__d.tbTopY()"), 'floors', ev("__d.TB.fl.filter(f=>f&&f.g.visible).length"))
    # caminar: subir por escaleras base hasta fl3 y luego a pisos nuevos
    ev("__d.player.x=3.2; __d.player.z=-1.6; __d.player.y=__d.TBGB; __d.cam.yaw=0; 0")
    pg.screenshot(path='/tmp/w1_a.png')
    # teleport al piso 0 (arriba de fl3) y verificar plats
    for j in range(5):
        top = ev("__d.TB.fl[%d].top"%j)
        ev("(()=>{const p=__d.player; p.x=-6; p.z=-6; p.y=%f+1; p.air=true; p.vy=0; p.vx=p.vz=0;})(); 0"%top)
        pg.wait_for_timeout(700)
        print('floor',j,'top',top,'player y',ev("+__d.player.y.toFixed(2)"),'air',ev("__d.player.air"))
    # escalera: caminar sobre los escalones del piso 1 (ascender -z)
    ev("(()=>{const p=__d.player; const t=__d.TB.fl[0].top; p.x=-3.2; p.z=-1.2; p.y=t+.2; p.air=false; })(); 0")
    pg.screenshot(path='/tmp/w1_b.png')
    # trepar la torre a media altura
    ev("(()=>{const p=__d.player; p.x=8; p.z=-10; p.y=__d.TB.fl[1].top+.1; p.air=false; p.vy=0;})(); 0"); pg.wait_for_timeout(500)
    print('y', ev("+__d.player.y.toFixed(2)"))
    ev("__d.tbClimbStart(false, __d.player.y); 0"); pg.wait_for_timeout(300)
    print('mode', ev("__d.CRN.mode"), 'y', ev("+__d.player.y.toFixed(2)"))
    pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(600); y1=ev("+__d.player.y.toFixed(2)"); pg.keyboard.up('ArrowUp')
    pg.keyboard.down('Shift'); pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(600); y2=ev("+__d.player.y.toFixed(2)"); pg.keyboard.up('ArrowUp'); pg.keyboard.up('Shift')
    print('normal', y1, 'shift', y2)
    pg.screenshot(path='/tmp/w1_c.png')
    pg.keyboard.press('Space'); pg.wait_for_timeout(1200)
    print('after jump mode', ev("__d.CRN.mode"), 'air', ev("__d.player.air"), 'x', ev("+__d.player.x.toFixed(1)"), 'y', ev("+__d.player.y.toFixed(1)"))
    pg.screenshot(path='/tmp/w1_d.png')
session(run, w=900, h=560, wait=2500)
