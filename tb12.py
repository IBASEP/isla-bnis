import pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width':800,'height':480}).new_page(); pg.on('pageerror', lambda e: print('ERR', e))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4000); ev=pg.evaluate
    ev("document.getElementById('help')&&(document.getElementById('help').style.display='none')")
    ev("['bbazz','url','edps','boveda'].forEach(k=>__d.PROG.visited[k]=true); __d.PROG.unl.bike=true; __d.refreshLock()")
    for w,(x,z) in {'musica':(0,5),'edps':(0,-8),'url':(0,16),'boveda':(0,12)}.items():
        ev(f"__d.warpTo('{w}', true)"); pg.wait_for_timeout(2200)
        ev(f"(()=>{{const p=__d.player;if(p.riding)__d.dismount();p.x={x};p.z={z};p.y=__d.getW().ground(p.x,p.z);p.vx=p.vz=0;}})()"); pg.wait_for_timeout(900)
        print(w,'prompt:', ev("(()=>{const b=document.querySelector('#interact, #prompt, .prompt, [id*=rompt]');return b?b.id+':'+b.innerText+':'+b.hidden:'none'})()"), ev("(()=>{const e=[...document.querySelectorAll('button')].find(b=>b.innerText.includes('E')&&!b.hidden&&b.offsetParent);return e?e.innerText:''})()"))
        pg.keyboard.press('e'); pg.wait_for_timeout(700)
        print('  modal:', ev("!document.getElementById('modal').hidden"), ev("document.getElementById('mBody').innerText.slice(0,70).replace(/\\n/g,' | ')"))
        if w=='musica':
            ev("document.querySelector('#mBody [data-i]').click()"); pg.wait_for_timeout(1200); print('  playing', ev("document.querySelector('#mBody [data-i]').textContent"))
            pg.screenshot(path='tj-juke.png')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
        if w=='edps': pg.screenshot(path='tj-edps.png')
    b.close()
