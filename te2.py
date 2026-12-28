from tlib import *
def run(pg, ev):
    ev("__d.warpTo('edps',true)"); pg.wait_for_timeout(2500)
    print(ev("""JSON.stringify(__d.scene.children.filter(o=>o.visible).map((o,i)=>[i,o.type,o.name||'',o.children.length,+o.position.x.toFixed(0),+o.position.y.toFixed(0),+o.position.z.toFixed(0), o.geometry?o.geometry.type:'']))"""))
    pg.screenshot(path='te2.png')
session(run, w=1100,h=650)
