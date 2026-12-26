from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from PIL import Image
import json
for f,n in [('B','Sans-Bold'),('R','Sans'),('T','Serif')]:fm.registerFont(TTFont(f,'/usr/share/fonts/truetype/dejavu/DejaVu'+n+'.ttf'))
D=json.load(open('r13/studio.json'))
c=Canvas('Placilla-1891-V0.13-comparativa.pdf',pagesize=(960,680));c.setTitle('Placilla 1891   /   Comparativa visual V0.12 y V0.13')
def text(x,y,s,size=11,font='R',col='#f5eddc'):
 c.setFillColor(HexColor(col));c.setFont(font,size);c.drawString(x,y,s)
def page(title,sub,items,cols,rows,note):
 n=c.getPageNumber();c.setFillColor(HexColor('#12272b'));c.rect(0,0,960,680,fill=1,stroke=0)
 text(30,650,'PLACILLA    /    1891      +      CUADERNO VISUAL                                       V0.12   —   V0.13',10,'B','#e3b571')
 text(893,650,'%02d'%n,12,'B','#e3b571');text(30,607,title,29,'T');text(31,584,sub,12)
 w=912/cols;h=520/rows
 for k,(f,l) in enumerate(items):
  x=30+k%cols*w;y=571-h*(1+k//cols);path='r13/'+f+'.jpg'
  W,H=Image.open(path).size;s=min((w-12)/W,(h-28)/H)
  c.drawImage(path,x+(w-12-s*W)/2,y+23,width=s*W,height=s*H)
  text(x+(w-12-s*W)/2,y+7,l,10,'B','#a8d8ca')
 text(30,24,note,11,'R','#edc789');c.showPage()
def names(k,ids):return [(k+str(i),D[k+str(i)][0]) for i in ids]
page('Seis retratos en paralelo','A la izquierda, el modelo anterior. A la derecha, el nuevo. Cada pareja comparte semilla, cámara y luz de estudio.',names('ab',range(6)),3,2,'El estudio vuelve a representar ambas mallas. Las capturas de los dos ejecutables independientes están en la página siguiente.')
page('La cámara dentro del mundo','Jornada 1, 08 h. Mismo escenario y personaje. El cambio de encuadre y luz forma parte de la comparación.',[(k+str(i)+'face',v+'   /   '+D['p'+str(i)][0])for i in (0,3)for k,v in [('base','V0.12'),('new','V0.13')]],2,2,'La cámara se acerca más en V0.13. El encuadre puede perder parte del sombrero y del torso.')
page('Doce identidades persistentes','Habitantes ficticios del registro 0 al 11. Se mantuvieron la expresión neutra y el ángulo de observación.',names('p',range(12)),4,3,'Se distinguen cabello, mandíbula y nariz. El contorno de los ojos y el acabado de la piel todavía se repiten.')
page('Rosa Araya   /   expresión y postura','Pruebas visuales controladas sobre una misma identidad. El estado de la partida permanece en pausa.',[('p0','Neutral'),('em3','Alegría'),('em4','Preocupación'),('em9','Cansancio')],2,2,'El cansancio inclina la cabeza hasta perder parte de la cara. La cámara fija permite ver ese defecto.')
page('Vestuario y apoyo','La forma de las prendas responde a la ocupación. Los colores y los cortes son interpretaciones de diseño.',names('cloth',[0,1,3,6])+[('act1','Marcha'),('act2','Carrera'),('act4','Recipiente'),('act7','Apoyo en banco')],4,2,'La tela sigue el cuerpo. Persisten cruces de mangas y pecheras. El agarre carece de presión y contacto por falange.')
page('Inés Lillo   /   prueba de iluminación','Se conserva la geometría en los seis casos. Cambian la intensidad, la posición y el color de las luces.',list(zip(['lum'+str(i) for i in range(1,7)],['Amanecer','Mediodía','Atardecer','Noche','Cubierto','Lluvia'])),3,2,'El estudio aísla la luz. El clima dinámico y la precipitación se calculan en el mundo.')
page('Una jornada en cuatro planos','Capturas del mundo autónomo, con los controles y los subtítulos originales del simulador.',[('all','08 h 00   /   24 en cuadro'),('pot','08 h 01   /   Cocina'),('rest','08 h 01   /   Reposo'),('night','22 h 14   /   Descanso nocturno')],2,2,'El contador proyecta posiciones. No certifica que los 24 cuerpos se vean completos. En interiores persisten filas rígidas.')
page('La entrega de Ricardo y Antonia','Semilla 0. La cámara sigue a Ricardo Ramos en Quinta y cambia de posición para incluir a Antonia.',[('move','09 h 21   /   Carga 2'),('work','09 h 25   /   Recepción')],2,1,'El inventario registra la entrega. El carro está ligado a la carga, pero falta una transferencia continua de mano a mano.')
c.save()
