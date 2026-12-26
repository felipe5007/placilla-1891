from playwright.sync_api import sync_playwright
import shot12,shot13,json,csv
with sync_playwright() as pw:
 for label,engine,lens in [('base',shot12,'')]+[(str(i),shot13,'') for i in range(4)]:
  b,p=engine.start(pw,False,True)
  if lens!=None:p.evaluate('v=>el("cam12").value=v',lens)
  if label!="base":p.evaluate("i=>{let a=el('quality13');a.selectedIndex=i;a.onchange()}",int(label))
  p.wait_for_function("()=>el('score10').textContent.includes('FPS')",timeout=180000)
  for ext in ['json','csv']:
   with p.expect_download() as dl:p.evaluate("k=>click(k+'10')",ext)
   dl.value.save_as('r13/gpu-'+label+'.'+ext)
  d=json.load(open('r13/gpu-'+label+'.json'))
  assert d['size']==96 and d['duration']>=12000 and d['warmup']>=3000
  print(label,d['fps'],d['frames'],d['gpu'],flush=True)
  b.close()
