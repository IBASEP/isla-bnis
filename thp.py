from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':420,'height':800})
    pg.goto('http://127.0.0.1:8099/panel/'); pg.fill('input[name=u]','bastian'); pg.fill('input[name=p]','CastielEmma999,'); pg.click('button.ok'); pg.wait_for_load_state()
    pg.screenshot(path='pn-resumen.png')
    pg.goto('http://127.0.0.1:8099/panel/?v=ranking'); pg.screenshot(path='pn-ranking.png')
    b.close()
