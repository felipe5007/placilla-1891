from pathlib import Path
import zipfile
patterns='*.js *.cjs *.md cover.jpg 68904.jpg package*.json index.tpl SHA256SUMS SHA12 pedido13.txt shot12.py shot13.py qa13.py inspect13.py bench13.py baseline13.py compare13.py gallery13.py pdf13.py film13.py video13.py pack13.py report13.py test13.sh clean13.sh HistoricalEvidenceMatrix.csv Placilla-1891-V0.13-*.csv Placilla-1891-V0.13-*.json r12/embedded.gz r12/0ondays.json r12/recon.json r12/contrast.json r12/resume.json r13/* results111/96-0-adaptive-cotidiano-0.gz'
with zipfile.ZipFile('Placilla-1891-V0.13-fuentes.zip','w',8)as z:
 for p in sorted({p for pattern in patterns.split()for p in Path('.').glob(pattern)if p.is_file()and p.name not in ['Test12.js','rescore12.js','browser.log','look.log','pre.log','q.log']}):
  z.write(p)
