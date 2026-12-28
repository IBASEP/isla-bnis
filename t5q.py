from tlib2 import session
def run(pg, ev):
    r = ev("""(()=>{const D=window.__d,it=[];
      const pos=o=>{ if(!o) return null; if(o.x!==undefined&&o.z!==undefined) return [o.x,o.y===undefined?0:o.y,o.z]; if(o.g&&o.g.position) return [o.g.position.x,o.g.position.y,o.g.position.z]; if(o.m&&o.m.position) return [o.m.position.x,o.m.position.y,o.m.position.z]; if(o.mesh&&o.mesh.position) return [o.mesh.position.x,o.mesh.position.y,o.mesh.position.z]; return null;};
      D.W1.coins.forEach(c=>{const p=pos(c); if(p) it.push(['coin',...p]);});
      (Array.isArray(D.commits)?D.commits:[]).forEach(c=>{const p=pos(c); if(p) it.push(['commit',...p]);});
      (Array.isArray(D.allNuts)?D.allNuts:[]).forEach(c=>{const p=pos(c); if(p) it.push(['nut',...p]);});
      const out=[]; const circ=[]; D.W1.circles.forEach(cc=>{ it.forEach(a=>{ if(Math.hypot(a[1]-cc.x,a[3]-cc.z)<cc.r+0.2 && (cc.yt===undefined||a[2]<cc.yt+0.5)) circ.push(a[0]+' in circle @'+a[1].toFixed(1)+','+a[2].toFixed(1)+','+a[3].toFixed(1)+' r='+cc.r.toFixed(1)); }); }); out.push(...circ); for(let i=0;i<it.length;i++)for(let j=i+1;j<it.length;j++){const a=it[i],b=it[j]; if(Math.hypot(a[1]-b[1],a[3]-b[3])<2.4&&Math.abs(a[2]-b[2])<2.4) out.push(a[0]+'/'+b[0]+' @'+a[1].toFixed(1)+','+a[2].toFixed(1)+','+a[3].toFixed(1));}
      return JSON.stringify({n:it.length,kinds:{coin:it.filter(x=>x[0]=='coin').length,commit:it.filter(x=>x[0]=='commit').length,nut:it.filter(x=>x[0]=='nut').length},pairs:out});})()""")
    print(r)
session(run, 900, 560, False, 4000)
