from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("['bbazz','url','edps','sobre','boveda'].forEach(k=>__d.PROG.visited[k]=true)")
    ev("__d.contactModal && __d.contactModal()"); pg.wait_for_timeout(600); pg.screenshot(path='i14-contact.png')
    # enviar vacio
    pg.click('#cfS'); pg.wait_for_timeout(300); pg.screenshot(path='i14-contact-err.png')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    # lugares
    ev("document.getElementById('btnPlaces') && document.getElementById('btnPlaces').click()"); pg.wait_for_timeout(500)
    print(ev("Array.from(document.querySelectorAll('button')).filter(b=>/Lugares/i.test(b.textContent)).map(b=>b.id).join(',')"))
session(run, wait=3000)
