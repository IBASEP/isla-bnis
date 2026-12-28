from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1500)
    r = ev("""(()=>{const D=window.__d,C=D.CITY,W2=D.W2;const it=[];
      W2.coins.forEach((c,i)=>{ const p=c.p||c.pos||c; it.push({k:'coin',x:c.x!==undefined?c.x:p[0],y:c.y!==undefined?c.y:p[1],z:c.z!==undefined?c.z:p[2]}); });
      C.pows.forEach(p=>it.push({k:'pow',x:p.x,y:p.y,z:p.z}));
      const out=[]; let close=0, inw=0, sample=[];
      for(let i=0;i<it.length;i++){ const a=it[i]; 
        for(let j=i+1;j<it.length;j++){const b=it[j]; if(Math.hypot(a.x-b.x,a.z-b.z)<2.6&&Math.abs(a.y-b.y)<6){close++; if(sample.length<5)sample.push(a.k+'/'+b.k+' @'+a.x.toFixed(0)+','+a.z.toFixed(0));}}
        C.WALLS.forEach(w=>{ if(a.x>w.x0-.3&&a.x<w.x1+.3&&a.z>w.z0-.3&&a.z<w.z1+.3&&a.y<(w.top===undefined?99:w.top)+.6 && (w.y0===undefined||a.y>w.y0)){inw++; if(sample.length<8)sample.push('IN '+a.k+' @'+a.x.toFixed(1)+','+a.y.toFixed(1)+','+a.z.toFixed(1)+' w=['+w.x0+','+w.x1+','+w.z0+','+w.z1+',top '+w.top+']');}});
      }
      return JSON.stringify({n:it.length,coins:W2.coins.length,pows:C.pows.length,close,inw,sample});})()""")
    print(r)
session(run, 900, 560, False, 4500)
