from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(3000)
    ev("(()=>{const C=window.__d.CITY; C.PO.c=1; C.PO.g=[1,1,1,1,1]; C.setEquip(true,true); const p=window.__d.player; p.x=0;p.z=6;p.y=0;p.vx=p.vz=0;})()")
    last=None
    for i in range(70):
        pg.wait_for_timeout(200)
        r=ev("(()=>{const b=window.__d.CITY.ib,p=window.__d.player; return JSON.stringify([b.visible, +(b.position.y-p.y).toFixed(2), +Math.hypot(b.position.x-p.x,b.position.z-p.z).toFixed(2)])})()")
        if r!=last and '[true' in r or (last and last.startswith('[true') and r.startswith('[false')): print(i*.2, r)
        last=r
        if i%10==0: print('idle', ev('JSON.stringify([window.__d.CITY.IDLE.t, window.__d.CITY.IDLE.on, window.__d.getModalOpen(), window.__d.getPaused(), window.__d.player.air, window.__d.CITY.EQ.on])'))
session(run, 800, 500, False, 3500)
