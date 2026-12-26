from shot13 import *
def prep(p):
 p.evaluate("""()=>{window.do13=o=>{for(let [k,v] of Object.entries(o)){let a=el(k+'13');a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}))}};window.person=(id,k='auto')=>{el('person10').value=id;click('follow10');el('cam12').value=k};window.jump=n=>{while(n-->0)click('skip10')};window.quality=i=>{el('quality13').selectedIndex=i;el('quality13').onchange()};window.captureCmd=(c,t)=>{eval(c);next(t);return [el('top10').innerText,el('caption12').innerText,el('note13')?.innerText]}}""")
if __name__=='__main__':
 with sync_playwright() as pw:
  b,p=start(pw);prep(p)
  p.on('console',lambda m:print(m.text[:390],flush=True) if m.type=='error' else None)
  def shot(n,c,t=1000):
   print(n,p.evaluate('([c,t])=>captureCmd(c,t)',[c,t]),flush=True)
   p.screenshot(path=f'r13/{n}.jpg',quality=94)
  shot('all',"el('cam12').value=''")
  shot('hero',"person(0,'face')")
  shot('light',"quality(2);person(0,'face')")
  shot('guest',"quality(1);click('presence12')")
  shot('eyes',"click('eyes13')")
  shot('water',"click('presence12');jump(1);person(1,'mid')")
  shot('pot',"person(6,'mid')")
  shot('rest',"person(26)")
  shot('pair',"person(3,'pair')")
  shot('order',"jump(79);person(3)")
  shot('move',"jump(1);person(71,'follow')")
  shot('work',"jump(4);person(71,'pair')")
  shot('night',"jump(769);person(0)")
  b.close()
