from tlib import *
import json
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    # recoge 3 hojas y 1 perno y 1 nota
    for k in (1,2,3):
        ev("(()=>{const c=__d.W1.coins[__d.W1.coins.length-%d]; __d.player.x=c.x; __d.player.z=c.z; __d.player.y=Math.max(0,c.y-.9);})()"%k); pg.wait_for_timeout(250)
    ev("(()=>{const c=__d.commits[0]; __d.player.x=c.x; __d.player.z=c.z; __d.player.y=0;})()"); pg.wait_for_timeout(500)
    ev("(()=>{const n=__d.notesList.find(n=>n.w===__d.W1); if(n){__d.player.x=n.x;__d.player.z=n.z;__d.player.y=n.y-1}})()"); pg.wait_for_timeout(500)
    print('antes', ev("__d.getBytes()"), ev("document.getElementById('starN').textContent"), ev("document.getElementById('notesN').textContent"))
    pg.wait_for_timeout(2200)
    print('ls', ev("localStorage.getItem('isla-coll')"))
    pg.reload(); pg.wait_for_timeout(3500)
    print('despues', ev("__d.getBytes()"), ev("document.getElementById('starN').textContent"), ev("document.getElementById('notesN').textContent"), ev("document.getElementById('bytesN').textContent"))
session(run, wait=3000)
