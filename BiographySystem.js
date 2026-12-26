import {biography} from './PersistentIdentitySystem'
const lives =
  `Rosa Araya|Placilla|costurera|mantiene el hogar con su hermana|remendaba ropa para los vecinos
Inés Lillo|Valparaíso|auxiliar sanitaria|cuida de su padre|aprendió a preparar vendajes
Tomás Vera|Quillota|hortelano|comparte casa con dos primos|llevaba hortalizas al mercado
Eusebio Soto|San Felipe|arriero|tiene una hija|conducía mulas por los valles
Mateo Rojas|Limache|carpintero|vive con su madre|reparaba carros de madera
Anselmo Peña|Santiago|tipógrafo|comparte pieza con un hermano|componía avisos en una imprenta
José Farías|Talca|molinero|sostiene a dos hijos|pesaba sacos de trigo
Rafael Núñez|La Serena|zapatero|vive con su esposa|reparaba botas en un taller
Manuel Lagos|Valparaíso|estibador|ayuda a una tía|descargaba bultos en el puerto
Arturo Mena|Santiago|escribiente|tiene dos hermanas|llevaba libros de cuentas
Pedro Díaz|Lota|minero|envía dinero a su madre|trabajaba en el carbón
Luis Correa|Curicó|tonelero|tiene un hijo|ajustaba los aros de las cubas
Benito Silva|Rancagua|herrero|vive con sus abuelos|forjaba herrajes
Ramón Salas|Los Andes|peón de vía|vive con un primo|asentaba durmientes
Simón Toro|Casablanca|viñatero|sostiene a su familia|podaba las parras
Felipe Orellana|Melipilla|panadero|vive con su tío|encendía el horno antes del alba
Lucas Osorio|San Fernando|jornalero|mantiene a un hermano|ayudaba en las cosechas
Nicolás Robles|Valparaíso|velero|tiene dos hijos|cosía velas de lona
Andrés Leiva|Concepción|agrimensor|vive con su esposa|medía deslindes
Vicente Tapia|Chillán|talabartero|ayuda a sus padres|reparaba monturas
Julián Pino|Copiapó|carretero|vive con su hermano|movía mineral en carretas
Gregorio Reyes|Placilla|puestero|cuida a un sobrino|revisaba cercos y bebederos
Daniel Sáez|Quilpué|dependiente|vive con sus padres|ordenaba mercadería
Esteban Ovalle|San Antonio|pescador|tiene una hija|reparaba redes junto al mar`.split(
    '\n',
  )
export function profile(j) {
  let [name, origin, job, family, story] = (lives[j.id]??biography(j.id,j.a.p)).split('|'),
    seed = j.a.p.seed,
    r = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    build = (s) =>
      Object.fromEntries(
        s.split(' ').map((k) => [k, +(0.1 + 0.8 * r()).toFixed(3)]),
      )
  let traits = build(
      'sociabilidad empatía prudencia curiosidad responsabilidad paciencia perseverancia impulsividad cooperación autonomía confianza sensibilidad incertidumbre flexibilidad familiaridad',
    ),
    temp = build(
      'intensidad rapidez recuperación sensibilidad tolerancia estabilidad inquietud activación',
    ),
    values = build(
      'deber solidaridad autonomía lealtad prudencia honestidad compañerismo familia',
    )
  const local = origin === 'Placilla',
    care = /cuida|sostiene|mantiene|hij|ayuda|envía/.test(family),
    manual = /peón|estibador|molinero|carretero|arriero|dependiente/.test(job)
  let bio = {
    id: j.id,
    fiction: true,
    name,
    age: j.a.p.age,
    origin,
    job,
    family,
    story,
    role: j.role,
    education: [1, 5, 9, 18].includes(j.id)
      ? 'lectura y escritura'
      : 'aprendizaje práctico',
    condition: [9, 18].includes(j.id) ? 'profesional' : 'hogar trabajador',
    local,
    care,
    manual,
  }
  let motives = {
    Agua: 0.3 + values.prudencia * 0.3,
    Reposo: 0.3 + values.familia * (care ? 0.7 : 0.2),
    Conversar: (traits.sociabilidad + values.compañerismo + values.lealtad) / 3,
    Explorar: (traits.autonomía + values.autonomía) / 2,
    Auxilio: j.id === 1 || (j.id>=24&&job.includes("sanitari")) ? 1 : values.solidaridad,
    Revisión: values.deber,
    Suministros: manual ? 0.95 : traits.responsabilidad,
  }
  return { bio, traits, temp, values, motives }
}
