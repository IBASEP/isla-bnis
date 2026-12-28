from tlib2 import session
def run(pg, ev):
    print(ev("JSON.stringify(window.__d.PK.pads.map((p,i)=>[i,+p.x.toFixed(1),+p.z.toFixed(1),+p.top.toFixed(1),+(p.r||0).toFixed(1),+Math.hypot(p.x,p.z).toFixed(1), p.mv?1:0, p.blink?1:0, p.hz?1:0]))"))
    print(ev("JSON.stringify({R:window.__d.PK.R,SHU:window.__d.SHU&&[window.__d.SHU.x,window.__d.SHU.z,window.__d.SHU.y],MOS:window.__d.MOS&&[window.__d.MOS.x,window.__d.MOS.z,window.__d.MOS.r], bike:[window.__d.bike.x,window.__d.bike.z,window.__d.bike.y], pe:window.__d.PK.pads.length})"))
session(run, 700, 400, False, 2500)
