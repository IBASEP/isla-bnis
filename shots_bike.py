# captura fija de la moto (misma cámara siempre)
import sys, math
from tlib2 import session
PRE = sys.argv[1] if len(sys.argv) > 1 else 'x'
def run(pg, ev):
    ev("""(()=>{const d=window.__d, b=d.bike; d.allNuts(); d.closeModal(); const x=-8, z=-8; b.x=x; b.z=z; b.y=d.W1.ground(x,z); b.yaw=1.2; b.speed=0; d.player.x=x+2.2; d.player.z=z+1.2; d.player.y=0; d.player.air=false; d.cam.px=x; d.cam.pz=z; d.cam.yaw=1.2+1.57; d.cam.pitch=.2; d.cam.zoom=.2; })()""")
    pg.wait_for_timeout(3500); pg.screenshot(path='/tmp/%s_moto_a.png' % PRE)
    ev("(()=>{const d=window.__d; d.cam.yaw=-.7; d.cam.pitch=.12; })()"); pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/%s_moto_b.png' % PRE)
session(run, 1920, 1080, False, 5000)
