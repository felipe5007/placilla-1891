from inspect13 import *
with sync_playwright() as pw:
 b,p=start(pw);prep(p)
 p.evaluate("next(1000);click('digital13');click('freeze13')")
 data={}
 def snap(n,**kw):
  data[n]=p.evaluate("o=>{do13({model:0,view:0,person:0,pose:0,emotion:1,light:0,material:0,...o});next(1200);return [el('name13').innerText,el('status13').innerText,el('note13').innerText]}",kw)
  p.screenshot(path='r13/'+n+'.jpg',quality=96,clip=dict(x=294,y=0,width=946,height=810))
 for i in range(12):
  snap('p%d'%i,person=i)
  if i<6:snap('ab%d'%i,person=i,model=2)
 for i in [3,4,9]:snap('em%d'%i,emotion=i)
 for i in [1,2,3,4,5,6]:snap('lum%d'%i,light=i,person=1)
 for i in [0,1,3,6]:snap('cloth%d'%i,person=i,view=2)
 for i in [1,2,3,4]:snap('mat%d'%i,person=1,view=1,material=i)
 for i in [1,2,4,7]:snap('act%d'%i,person=3,view=1 if i==4 else 2,pose=i)
 json.dump(data,open('r13/studio.json','w'),indent=1,ensure_ascii=False)
 b.close()
