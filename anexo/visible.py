from pathlib import Path
import subprocess,json,shutil
p=Path('WorldObserver.js')
original=p.read_text()
assert not Path('WorldObserver.orig').exists()
Path('WorldObserver.orig').write_text(original)
try:
 p.write_text(original.replace('r.render(scene,cam);w.costs.render','window.auditScene={r,scene,cam,rig};r.render(scene,cam);w.costs.render'))
 subprocess.run(['node','build.cjs'],check=True)
 import sys
 sys.path.insert(0,'.')
 from shot13 import start,sync_playwright
 with sync_playwright() as pw:
  b,page=start(pw)
  page.evaluate("""()=>{el('cam12').value='';next(1000);window.countPixels=()=>{
 const {r,scene,cam,rig}=auditScene,gl=r.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
 const render=()=>{r.render(scene,cam);const a=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);return new Uint32Array(a.buffer)}
 const ref=render(),diff=()=>{let n=0,a=render();for(let i=0;i<a.length;i++)if(a[i]!==ref[i])n++;return n}
 const control=diff(),pixels={}
 for(let [id,a]of rig.actors)if(a.root.visible){a.root.visible=false;pixels[id]=diff();a.root.visible=true}
 render();return {W,H,control,pixels,visible:Object.values(pixels).filter(n=>n>0).length}
 }}""")
  out={}
  for key,cmd in [('libre',''),('regional','click("go10");next(1100)'),('elevada','next(1200)'),('lateral','next(1300)'),('opuesta','next(1400)')]:
   if key in ['elevada','lateral','opuesta']:
    x,y={'elevada':(0,105),'lateral':(240,-52),'opuesta':(275,0)}[key]
    page.mouse.move(700,350);page.mouse.down();page.mouse.move(700+x,350+y,steps=5);page.mouse.up()
   if cmd:page.evaluate(cmd)
   out[key]=page.evaluate('countPixels()')
   print(key,out[key],flush=True)
   page.screenshot(path='anexo/'+key+'.jpg',quality=94)
  Path('anexo/visibilidad.json').write_text(json.dumps(out,indent=2))
  b.close()
finally:
 Path('WorldObserver.orig').replace(p)
 subprocess.run(['node','build.cjs'],check=True)
 subprocess.run(['sha256sum','-c','SHA256SUMS'],check=True)
