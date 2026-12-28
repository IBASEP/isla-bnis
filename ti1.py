from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("(()=>{const d=__d; const i=d.rampAt[0]-5; const p=d.road[i], q=d.road[i+1]; d.PROG.unl.bike=true; const yw=Math.atan2(q[0]-p[0],q[1]-p[1]); d.bike.x=p[0]; d.bike.z=p[1]; d.bike.y=d.roadY[i]+.05; d.bike.yaw=yw; d.player.x=p[0]; d.player.z=p[1]; d.player.y=d.roadY[i]+.05; d.mount();})()")
    pg.keyboard.down('KeyW')
    for k in range(50):
        pg.wait_for_timeout(120)
        print(k, ev("(()=>{const p=__d.player; return [p.air,+p.y.toFixed(2),+p.vy.toFixed(2),+__d.bike.speed.toFixed(1),p.riding, p.jg&&+p.jg.toFixed(2), p.on&&1]})()"))
        if k==12: pg.keyboard.press('Space'); print('--space in air?')
        if k==30: pg.keyboard.press('Space'); print('--space2')
    pg.keyboard.up('KeyW')
session(run, wait=3000)
