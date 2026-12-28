from tlib import *
def run(pg, ev):
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("document.getElementById('help').style.display='none';document.querySelectorAll('.hud').forEach(h=>h.style.display='none');document.getElementById('btnReset').style.display='none'")
    ev("__d.showSlide()"); pg.wait_for_timeout(800)
    for k in range(3): ev("document.getElementById('mClose').click()"); pg.wait_for_timeout(300)
    print(ev("JSON.stringify({A:__d.SL.A,len:__d.SL.len,on:__d.SL.on})"))
    ev("__d.cam.zoom=2.6;__d.cam.pitch=.75;__d.cam.yaw=.4;(()=>{const p=__d.player;p.x=0;p.z=0;p.y=0;})()"); pg.wait_for_timeout(1500)
    pg.screenshot(path='slide-over.png')
    ev("(()=>{const p=__d.player,A=__d.SL.A;p.x=A[0];p.z=A[2];p.y=A[1];p.air=false;})()")
    for k in range(10):
        pg.wait_for_timeout(1200)
        print(ev("JSON.stringify({s:+__d.SL.s.toFixed(1),y:+__d.player.y.toFixed(1),r:+Math.hypot(__d.player.x,__d.player.z).toFixed(1),riding:__d.SL.riding})"))
        if k==3: pg.screenshot(path='slide-mid.png')
session(run)
