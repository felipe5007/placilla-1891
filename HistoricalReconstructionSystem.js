const urls=["https://www.memoriachilena.gob.cl/602/w3-article-706.html","https://www.memoriachilena.gob.cl/602/w3-article-92983.html","https://www.armada.cl/tradicion-e-historia/principales-acciones-navales/la-guerra-civil-de-1891/batalla-de-placilla-28-de-agosto-de-1891","https://www.academiahistoriamilitar.cl/academia/batalla-de-placilla/","https://www.memoriachilena.gob.cl/archivos2/pdfs/MC0012801.pdf#page=45","https://www.memoriachilena.gob.cl/archivos2/pdfs/MC0012800.pdf#page=4","https://fotografia.surdoc.cl/index.php/system/files/library_file/273_0.pdf#page=9","https://www.conaf.cl/parque_nacionales/reserva-nacional-lago-penuelas/","https://www.bibliotecanacionaldigital.gob.cl/bnd/632/w3-article-339781.html","https://www.memoriachilena.gob.cl/602/w3-article-95540.html","https://www.memoriachilena.gob.cl/602/w3-article-96272.html","https://www.memoriachilena.gob.cl/602/w3-article-132409.html","https://www.memoriachilena.gob.cl/602/w3-article-93943.html","https://www.memoriachilena.gob.cl/602/w3-article-99792.html"]
export const classes=['A · Documentado','B · Reconstrucción fundamentada','C · Interpretación plausible','D · Ficción declarada','E · Pendiente']
const bn='Biblioteca Nacional de Chile · Memoria Chilena'
export const sources=[
 ['La Guerra Civil de 1891',bn,'s. f.','Síntesis','El conflicto involucró al tejido social. Existen lecturas políticas, sociales y económicas diversas.','No permite deducir lealtades individuales.'],
 ['Concón y Placilla',bn,'s. f.','Artículo','La victoria del Congreso en Placilla fue decisiva. El artículo contrapone las miradas de Ismael Valdés Vergara y Víctor José Arellano.','Se leyó la síntesis. Los dos relatos completos quedan por cotejar.'],
 ['Batalla de Placilla · 28 de agosto de 1891','Armada de Chile','s. f.','Reseña institucional','Las alturas de Placilla formaron una barrera a la marcha hacia Santiago. Se menciona el corte de la vía férrea en Las Cucharas.','Relato militar. No sitúa los hogares representados.'],
 ['Batalla de Placilla','Academia de Historia Militar de Chile','s. f.','Reseña institucional','El 28 de agosto las posiciones gobiernistas dominaban el valle de Peñuelas. El relato describe el ataque y la retirada.','No se usan comentarios del público ni se trasladan posiciones tácticas al mapa.'],
 ['MC0012801 · casas patronales',bn,'sin verificar','Extracto indexado · PDF p. 45','La discusión sobre los cambios del campo menciona adobe, tejas y corredores de haciendas.','No se verificó portada ni texto completo. No documenta una posta local.'],
 ['MC0012800 · raciones',bn,'sin verificar','Extracto indexado · PDF p. 4','Describe harina tostada y porotos cocidos entre trabajadores, con variaciones entre peones e inquilinos.','No se pudo abrir el PDF completo. Los lotes y tiempos son decisiones del modelo.'],
 ['Colecciones del Museo Histórico Nacional · 273_0','Museo Histórico Nacional · SURDOC','sin verificar','Extracto indexado · PDF p. 9','El texto sobre la zona central describe mantas y ponchos lisos o listados en registros visuales.','No se abrió el PDF completo. El corte, los colores y los usuarios son interpretativos.'],
 ['Reserva Nacional Lago Peñuelas','CONAF','actual · s. f.','Ficha de flora','Bosque mixto con quillay, peumo y otras especies, además de matorrales y plantaciones.','Descripción moderna. No demuestra la extensión ni las especies de 1891.'],
 ['Plano de Placilla, batalla del 28 de agosto de 1891','F. Garnham y L. S. Fitau · Biblioteca Nacional Digital','sin cotejar','Referencia cartográfica indexada','El registro atribuye el levantamiento a Garnham y Fitau.','No se accedió al plano. Fecha de edición, norte, escala, precisión y deformaciones pendientes.'],
 ['Diccionario de chilenismos (1875)',bn,'obra de 1875','Artículo sobre Zorobabel Rodríguez','La iniciativa de Rodríguez tuvo una orientación normativa discutida por sus contemporáneos.','No autoriza a tratar un registro como habla universal. Ningún parlamento es una cita.'],
 ['Inquilinaje',bn,'s. f.','Artículo','Las haciendas combinaron formas diversas de acceso a la tierra y obligaciones laborales.','Proceso de larga duración. No permite asignar un contrato a los habitantes.'],
 ['Campesinos con carreta de bueyes en la Quinta Normal, siglo 19','Félix Leblanc · Biblioteca Nacional · MC0069857','entre 1865 y 1896','Ficha fotográfica','El catálogo identifica una carreta de bueyes y campesinos en Santiago.','Sólo ficha, sin examen del original. El carro manual es una adaptación distinta.'],
 ['Santiago con Valparaíso',bn,'s. f.','Artículo','El transporte en carretas de bueyes era vulnerable a las inundaciones a comienzos del siglo XIX.','No permite transferir velocidades ni distancias a fines de siglo.'],
 ['Sanidad militar en el campamento de Antofagasta, 1879',bn,'álbum de 1909','Ficha de lámina · p. 95','La nota identifica personal de ambulancia de Valparaíso.','Otra guerra y otro lugar. No prueba uniforme, puesto ni procedimiento en Placilla.']
].map(([title,author,date,type,excerpt,limit],i)=>({id:'F'+(i+1),title,author,date,type,url:urls[i],excerpt,limit,rights:[11,13].includes(i)?'La ficha indica patrimonio cultural común. Sólo enlace.':'Sin permiso de reproducción verificado. Síntesis propia y enlace.',confidence:i===8?'Pendiente':i>=4&&i<=6?'Limitada al extracto':'Alta para el contenido de la ficha o artículo, sin extrapolación',checked:'2026-12-20'}))
export const evidence=[
 ['Chile a fines del XIX','A',[1],'La guerra dividió a las instituciones y alcanzó a la sociedad civil.'],
 ['Guerra Civil','A',[1,2],'Partidarios del Ejecutivo y del Congreso se enfrentaron en 1891. La explicación de sus causas permanece abierta a interpretaciones.'],
 ['Placilla · 28 de agosto','A',[2,3,4],'Tras Concón, el triunfo congresista en Placilla decidió la contienda.'],
 ['Vida cotidiana · fogón','B',[6],'Porotos cocidos. Seis porciones por tanda y dos medidas de agua son parámetros experimentales.'],
 ['Sociedad y trabajo','B',[11,6],'Jornadas y responsabilidades diversas. Se evita asignar una condición legal según el oficio.'],
 ['Paisaje de Peñuelas','B',[3,4,8],'Relieve y matorral de referencia. La vegetación se inspira en analogías modernas.'],
 ['Arquitectura · casa','C',[5],'Muros de tierra, madera, tejas, corredor y estancia compartida. Planta y mobiliario de diseño propio.'],
 ['Vestimenta · manta','B',[7],'Manta listada sobre el esqueleto original. El paño y sus tintes son una hipótesis.'],
 ['Documentos · plano','E',[9],'El mapa del motor es esquemático. No se ha georreferenciado la zona.'],
 ['Testimonios y lengua','A',[2,10],'Hay voces contrapuestas en las fuentes. Los diálogos del juego se escribieron para personajes ficticios.'],
 ['Consecuencias humanas','B',[2,14],'Pérdidas y atención a otras personas. La asistencia civil del simulador es una interpretación.'],
 ['Patrimonio y memoria','A',[12,14],'La fotografía y la lámina de otras localidades son referencias de archivo. Se enlazan sin reproducirlas.'],
 ['Camino y transporte','C',[12,13],'Carro de mano experimental. La referencia documenta tracción animal, sin equivalencia mecánica.'],
 ['Rostros y conversaciones','D',[10,11],'Personajes ficticios. Oficios, palabras, decisiones y recuerdos pertenecen a la simulación.'],
 ['Estaciones y caminos','D',[3,4,9],'Cuatro centros ficticios a 32 o 45,25 m. No representan una escala regional real.'],
 ['Herramientas y vasijas','C',[5,6],'Olla, toneles, cajas, bancos y útiles se representan con materiales y dimensiones aproximados.'],
 ['Delantales y bolsos','C',[7,14],'Variantes de trabajo sin atribución a una unidad ni a una persona documentada.'],
 ['Clima y horarios','D',[8,13],'Los ciclos de luz y lluvia son experimentales. No se reconstruyó el tiempo del día de la batalla.']
].map(([name,level,refs,note],i)=>({key:i+1,name,level,refs:refs.map(x=>'F'+x),note}))
for(const f of sources)f.items=evidence.filter(e=>e.refs.includes(f.id)).map(e=>e.key)
export function audit(lines){
 const flags=[]
 for(const e of evidence)if(!e.refs.length||e.refs.some(k=>!sources.find(f=>f.id===k))||!'ABCDE'.includes(e.level))flags.push(e.name)
 for(const line of lines)if(/smartphone|internet|camión diésel|plástico|nylon|pol[ié]ster|antibiótico|microondas|selfie|celular|whatsapp|okey|súper bien/i.test(line))flags.push(line)
 return flags
}
export function wardrobe(j){return ({Porte:'Manta listada · arcilla',Huerta:'Manta listada · añil',Taller:'Pechera de trabajo',Registro:'Bolso de documentos',Cuidados:'Delantal claro',Cocina:'Delantal de faena'})[j.day.job]}
