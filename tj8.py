from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("(()=>{window.__pl=[]; const o=AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start=function(){ window.__pl.push(this.buffer?+this.buffer.duration.toFixed(2):0); return o.apply(this,arguments)};})()")
    pg.mouse.click(300,300); pg.wait_for_timeout(2500)
    ev("window.__pl.length=0")
    pg.keyboard.press('Space'); pg.wait_for_timeout(350); pg.keyboard.press('Space'); pg.wait_for_timeout(2000)
    print('after jumps', ev("window.__pl.length"), ev("[__d.player.air]"))
    # recolectar hoja
    ev("window.__pl.length=0; (()=>{const c=__d.W1.coins.find(c=>!c.got); __d.player.x=c.x; __d.player.z=c.z; __d.player.y=c.y-.9;})()"); pg.wait_for_timeout(800)
    print('hoja', ev("window.__pl.length"), ev("__d.getBytes()"))
    ev("window.__pl.length=0; (()=>{const c=__d.commits.find(c=>!c.got); __d.player.x=c.x; __d.player.z=c.z; __d.player.y=(c.y||0);})()"); pg.wait_for_timeout(800)
    print('perno', ev("window.__pl.length"))
    ev("window.__pl.length=0; (()=>{const n=__d.notesList.find(n=>!n.got); __d.player.x=n.x; __d.player.z=n.z; __d.player.y=(n.y||0);})()"); pg.wait_for_timeout(800)
    print('nota', ev("window.__pl.length"))
    ev("window.__pl.length=0; __d.player.y=9; __d.player.air=true; __d.player.x=0; __d.player.z=3"); pg.wait_for_timeout(2500)
    print('fall+land', ev("window.__pl.length"), ev("__d.player.y"))
session(run, w=1000, h=620, wait=3500)
