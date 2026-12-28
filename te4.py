from tlib import *
def at(pg, ev, w, x, z, yaw, pitch=.5, zoom=1.4, shot=None, wait=1200):
    ev(f"__d.warpTo('{w}',true)") if w else None
    pg.wait_for_timeout(1800)
    ev(f"(()=>{{const p=__d.player;p.x={x};p.z={z};p.y=__d.getW().ground({x},{z});const c=__d.cam;c.px={x};c.pz={z};c.yaw={yaw};c.pitch={pitch};c.zoom={zoom};}})()")
    pg.wait_for_timeout(wait)
    if shot: pg.screenshot(path=shot)
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    at(pg,ev,'url',0,34,0,.35,2.0,'e2-url.png')
    at(pg,ev,'musica',0,34,0,.4,1.5,'e2-music.png')
    at(pg,ev,'boveda',0,30,0,.45,1.9,'e2-vault.png')
    at(pg,ev,'edps',24,0,0,.5,1.8,'e2-crane.png')
session(run, w=1100,h=650)
