from inspect13 import *
import hashlib
root=Path('frames13');root.mkdir(exist_ok=True)
print(hashlib.sha256(Path('Placilla-1891-V0.13.html').read_bytes()).hexdigest(),flush=True)
sections=[
(0,'01   /   RETRATO COMPARADO','Rosa Araya con la misma semilla y la misma luz en las dos versiones.',"click('digital13');do13({model:2,emotion:1})"),
(20,'02   /   RETRATO COMPARADO','El perfil de la nariz, la boca y los párpados cambian con la nueva superficie.',"do13({person:3})"),
(40,'03   /   IDENTIDADES FICTICIAS','La semilla de cada habitante conserva sus proporciones de partida.',"do13({person:1,model:0})"),
(56,'04   /   LUZ DE TARDE','La luz lateral permite examinar el relieve de las mejillas.',"do13({person:6,light:3})"),
(72,'05   /   ENSAYO CONTROLADO','Alegría en el estudio. El ensayo no cambia la memoria del personaje.',"do13({person:0,emotion:3,light:0})"),
(88,'06   /   ENSAYO CONTROLADO','Preocupación. Cambian las cejas y las comisuras de los labios.',"do13({emotion:4})"),
(104,'07   /   ENSAYO CONTROLADO','Cansancio. La inclinación se extiende hacia el cuello y el torso.',"do13({emotion:9})"),
(120,'08   /   VESTUARIO Y MARCHA','Prueba de marcha. El estudio avanza a pasos de 120 ms por muestra.',"do13({emotion:1,pose:1,view:2})"),
(140,'09   /   CARRERA','Prueba de carrera con el mismo sistema de articulaciones.',"do13({person:3,pose:2})"),
(160,'10   /   AGARRE','La muñeca guía el recipiente. Los dedos todavía se flexionan en conjunto.',"do13({pose:4,view:1})"),
(180,'11   /   CAMPAMENTO VIVO   ·   JORNADA 1','Los habitantes actúan de forma autónoma. El contador incluye figuras ocluidas.',"click('leave13');el('cam12').value=''"),
(196,'12   /   SALTO A LAS 08 H 01','Inés Lillo busca agua en la Posta. Su actividad procede de la simulación.',"jump(1);person(1,'mid');click('pause10')"),
(216,'13   /   COCINA   ·   1×','José Farías trabaja en la cocina. El esfuerzo modifica la mirada y los hombros.',"person(6,'mid')"),
(236,'14   /   CONVERSACIÓN AUTÓNOMA   ·   1×','Eusebio y Felipe conversan. Los gestos alternan por turnos aproximados.',"person(3,'pair')"),
(256,'15   /   ATENCIÓN   ·   1×','En el diálogo influyen la confianza y la sensibilidad de cada personaje.',"person(3,'face')"),
(272,'16   /   INTERIOR   ·   1×','Marcos descansa. El corte de los muros permite observar la estancia.',"person(26)"),
(288,'17   /   SALTO A LAS 09 H 20','Eusebio ordena el interior. Persiste la alineación rígida de los ocupantes.',"click('pause10');jump(79);person(3)"),
(304,'18   /   CARGA 2   ·   SEGUIMIENTO CONTINUO   ·   16×','Ricardo Ramos se prepara para salir. La cámara lo acompaña hasta la recepción.',"person(71,'follow');el('speed10').value=16;click('pause10')"),
(324,'19   /   CARGA 2   ·   16×','La descarga exige esperar en Quinta. La cámara conserva el reloj de la partida.',""),
(344,'20   /   CARGA 2   ·   CAMBIO DE PLANO   ·   16×','Antonia Ramos participa en la entrega. El encuentro queda registrado.',"el('cam12').value='pair'"),
(380,'21   /   CARGA 2   ·   16×','El intercambio continúa hasta que termina el compromiso de entrega.',""),
(404,'22   /   QUINTA   ·   PAUSA','Al finalizar la entrega, Ricardo puede retomar otras actividades.',"click('pause10')"),
(420,'23   /   SALTO A LA NOCHE','Rosa duerme en la Posta. El encargo del taller sigue pendiente.',"jump(769);person(0)"),
(440,'24   /   ARCHIVO   ·   SALTO AL CIERRE DE LA SEMANA','Story Atlas permite revisar las historias registradas en la semana de referencia.',"click('sample12')"),
(460,'25   /   C214   ·   HISTORIA EMERGENTE','La carga de Ricardo y Antonia se puede consultar en el registro 214.',"""el('ref12').value=214;click('find12');document.querySelector('[data-link^=C]').click()""")]
if __name__=='__main__':
 with sync_playwright() as pw:
  b,p=start(pw);prep(p);p.on('dialog',lambda d:d.accept())
  steps={a:s for a,_,_,s in sections}
  for i in range(480):
   if i in steps:p.evaluate('()=>{'+steps[i]+'}')
   if i==440:p.wait_for_function("()=>!el('sheet12').hidden",polling=100)
   p.evaluate('x=>next(1000+x*250)',i)
   if i in steps:print(i,p.evaluate('[el("top10").innerText,el("caption12").innerText,el("article12")?.innerText?.slice(0,115)]'),flush=True)
   path=root/('%04d.jpg'%i)
   if i in steps or 120<=i<180 or 196<=i<274 or 304<=i<404 or i<120 and i%4==0:p.screenshot(path=str(path),quality=93)
   else:path.write_bytes((root/('%04d.jpg'%(i-1))).read_bytes())
  b.close()
