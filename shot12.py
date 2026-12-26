from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
def start(pw,manual=True,benchmark=False):
 b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':1240,'height':810})
 page.set_default_timeout(100000)
 page.on('pageerror',lambda e:print(e.stack[:550],flush=True))
 if manual:page.add_init_script('''window.queue=new Map();let ix=0;window.requestAnimationFrame=f=>{queue.set(++ix,f);return ix};window.cancelAnimationFrame=i=>queue.delete(i);window.next=t=>{let q=[...queue.values()];queue.clear();for(let f of q)f(t)}''')
 page.goto(Path('Placilla-1891-V0.12'+('-benchmark' if benchmark else '')+'.html').resolve().as_uri())
 page.evaluate("""()=>{window.el=s=>document.getElementById(s);window.click=s=>el(s).click();window.size=n=>{el('size10').value=n;click('reset10')};window.tab=n=>el('view10').value=n;if(!el('atlas'))click('world12')}""")
 return b,page
if __name__=='__main__':
 with sync_playwright() as pw:
  b,p=start(pw)
  for i,cmd in enumerate(['','click("skip10");el("person10").value=42;click("follow10")','click("rain10");tab(2)','click("all10");tab(4)']):
   p.evaluate('()=>{'+cmd+';next('+str(1000+i*250)+')}')
   print(p.evaluate('el("log10").innerText.slice(0,260)'),flush=True)
   p.screenshot(path='/tmp/test%d.jpg'%i)
  b.close()
