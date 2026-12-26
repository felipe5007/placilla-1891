from film13 import sections
import subprocess
sections=[x[:3] for x in sections]+[(480,'','')]
f=['pad=1240:912:0:0:0x102326']
for (a,label,caption),(b,_,_) in zip(sections,sections[1:]):
 for x,y,t,sz,c in [(22,825,label,18,'0x95dcc5'),(22,860,caption,20,'0xffedcf'),(942,825,'V0.13    /    4 muestras por segundo',14,'0xe4be88')]:
  f.append(f"drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='{t}':fontsize={sz}:fontcolor={c}:x={x}:y={y}:enable='between(n,{a},{b-1})'")
f.append('fps=24')
subprocess.run(['ffmpeg','-v','error','-y','-framerate','4','-i','frames13/%04d.jpg','-vf',','.join(f),'-threads','3','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','Placilla-1891-V0.13-demo-cinematografica.mp4'],check=True)
