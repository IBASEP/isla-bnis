import sys, json
from playwright.sync_api import sync_playwright
from tlib2 import three
def go(f, ls=None):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        ctx = b.new_context(viewport={'width':900,'height':600}); errs=[]
        if ls: ctx.add_init_script("try{ %s }catch(e){}" % ls)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('PE:'+str(e)[:300])); pg.on('console', lambda m: errs.append('C:'+m.text[:300]) if m.type in('error',) else None)
        pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
        pg.goto('http://localhost:8765/'+f); pg.wait_for_timeout(5000)
        print(f, ls and ls[:60], '->', pg.evaluate("document.body.innerText.slice(0,80).replace(/\\n/g,' ')"))
        print([e for e in errs if '404' not in e][:5]); b.close()

ALL='{"unl":{"depor":true,"moto":true,"ingeniero":true,"musico":true,"motero":true,"cortador":true,"obra":true,"admin":true,"cerrajero":true,"alien":true,"deadpool":true,"casstiko":true,"bike":true,"bobber":true,"ninja":true},"visited":{},"went":{},"disc":{"skin":"%s"}}'
for sk in ['fz','bobber','ninja']:
    go('real.html', "localStorage.setItem('isla-prog', '%s');" % (ALL % sk))
for ch in ['moto','casstiko','alien','deadpool','musico']:
    go('real.html', "localStorage.setItem('isla-prog', '%s'); localStorage.setItem('isla-char','%s');" % (ALL % 'fz', ch))

