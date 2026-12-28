from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(4000)
    # spacing audit
    print('pows', ev("(()=>{const P=window.__d.CITY.pows.filter(p=>p.on);let m=1e9;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)m=Math.min(m,Math.hypot(P[i].x-P[j].x,P[i].z-P[j].z));return [P.length,+m.toFixed(1)]})()"))
    print('items', ev("(()=>{const I=window.__d.CITY.items||[];const A=I.filter(q=>q.on!==false);let m=1e9;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++)m=Math.min(m,Math.hypot(A[i].x-A[j].x,A[i].z-A[j].z));return [A.length,+m.toFixed(1)]})()"))
    w0=ev("JSON.stringify(window.__d.CITY.pows.filter(p=>p.on).map(p=>[Math.round(p.x),Math.round(p.z)]))")
    # powerup wave
    ev("window.__d.CITY.ST.pw=0")
    pg.wait_for_timeout(500)
    print('powWave', ev("(()=>{const C=window.__d.CITY; return [C.ST.fx&&Object.keys(C.ST.fx).length]})()"))
    # porotera equip + aim
    ev("(()=>{const C=window.__d.CITY; C.PO.g=[1,1,1,1,1]; C.PO.c=1; try{C.setEquip(true)}catch(e){console.error(e)}})()")
    pg.wait_for_timeout(800)
    pg.mouse.move(450,300); pg.mouse.down(button='right'); pg.wait_for_timeout(600)
    print('aim', ev("[window.__d.CITY.EQ.on, window.__d.CITY.EQ.aim, getComputedStyle(document.getElementById('xhair')||document.body).display]"))
    pg.screenshot(path='/tmp/aim.png')
    pg.mouse.down(button='left'); pg.mouse.up(button='left'); pg.wait_for_timeout(400)
    pg.mouse.up(button='right')
    print('after', ev("[window.__d.CITY.EQ.aim, window.__d.CITY.PO.c]"))
    # idle sequence
    ev("window.__d.setIdle(12)"); 
    for k in range(3):
        pg.wait_for_timeout(1700); pg.screenshot(path='/tmp/idl%d.png'%k)
session(run, 900, 600, False, 3000)
