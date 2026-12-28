from tlib2 import session
def run(pg, ev):
    ev("window.__d.SND.on=true;window.__s6dbg=1")
    r = ev("""(()=>{ try{ const out=[]; const S=window.S6; 
      Object.keys(S).forEach(k=>{ if(k==='press')return; try{ S[k](1.2,true); }catch(e){ out.push(k+' ERR '+e.message);} });
      ['url','edps','boveda','sobre','bbazz','__hist','x'].forEach(i=>{ try{S.press(i);}catch(e){out.push(i+' ERR '+e.message);} });
      return 'ctx='+(window.__d.ac()&&window.__d.ac().state)+' '+out.join('\\n'); }catch(e){ return 'FAIL '+e.message; } })()""")
    print(r)
session(run, 900, 560, False, 3500)
