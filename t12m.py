from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(3000)
    ev("(()=>{const C=window.__d.CITY; C.PO.c=1; C.PO.g=[1,1,1,1,1]; C.setEquip(true,true); const p=window.__d.player; p.x=0;p.z=40;p.y=0; window.__ev=[]; ['pointerdown','mousedown','pointermove','mouseup'].forEach(n=>document.addEventListener(n,e=>{ if(e.button===0||n==='pointermove') window.__ev.push(n+':'+e.button+':'+e.buttons+':'+(e.target.tagName)); },true));})()"); pg.wait_for_timeout(600)
    pg.mouse.move(500,300); pg.mouse.down(button='right'); pg.wait_for_timeout(300)
    ev('window.__d.CITY.EQ.cd=0'); pg.mouse.down(button='left'); pg.wait_for_timeout(50)
    print(ev("JSON.stringify(window.__ev.slice(-6))"))
    print('tryFire directo ->', ev("(()=>{const C=window.__d.CITY; C.EQ.cd=0; C.tryFire(); return JSON.stringify([C.EQ.rec, C.prj.filter(p=>p.on).length, C.EQ.on, C.EQ.aim])})()"))
    pg.mouse.up(button='left'); pg.mouse.up(button='right')
session(run, 1000, 640, False, 3500)
