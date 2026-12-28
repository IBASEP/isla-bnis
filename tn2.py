from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(1500)
    # sound panel
    ev("document.getElementById('btnMute').click(); 0"); pg.wait_for_timeout(300)
    print('panel', ev("(()=>{const p=document.getElementById('sndPanel'); return p? (p.hidden+'|'+getComputedStyle(p).display+'|'+p.innerText.replace(/\\n/g,' / ')):'none'})()"))
    pg.screenshot(path='/tmp/n2_panel.png')
    ev("document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true})); 0")
    # modal lock
    ev("__d.openModal('<h2>Prueba</h2><div class=\"mrow\"><button class=\"btn pri\" id=\"tBtn\" type=\"button\">Ok</button></div>', r=>{ window.__c=0; r.querySelector('#tBtn').addEventListener('click',()=>{window.__c++}); }); 0")
    pg.wait_for_timeout(150)
    pg.evaluate("document.getElementById('tBtn').click()")  # programmatic click bypass? dispatch real
    box = pg.evaluate("(()=>{const r=document.getElementById('tBtn').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]})()")
    pg.mouse.click(box[0], box[1]); pg.wait_for_timeout(200)
    c1 = ev("window.__c"); 
    pg.wait_for_timeout(900); pg.mouse.click(box[0], box[1]); pg.wait_for_timeout(200)
    print('modal clicks early(prog counts 1):', c1, 'after:', ev("window.__c"))
    # ctrl rrum
    ev("0")
    ev("__d.closeModal(); 0")
    # ctrl rrum
    ev("__d.player.riding=true; 0"); pg.keyboard.press('Control'); pg.wait_for_timeout(300)
    print('rrum RV.t', ev('__d.RV.t'), 'cool', ev('__d.RV.cool>0'))
    pg.screenshot(path='/tmp/n2_rrum.png')
    print('keys', ev("Object.keys(__d).join(',')")[:600])
session(run, w=900, h=560, wait=2500)
