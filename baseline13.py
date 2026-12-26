from shot12 import *
with sync_playwright() as pw:
 b,p=start(pw)
 p.evaluate('next(1000)')
 for i in range(12):
  for view in ['face','mid'] if i<6 else ['face']:
   p.evaluate("([id,k])=>{el('person10').value=id;click('follow10');el('cam12').value=k;next(1100)}",[i,view])
   p.locator('#field10').screenshot(path=f'r13/base{i}{view}.jpg',quality=95,timeout=5000) if False else p.screenshot(clip=dict(x=356,y=0,width=884,height=810),path=f'r13/base{i}{view}.jpg',quality=95)
 for j in range(5):
  p.evaluate("i=>{el('cam12').value='follow';el('person10').value=0;click('follow10');next(i)}",1300+j*250)
  p.screenshot(path=f'r13/baseMove{j}.jpg')
 b.close()
