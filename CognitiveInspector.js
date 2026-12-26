import {encodeSnapshot,decodeSnapshot} from './SnapshotCodec'
import { keys } from './DecisionSystem'
import { pos, dist } from './PerceptionSystem'
const phases = {
  queue: 'En fila',
  idle: 'Disponible',
  approach: 'En camino',
  orient: 'Orientación',
  meeting: 'Encuentro',
  use: 'En uso',
  lower: 'Depositando',
  carry: 'Traslado',
  raise: 'Levantándose',
  recover: 'Recuperación',
  depart: 'Retirada',
}
const pct = (n) => Math.round(n * 100),
  xy = (p) => (p ? p.map((x) => x.toFixed(1)).join(', ') : '—')
export function inspector(c, panel, chosen) {
  const get = (k) => panel.querySelector('#' + k),
    current = () => c.jobs[chosen()]
  get('readout').innerHTML =
    `<div id="meters"></div><div id="thought"></div><details open><summary>Alternativas · utilidad neta</summary><div id="scores"></div></details>
 <details><summary>Experimentos</summary>
 <div id="needs">${keys.map((k) => '<button data-need="' + k + '">↑ ' + k + '</button>').join(' ')}</div>
 <button id="thirst">Sed colectiva</button> <button id="rock">Bloquear ruta</button> <button id="clear">Despejar</button>
 <select id="resource">${c.stations
   .filter((s) => ![3, 4].includes(s.id))
   .map((s) => '<option value="' + s.id + '">' + s.name + '</option>')
   .join('')}</select>
 <button id="disable">Retirar</button> <button id="enable">Activar</button> <button id="extra">Añadir agua norte</button>
 <button id="help">Pedir ayuda</button> <button id="smoke">Humo</button> <button id="fog">Niebla</button> <button id="sun">Cambiar luz</button>
 <p id="note"></p></details>
 <details><summary>Percepción y conocimiento</summary><div id="sight"></div></details>
 <details><summary>Decision Timeline · 32 entradas</summary><div id="timeline"></div></details>
 <button id="saveAI">Guardar</button> <button id="loadAI">Recuperar</button> <span id="savedAI"></span>`
  for (let k of ['saveAI', 'loadAI', 'savedAI'])
    panel.querySelector('#cstats').before(get(k))
  get('needs').onclick = (e) => {
    let key = e.target.dataset.need
    if (key) current().n[key] = 1
  }
  get('thirst').onclick = () => c.jobs.forEach((j) => (j.n.sed = 1))
  get('rock').onclick = () => {
    const j = current(),
      p = pos(j)
    let q = j.path.find((x) => dist(x, p) > 1.6) || j.dest
    if (!q) {
      get('note').textContent = 'Selecciona un agente en camino'
      return
    }
    const k = Math.min(0.75, 1.5 / dist(p, q)),
      u = p.map((x, i) => x + (q[i] - x) * k)
    get('note').textContent = c.block(u) ? 'Caja en ' + xy(u) : 'Lugar ocupado'
  }
  get('clear').onclick = () => c.block(null)
  for (let name of ['disable', 'enable', 'extra'])
    get(name).onclick = () =>
      c.toggle(
        name === 'extra' ? 9 : +get('resource').value,
        name !== 'disable',
      )
  get('help').onclick = () =>
    c.event('Ayuda', pos(current()), current().id, 7, 1, false, 6)
  get('smoke').onclick = () => {
    c.weather.smoke = 1 - c.weather.smoke
    if (c.weather.smoke) c.event('Humo', pos(current()), -1, 7, 1, true, 8)
  }
  get('fog').onclick = () => (c.weather.fog = c.weather.fog > 0.5 ? 0.1 : 0.85)
  get('sun').onclick = () => (c.weather.light = c.weather.light === 1 ? 0.3 : 1)
  const slot = 'placilla.lab81.' + c.jobs.length
  for (const k of ['saveAI', 'loadAI'])
    get(k).onclick = () => {
      try {
        if (k === 'saveAI') {
          localStorage.setItem(slot, encodeSnapshot(c.snapshot()))
          get('savedAI').textContent = 'Guardado'
        } else
          get('savedAI').textContent = c.restore(
            decodeSnapshot(localStorage.getItem(slot)),
          )
            ? 'Recuperado'
            : 'Incompatible'
      } catch {
        get('savedAI').textContent = 'Sin datos compatibles'
      }
    }
  let last = ''
  function draw() {
    const j = current(),
      s = j.senses
    get('meters').innerHTML = keys
      .map(
        (k) =>
          '<div>' +
          k +
          ' <b style="float:right;color:#ecc587">' +
          pct(j.n[k]) +
          '</b><div style="background:#425351;height:3px"><div style="background:#81c0b1;height:100%;width:' +
          pct(j.n[k]) +
          '%"></div></div></div>',
      )
      .join('')
    get('thought').innerHTML =
      '<div style="margin:12px 0;border-left:3px solid #d49c64;padding-left:10px"><b style="color:#ffcf93">' +
      (j.goal || 'Disponible') +
      ' · ' +
      phases[j.stage] +
      '</b><br>' +
      j.reason +
      ' · ' +
      j.age.toFixed(1) +
      ' s<br>Destino ' +
      xy(j.dest) +
      ' · ' +
      j.path.length +
      ' tramos<br>' +
      j.replans +
      ' rutas nuevas · ' +
      (j.st?.name ||
        j.peer?.name ||
        (j.ticket ? 'Turno ' + j.ticket.id : 'Sin reserva')) +
      '<br>Último resultado · ' +
      j.last +
      '</div>'
    get('scores').innerHTML = j.scores
      .slice(0, 9)
      .map(
        (r) =>
          '<div><b style="float:right;color:#9ad5c6">' +
          r.score.toFixed(3) +
          '</b>' +
          r.goal +
          (c.stations[r.resource] && r.goal !== c.stations[r.resource].name
            ? ' · ' + c.stations[r.resource].name
            : '') +
          '</div>',
      )
      .join('')
    get('sight').innerText = [
      j.name + ' · ' + j.role + ' · semilla ' + j.a.p.seed,
      'Vista 141° × 96° · ' + j.range.toFixed(1) + ' m',
      'Atención · ' + (j.focus?.label || '—'),
      'Recursos · ' + s.seen.map((i) => c.stations[i].name).join(', '),
      'Personas · ' + s.people.join(', '),
      'Estímulos · ' + s.signals.map((e) => e.type).join(', '),
      'Reconocidos · ' + Object.keys(j.people).join(', '),
      'Conocidos · ' +
        Object.entries(j.known)
          .map(
            ([id, o]) =>
              c.stations[id].name +
              ' hace ' +
              (c.time - o.at).toFixed(1) +
              ' s',
          )
          .join(', '),
      'Visitas · ' + j.visited.map(xy).join(' / '),
      'Ruta · ' + j.path.map(xy).join(' / '),
      'Bloqueos · ' + j.obstacles.map(xy).join(' / '),
    ].join('\n')
    if (last !== j.history[0]) {
      last = j.history[0]
      get('timeline').innerText = j.history
        .map(
          (r) =>
            '#' +
            r.uid +
            ' · ' +
            r.time.toFixed(1) +
            ' s · ' +
            (r.goal || '—') +
            ' · ' +
            r.result +
            ' · ' +
            r.reason +
            '\nSed ' +
            pct(r.n.sed) +
            ' / fatiga ' +
            pct(r.n.cansancio) +
            ' / social ' +
            pct(r.n.social) +
            '\n' +
            r.scores.map((q) => q.goal + ' ' + q.score.toFixed(2)).join(' · '),
        )
        .join('\n\n')
    }
  }
  return draw
}
