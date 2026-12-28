from tlib2 import session
def run(pg, ev):
    r=ev("""(()=>{const D=window.__d,WH=D.WH,e=WH.at(WH.L-4),de=WH.dirAt(WH.pts.length-1),fx=Math.sin(de),fz=Math.cos(de);
      const out=['e='+e.x.toFixed(1)+','+e.z.toFixed(1)+' f='+fx.toFixed(2)+','+fz.toFixed(2)];
      WH.grp.children.forEach(o=>{const p=o.position; const dx=p.x-e.x,dz=p.z-e.z; const a=dx*fx+dz*fz, l=dx*fz-dz*fx; if(a>-30&&a<70&&Math.abs(l)<50) out.push(o.type+' fwd='+a.toFixed(1)+' lat='+l.toFixed(1)+' ch='+o.children.length);});
      out.push('circles:'); (WH.circles||[]).forEach(c=>{const dx=c.x-e.x,dz=c.z-e.z; const a=dx*fx+dz*fz,l=dx*fz-dz*fx; if(a>-30&&a<70&&Math.abs(l)<50) out.push(' c fwd='+a.toFixed(1)+' lat='+l.toFixed(1)+' r='+c.r)});
      return out.join('\\n');})()""")
    print(r)
session(run, 900, 560, False, 3000)
