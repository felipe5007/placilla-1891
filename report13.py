from pathlib import Path
import csv,json,re
P='Placilla-1891-V0.13-'
def read(f):return json.loads(Path(f+'.json').read_text())
def r(f):return read('r13/'+f)
rows=[dict(perfil=name,**r('gpu-'+k))for k,name in zip(['base','0','1','2','3'],['V0.12','Rendimiento','Equilibrado','Alta calidad','Cinematográfico'])]
with open(P+'mediciones.csv','w',encoding='utf-8-sig',newline='') as fp:
 w=csv.DictWriter(fp,list(dict.fromkeys(k for row in rows for k in row)));w.writeheader();w.writerows(rows)
on=r('0ondays');off=r('0offdays');base=read('r12/0ondays')[:7]
assert len(on)==len(off)==len(base)==7 and all(a['signature']==b['signature']==c['signature']for a,b,c in zip(on,off,base))
cases=[
('Retrato paralelo','comprobado','Seis pares con cámara y luz compartidas. PDF p. 1 y originales independientes en p. 2.'),
('Galería','comprobado','Doce semillas distintas en r13/studio.json. PDF p. 3.'),
('Conversación','parcial','Eusebio y Felipe en pareja. El turno facial se estima por tiempo. El texto definitivo aparece al registrarse el diálogo.'),
('Tres estados','comprobado','Pose13.js aísla alegría, preocupación y fatiga en copias del mismo agente. La lámina 4 muestra preajustes del estudio.'),
('Marcha y carrera','parcial','Fotogramas de estudio y trayecto autónomo. Falta medir el deslizamiento de cada pie sobre una pendiente controlada.'),
('Mobiliario','parcial','Banco y descanso visibles. Persisten posiciones rígidas y apoyos aproximados.'),
('Objetos y transporte','parcial','Taza y cuchara en la muñeca. Entrega contable de siete unidades, sin transferencia continua por falanges.'),
('Vestuario','comprobado','Cuatro siluetas de faena y variantes de superficie. PDF p. 5 y r13/mat*.jpg.'),
('Interior y exterior','parcial','El corte de muros deja ver ambos ámbitos. Falta una entrada continua con contacto en el umbral.'),
('Luz','comprobado','Seis variantes sobre Inés y noche en el campamento. PDF pp. 6 y 7.'),
('Seguimiento','comprobado','Reloj continuo a 16× durante 25 s del vídeo, cambio de plano en la misma entrega.'),
('24 en cuadro','parcial','24 posiciones proyectadas en la vista libre. La prueba no cuenta píxeles visibles tras la oclusión.'),
('Perfiles equivalentes','comprobado','Cuatro guardados con el mismo resumen de estado tras 120 s. Sin contadores de coste ni stats.'),
('Restauración','comprobado','96 perfiles únicos y comparación completa de a.p tras la recuperación.'),
('Rendimiento','comprobado','Cinco corridas con el mismo plano libre, Chromium y SwiftShader. No se ensayó GPU física.')]
tests=[dict(id=chr(65+i),prueba=k,estado=s,evidencia=e)for i,(k,s,e)in enumerate(cases)]
campaign=re.findall(r"\[ (\d), '(help|call|leave)', 4 \]",Path('r13/campaign.log').read_text())
assert len(set(campaign))==15 and Path('r13/regression.log').read_text().strip()=='PASS'
assert r('browser')['equal'] and r('browser')['restored']
data=dict(version='0.13',pruebas=tests,graficos=rows,controlNavegador=r('browser'),gestos=r('pose'),estudio=r('studio'),campaña=campaign,controlV12=base,conDirector=on,sinDirector=off,firmasIguales=7,semana=r('0onfinal')['metrics'],fallos=r('0onfinal')['faults'],colas={k:r('queue-'+k)for k in ('life','story')},reconstruccion=read('r12/recon'),continuidad=read('r12/resume'),hashes=Path('SHA256SUMS').read_text().splitlines())
Path(P+'experimentos.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
def table(rows):return '\n'.join('| '+' | '.join(map(str,row))+' |'for row in rows)
s=Path(P+'informe.md').read_text().split('## Resultados A–O')[0]
s+='## Resultados A–O\n\n| ID | Prueba | Estado | Evidencia y límite |\n|---|---|---|---|\n'+table([list(t.values())for t in tests])
s+='\n\n## Coste por perfil\n\n| Perfil | Cuadros | FPS | Media ms | p95 ms | Llamadas | Triángulos | Animación ms | Envío WebGL ms |\n|---|---|---|---|---|---|---|---|---|\n'
s+=table([[d['perfil'],d['frames'],round(d['fps'],2),round(d['mean'],2),round(d['p95'],1),round(d['calls'],1),round(d['triangles']),round(d['animationMs'],2),round(d['renderMs'],2)]for d in rows])
Path(P+'informe.md').write_text(s+'\n')
