from tlib import *
def run(pg, ev):
    print(ev("JSON.stringify(__d.W1.plats.map((p,i)=>[i,+p.x.toFixed(1),+p.z.toFixed(1),+p.top.toFixed(1),+Math.hypot(p.x,p.z).toFixed(1)]))"))
    print(ev("JSON.stringify([typeof ISLC==='undefined'])"))
session(run, w=900,h=560)
