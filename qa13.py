from inspect13 import *
import gzip,hashlib,tempfile
with sync_playwright() as pw,tempfile.TemporaryDirectory() as d:
 b,p=start(pw);prep(p);errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 def save(name):
  with p.expect_download() as dl:p.evaluate("click('save10')")
  path=d+'/'+name+'.gz';dl.value.save_as(path)
  return json.load(gzip.open(path))
 def digest(a):
  return hashlib.sha256(json.dumps(a,sort_keys=True).encode()).hexdigest()
 p.evaluate("click('pause10');next(1000)")
 save('start')
 def restore(name):
  p.evaluate("el('out10').textContent=''")
  p.locator('#file10').set_input_files(d+'/'+name+'.gz')
  p.wait_for_function("()=>el('out10').textContent.includes('recuperado')",polling=80)
 rows=[]
 for i in range(4):
  restore('start')
  p.evaluate("i=>{quality(i);jump(2);person(1,'face');next(1100);next(1200)}",i)
  a=save('prof'+str(i));print(list(a)[:28],flush=True)
  for k in ['costs','stats']:a.pop(k,None)
  rows.append(digest(a))
 restore('prof3')
 a=save('again')
 print(str(a['jobs'][0].keys()),flush=True)
 def profiles(obj):return [j['a']['p'] for j in obj['jobs']]
 ids=profiles(a)
 out=dict(identities=len(ids),unique=len(set(map(digest,ids))),profiles=rows,equal=len(set(rows))==1,restored=ids==profiles(json.load(gzip.open(d+'/prof3.gz'))),errors=errors)
 print(out,flush=True);json.dump(out,open('r13/browser.json','w'),indent=2)
 b.close()
