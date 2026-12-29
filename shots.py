# capturas fijas 1920x1080 (mismos puntos siempre): python3 shots.py <prefijo> [vistas]
import sys, math
from tlib2 import session
PRE = sys.argv[1] if len(sys.argv) > 1 else 'x'
ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
VIEWS = {
 'v1_inicio':  dict(a=None, r=0,    yaw=.45, pitch=.98, zoom=1.0, x=0, z=5.5),
 'v2_cresta':  dict(abs=120, r=34.0, face='out', pitch=.62, zoom=.9),
 'v3_abajo':   dict(abs=120, r=34.0, face='out', pitch=-.22, zoom=2.4),
 'v4_horizonte': dict(abs=120, r=34.0, face='out', pitch=.08, zoom=1.5),
 'v5_borde_alto': dict(abs=190, r=33.0, face='in', pitch=.5, zoom=1.3),
}
def run(pg, ev):
    th0 = ev("window.__d.PK.th0")
    for name, v in VIEWS.items():
        if ONLY and name not in ONLY: continue
        if 'abs' not in v: x, z, yaw = v['x'], v['z'], v['yaw']
        else:
            a = math.radians(v['abs']); x, z = math.cos(a) * v['r'], math.sin(a) * v['r']
            yaw = math.atan2(-math.cos(a), -math.sin(a)) if v['face'] == 'out' else math.atan2(math.cos(a), math.sin(a))
        ev("(()=>{const d=window.__d; d.player.x=%f; d.player.z=%f; d.player.y=d.W1.ground(%f,%f)+.05; d.player.air=false; d.cam.yaw=%f; d.cam.pitch=%f; d.cam.zoom=%f; d.cam.px=%f; d.cam.pz=%f;})()" % (x, z, x, z, yaw, v['pitch'], v['zoom'], x, z))
        pg.wait_for_timeout(3500)
        pg.screenshot(path='/tmp/%s_%s.png' % (PRE, name))
    print(ev("(()=>{const r=window.__d.scene.children.length; return r})()"))
session(run, 1920, 1080, False, 5000)
