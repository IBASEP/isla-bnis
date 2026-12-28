from tlib import *
import math
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    mx,mz=ev("__d.mailbox.x"),ev("__d.mailbox.z")
    yaw=math.atan2(-mx,-mz)
    px,pz=mx*.78,mz*.78
    ev(f"(()=>{{const p=__d.player;p.x={px};p.z={pz};p.y=0;const c=__d.cam;c.px={px};c.pz={pz};c.yaw={yaw};c.pitch=.35;c.zoom=1.0;}})()")
    pg.wait_for_timeout(2500); pg.screenshot(path='e8-mail.png')
session(run, w=1100,h=650)
