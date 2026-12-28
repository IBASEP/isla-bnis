from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    ev("__d.warpTo('valle', true)"); pg.wait_for_timeout(3000)
    ev("""(()=>{const C=__d.CITY; const pd=C.PADS.find((p,i)=>p.y===0&&p.vy<35&&C.BLD.some(b=>!b.enter&&Math.abs(b.cz-p.z)<.01&&(p.x-b.x1>3&&p.x-b.x1<3.5))); const p=__d.player; p.x=pd.x; p.z=pd.z; p.y=0; p.air=false; p.vx=p.vz=0; __d.cam.yaw=Math.PI/2;})(); 0""")
    pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(2000); pg.keyboard.up('ArrowUp'); pg.wait_for_timeout(5000)
    print('roof', ev("[__d.player.x,__d.player.y,__d.player.air]"))
    # tower chain: pad1
    t = ev("(()=>{const C=__d.CITY; const t=C.TOWERS[0]; const ps=C.PADS.filter(p=>Math.hypot(p.x-t.x,p.z-t.z)<30); return [t.x,t.z,t.top, ps.map(p=>[p.x,p.z,p.y,Math.round(p.vy)])]})()")
    print('tower', t)
    # cross
    ev("__d.CITY.startMission(10)")
    ev("(()=>{const p=__d.player; p.x=-60; p.z=0; p.y=6; p.air=true; p.vy=0;})(); 0"); pg.wait_for_timeout(200)
    ev("(()=>{const p=__d.player; p.x=-60; p.z=8; p.y=0.2; p.air=true; p.vy=-3;})(); 0"); pg.wait_for_timeout(1500)
    print('cross', ev("[__d.CITY.ST.cur, Object.keys(__d.CITY.ST.done), [...__d.CITY.crossSet]]"))
session(run, w=1000, h=600, wait=3000)
