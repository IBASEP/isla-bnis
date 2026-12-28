from tlib import *
def run(pg, ev):
    print(ev("(()=>{const d=__d; const i=d.rampAt[0]; return [i, d.road.length, d.roadSolid[i-9], d.roadY[i-9], d.roadY[i], d.TY, d.roadPlat.lh, d.rampAt.join(',')]})()"))
session(run, wait=2500)
