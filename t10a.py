from tlib2 import session
import json
def run(pg, ev):
    r = ev("""(()=>{const d=window.__d, S=d.scene; const out={n:0,flat:0,rad:[],kinds:{}};
      S.children.forEach(c=>{ if(!c.position) return; const r=Math.hypot(c.position.x,c.position.z); out.n++;
        if(r<31 && Math.abs(c.position.y)<0.01 && c.visible){ out.flat++; const k=(c.type+':'+(c.children?c.children.length:0)); out.kinds[k]=(out.kinds[k]||0)+1; out.rad.push(Math.round(r)); } });
      out.rad.sort((a,b)=>a-b); return {n:out.n,flat:out.flat,radHist:out.rad.reduce((h,r)=>{const b=Math.floor(r/5)*5;h[b]=(h[b]||0)+1;return h},{}),kinds:out.kinds, ISLG: d.PK? d.PK.R-3:null};})()""")
    print(json.dumps(r))
    print(ev("(()=>{const d=window.__d;return JSON.stringify({keys:Object.keys(d).slice(0,80)})})()"))
session(run, 960, 540, False, 3500)
