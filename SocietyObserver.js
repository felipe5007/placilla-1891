import { leave, inventory } from './CollectivePlanningSystem'
import { relation, record, closeGroup, preference } from './HumanSocialSystem'
export function scenario(c, i) {
  let u = c.society
  u.scenario = [
    'Desconocidos',
    'Comunidad',
    'Información fragmentada',
    'Cooperación múltiple',
    'Congestión',
    'Continuidad comunitaria',
    'Sociedad libre',
  ][i]
  if (i === 1)
    for (let a of c.jobs)
      for (let b of c.jobs)
        if (a !== b && a.psy.bio.origin === b.psy.bio.origin)
          record(
            c,
            a,
            b.id,
            'Vecindad ficticia',
            0.14,
            'tarea',
            'escenario B · misma procedencia',
          )
  if (i === 1 && !c.stats.soc.first)
    for (let a of c.jobs.filter((x) => x.psy.bio.manual))
      for (let b of c.jobs)
        if (a !== b && b.psy.bio.manual)
          record(
            c,
            a,
            b.id,
            'Faena previa ficticia',
            0.12,
            'tarea',
            'escenario B · trabajo manual',
          )
  if (i === 4) {
    for (let k of [5, 7, 8]) c.toggle(k, false)
    for (let j of c.jobs) j.n.sed = 0.9
  }
  if (i === 2)
    c.jobs.forEach((j, k) => {
      let s = c.stations[[0, 1, 2, 6, 8][k % 5]]
      j.known = { [s.id]: { at: -1, available: true, point: [s.x, s.z] } }
    })
  u.initiative = i === 3
  if (u.initiative) u.max = 6
  if (i === 5) {
    u.max = 3
    u.limit = 4
    u.budget = 2
  }
  u.initialEdges = c.jobs.map((j) => structuredClone(j.psy.net.edges))
}
const fmt = (n) => n.toFixed(2),
  time = (n) =>
    Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0')
export function society(c, panel, chosen, auto, reset) {
  let d = document.createElement('details')
  panel.querySelector('#readout').prepend(d)
  d.open = auto
  d.id = 'soc'
  d.innerHTML = `<style>#soc{font-size:13px;color:#e1e5db;border-top:1px solid #867352;margin-top:9px;padding-top:7px}#soc summary{color:#edcf96;cursor:pointer;font-weight:bold;letter-spacing:.09em}#soc select{margin:4px 0;padding:5px;font-size:13px;color:#f3e3c9}#soc svg{width:100%;max-height:clamp(190px,32vh,290px);background:#102223;border-radius:5px}#soc svg g,#soc line{cursor:pointer}#soc line:hover{stroke:white;stroke-width:5}#soc input[type=range]{width:115px;vertical-align:middle}#soc h4{margin:8px 0;color:#f0c989}#socData{white-space:pre-line;line-height:1.53}#soc .row8{display:flex;align-items:center;gap:4px}#soc .numbers{color:#9dd4c0;font-size:13px;margin:6px 0}#soc label{display:inline-block;margin:3px}</style>
 <summary>SOCIETY OBSERVER 2.0</summary>
 <div id="tot8" class="numbers"></div>
 <select id="view8" aria-label="Panel social"><option>Social Graph Viewer</option><option>Social Inspector</option><option>Relationship Timeline</option><option>Information Tracker 2.0</option><option>Collective Planning Inspector</option><option>Transcripción · ficción</option><option>Social Analytics</option><option>Experimentos</option><option>Comunidades y hábitos</option><option>Emergent Story Viewer</option><option>Inventario colectivo</option></select>
 <div id="filter8"><label><input id="focus81" type="checkbox">Solo origen elegido</label><label><input id="early81" type="checkbox">Red inicial</label><div class=row8><select id="key8" aria-label="Tipo de vínculo"><option>Familiaridad</option><option>Confianza</option><option>Afinidad</option><option>Cooperación</option><option>Desconfianza</option><option>Equipo</option><option>Comunidad</option><option>Información</option></select><input type=range id="min8" min=0 max=100 value=0 aria-label="Fuerza mínima"></div>
 <select id="period8"><option value="0">Vínculos vigentes</option><option value="30">Contacto en los últimos 30 s</option><option value="120">Contacto en los últimos 2 min</option></select></div>
 <select id="news81" aria-label="Tipo de noticia"><option>Todos los mensajes</option><option>Solo reenvíos</option><option>Usados en decisiones</option><option>Discrepancias</option></select>
 <div id="stories81"><select id="entry81" aria-label="Acontecimiento"></select><button id="jump81">Seguir participante</button><label><input type=checkbox id="auto81">Cámara automática</label></div>
 <div id="net8"></div>
 <select id="peer8" aria-label="Persona relacionada"></select>
 <div id="team8"><select id="teamChoice"></select><button id="track8">Seguir equipo</button><button id="leave8">Cancelar encargo</button><button id="retire81">Retirar responsable pendiente</button></div>
 <div id="experiment8"><select id="scene8"><option>A · Desconocidos</option><option>B · Vecinos ficticios</option><option>C · Información fragmentada</option><option>D · Cooperación múltiple</option><option>E · Congestión</option><option>F · Continuidad comunitaria</option><option>G · Sociedad libre</option></select>
 <button id="start8">Reiniciar escenario</button><h4>Intervención dirigida</h4>
 Familiaridad <input type=range id="fa8" min=0 max=100 value=35><br>Confianza <input type=range id="tr8" min=0 max=100 value=50><br>
 <button id="set8">Aplicar al vínculo</button><button id="info8">Informar sobre agua</button><button id="need8">Elevar sed</button>
 <h4>Ajustes para nuevas decisiones</h4>
 ${[
   ['max', 'Integrantes', 2, 6],
   ['limit', 'Equipos', 1, 12],
   ['delay', 'Pausa entre avisos (s)', 5, 90],
   ['budget', 'Revisión social (s)', 1, 9],
 ]
   .map(
     ([key, title, min, max]) =>
       '<label>' +
       title +
       ' <input type=number id="' +
       key +
       '81" min="' +
       min +
       '" max="' +
       max +
       '" style="width:50px"></label>',
   )
   .join('')}
 <button id="apply81">Aplicar ajustes</button><button id="work81">Reforzar motivación de suministros</button>
 <h4>Componentes activos</h4>${['red', 'vínculos', 'reciprocidad', 'grupos', 'información', 'tertulias'].map((x) => '<label><input checked type=checkbox value="' + x + '">' + x + '</label>').join('')}
 </div><div id="socData"></div>`
  const q = (id) => d.querySelector('#' + id),
    J = c.jobs,
    person = (id) => J.find((x) => x.id === +id),
    name = (id) => person(id)?.name || 'Viajero',
    who = panel.querySelector('#cwho')
  const peer = q('peer8'),
    v = q('view8'),
    teams = q('teamChoice')
  let last = '',
    follow = false,
    group = () => c.society.groups.find((x) => x.id === +teams.value)
  function select(a, b) {
    if (a != null) who.value = J.findIndex((x) => x.id === a)
    if (b != null) peer.value = b
    last = ''
  }
  peer.innerHTML = J.map(
    (j) => '<option value="' + j.id + '">→ ' + j.name + '</option>',
  ).join('')
  const journal = () =>
    c.society.journal.find((x) => x.id === +q('entry81').value) ||
    c.society.journal[0]
  const focus = (entry) => {
    if (!entry) return
    select(entry.ids[0])
    const cam = panel.querySelector('#ccam')
    cam.selectedIndex = 1
    cam.onchange()
  }
  d.addEventListener(
    'click',
    (ev) => {
      if (
        [
          'retire81',
          'set8',
          'info8',
          'need8',
          'work81',
          'leave8',
          'apply81',
        ].includes(ev.target.id)
      )
        c.society.interventionAt = c.time
    },
    true,
  )
  q('jump81').onclick = () => focus(journal())
  q('retire81').onclick = () => {
    const g = group(),
      id = g?.members.find((x) => x != null && !g.done[x])
    if (id != null) leave(c, g, id, 'retiro experimental')
    last = ''
  }
  const settings = ['max', 'limit', 'delay', 'budget']
  q('apply81').onclick = () => {
    for (let key of settings) {
      const input = q(key + '81')
      input.value = c.society[key] = Math.round(
        Math.min(+input.max, Math.max(+input.min, +input.value)),
      )
    }
  }
  q('work81').onclick = () => (J[chosen()].psy.motives.Suministros = 1)
  let bound, watched
  d.onchange = (ev) => {
    last = ''
    let x = ev.target
    if (x.type === 'checkbox' && !x.id) {
      if (x.value === 'red') c.society.on = x.checked
      else c.society.off[x.value] = !x.checked
    }
  }
  q('start8').onclick = () => {
    reset()
    scenario(c, q('scene8').selectedIndex)
    last = ''
  }
  q('set8').onclick = () => {
    let a = J[chosen()],
      e = record(c, a, +peer.value, 'Intervención', 0, 'tarea', 'laboratorio')
    if (e) {
      e.trust = +q('tr8').value / 100
      e.f = +q('fa8').value / 100
      e.history[0].after = e.trust
      e.history[0].f = e.f
    }
    last = ''
  }
  q('info8').onclick = () => {
    let a = J[chosen()]
    a.known[1] = { point: [-3, 22], at: c.time, source: -1, available: true }
    last = ''
  }
  q('need8').onclick = () => (J[chosen()].n.sed = 1)
  q('track8').onclick = () => {
    follow = !follow
    q('track8').textContent = follow ? 'Dejar de seguir' : 'Seguir equipo'
    let x = panel.querySelector('#ccam')
    x.selectedIndex = 0
    x.onchange()
  }
  q('leave8').onclick = () => {
    closeGroup(c, group(), 'retiro experimental')
    last = ''
  }
  q('net8').onclick = (ev) => {
    let x = ev.target.closest('[data-a]')
    if (x) {
      select(+x.dataset.a, x.dataset.b)
      if (x.dataset.b) v.selectedIndex = 2
    }
  }
  function draw() {
    if (!d.open) return
    const a = J[chosen()],
      u = c.society,
      s = c.stats.soc,
      n = a.psy.net,
      m = v.selectedIndex,
      k = q('key8').selectedIndex
    if (bound !== u) {
      bound = u
      for (let key of settings) q(key + '81').value = u[key]
      last = ''
      follow = false
      q('track8').textContent = 'Seguir equipo'
    }
    let stamp = [
      u.scenario,
      c.stats.soc.first,
      Math.floor(c.time * 3),
      a.id,
      m,
      peer.value,
      k,
      q('min8').value,
      u.serial,
    ].join('/')
    if (last === stamp) return
    last = stamp
    if (
      +peer.value === a.id ||
      (!n.edges[peer.value] && m !== 7 && Object.keys(n.edges).length)
    )
      peer.value = Object.keys(n.edges)[0] ?? J.find((x) => x !== a).id
    let id = +peer.value,
      e = n.edges[id],
      lines = []
    const edges = J.reduce((z, j) => z + Object.keys(j.psy.net.edges).length, 0)
    q('tot8').textContent =
      time(c.time) +
      ' · ' +
      edges +
      ' vínculos · ' +
      u.groups.length +
      ' equipos · ' +
      s.sent +
      ' envíos'
    q('filter8').hidden = m !== 0
    peer.hidden = ![0, 1, 2, 7].includes(m)
    q('team8').hidden = m !== 4
    q('experiment8').hidden = m !== 7
    q('stories81').hidden = m !== 9
    q('news81').hidden = m !== 3
    q('net8').innerHTML = ''
    if (q('auto81').checked && u.journal[0] && watched !== u.journal[0].id) {
      watched = u.journal[0].id
      focus(u.journal[0])
    }
    if (m === 0) {
      const point = (i) => [
        145 + 116 * Math.sin((6.283 * i) / J.length),
        123 - 105 * Math.cos((6.283 * i) / J.length),
      ]
      let links = '',
        nodes = ''
      J.forEach((j, i) => {
        let [x, y] = point(i)
        nodes +=
          '<g data-a="' +
          j.id +
          '"><title>' +
          j.name +
          '</title><circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="10" fill="' +
          (a === j ? '#ffcd81' : j.id === id ? '#86d7c3' : '#34565a') +
          '"/><text x="' +
          x +
          '" y="' +
          (y + 3.5) +
          '" text-anchor="middle" font-size="10" fill="' +
          (j === a || j.id === id ? '#112426' : 'white') +
          '">' +
          j.id +
          '</text></g>'
        if (q('focus81').checked && j !== a) return
        const early = q('early81').checked
        const edges = early ? u.initialEdges?.[i] || {} : j.psy.net.edges
        const related = new Set(Object.keys(edges).map(Number))
        if (!early && k === 7)
          for (let x of u.mail) if (x.from === j.id) related.add(x.to)
        for (let target of related) {
          let h = edges[target] || { id: target, last: 0 }
          let l = J.indexOf(person(h.id))
          if (l < 0) continue
          let value = [
            h.f,
            h.trust,
            h.affinity,
            Math.min(1, h.shared / 3),
            Math.max(0, 1 - 2 * h.trust),
            Number(!!j.psy.net.group && j.psy.net.group === J[l].psy.net.group),
            Number(
              Object.values(u.circles).some(
                (g) =>
                  g.hits >= 3 && g.ids.includes(j.id) && g.ids.includes(h.id),
              ),
            ),
            Math.min(
              1,
              u.mail.filter(
                (x) =>
                  x.from === j.id &&
                  x.to === h.id &&
                  (!+q('period8').value ||
                    c.time - x.at <= +q('period8').value),
              ).length / 3,
            ),
          ][k]
          if (early && k >= 5) continue
          if (
            !value ||
            value * 100 < +q('min8').value ||
            (k !== 7 &&
              +q('period8').value &&
              c.time - h.last > +q('period8').value)
          )
            continue
          let [X, Y] = point(l),
            dx = X - x,
            dy = Y - y,
            r = Math.hypot(dx, dy),
            o = 2 / r
          links +=
            '<line data-a="' +
            j.id +
            '" data-b="' +
            h.id +
            '" x1="' +
            (x - dy * o) +
            '" y1="' +
            (y + dx * o) +
            '" x2="' +
            (X - dy * o - (dx * 12) / r) +
            '" y2="' +
            (Y + dx * o - (dy * 12) / r) +
            '" stroke="' +
            (j === a ? '#ffce78' : k === 4 ? '#f48372' : '#71c8b4') +
            '" opacity="' +
            (j === a ? 1 : 0.26 + 0.4 * value) +
            '" stroke-width="' +
            (1 + value * 2) +
            '"><title>' +
            j.name +
            ' → ' +
            name(h.id) +
            ' · ' +
            fmt(value) +
            '</title></line>'
        }
      })
      q('net8').innerHTML =
        '<svg viewBox="0 0 290 246">' + links + nodes + '</svg>'
      lines.push(
        'Dorado · vínculos que parten de ' + a.name,
        'Selecciona un nodo o una conexión.',
      )
    }
    if (m === 1 || m === 2 || m === 0) {
      lines.push(a.name + ' → ' + name(id))
      if (e) {
        lines.push(
          relation(e) +
            ' · respeto ' +
            fmt(e.respect ?? 0.5) +
            ' · compatibilidad ' +
            fmt(e.compatibility ?? 0.5),
          'Expectativa ' + fmt(e.expectation ?? 0.5),
          'Familiaridad ' + fmt(e.f) + ' · gratitud ' + fmt(e.thanks),
          'Confianza · tarea ' + fmt(e.trust) + ' / dato ' + fmt(e.info),
          'Afinidad ' + fmt(e.affinity) + ' · encargos ' + e.shared,
          'Aporte al trato ' +
            fmt(preference(a, id, c)) +
            ' · desde ' +
            time(e.first),
        )
        if (m === 2)
          lines.push(
            ...e.history.map(
              (h) =>
                time(h.at) +
                ' · ' +
                h.type +
                ' · ' +
                h.source +
                '\n' +
                h.kind +
                ' ' +
                fmt(h.before) +
                ' → ' +
                fmt(h.after),
            ),
          )
      } else lines.push('Sin experiencias compartidas.')
      if (m === 1)
        lines.push(
          'Último aporte social · ' +
            (a.scores || [])
              .filter((x) => x.social)
              .map((x) => x.key + ' ' + fmt(x.social))
              .join(', '),
          'Compromiso · ' + (n.role || 'ninguno'),
          'Raciones disponibles · ' + n.food,
          'Personas conocidas',
          ...Object.values(n.edges).map(
            (x) => name(x.id) + ' · ' + fmt(x.f) + ' · ' + x.history[0].type,
          ),
          ...(a.psy.threads[id]?.lines || []),
        )
    }
    if (m === 3)
      lines.push(
        'Noticias del campamento · ficción',
        ...u.mail
          .filter(
            (x) =>
              [true, x.parent != null, x.uses > 0, x.status === 'discrepancia'][
                q('news81').selectedIndex
              ],
          )
          .map(
            (x) =>
              '#' +
              x.id +
              ' · ' +
              time(x.at) +
              ' · ' +
              x.status +
              (x.at >= u.interventionAt ? ' · entorno intervenido' : '') +
              '\n' +
              x.path.map((i) => name(i).split(' ')[0]).join(' → ') +
              '\n' +
              c.stations[x.resource].name +
              ' · ' +
              (x.available ? 'libre' : 'sin acceso') +
              ' · certeza ' +
              fmt(x.certainty) +
              '\nOrigen ' +
              time(x.observed) +
              ' · vence ' +
              time(x.until) +
              (x.parent ? ' · vía #' + x.parent : '') +
              '\n' +
              x.trail
                .map((l) => time(l.at) + ' [' + fmt(l.certainty) + ']')
                .join(' → ') +
              (x.utility
                ? ' · aviso autónomo ' + fmt(x.utility.value)
                : ' · conversación') +
              (x.uses
                ? '\nElección #' +
                  x.lastChoice.uid +
                  ' · ' +
                  x.lastChoice.key +
                  (x.lastChoice.flip ? ' · invierte el orden' : ' · aporte')
                : '') +
              '\n',
          ),
      )
    if (m === 4) {
      const old = teams.value,
        opts = u.groups
          .map(
            (g) =>
              '<option value="' +
              g.id +
              '">#' +
              g.id +
              ' · ' +
              name(g.leader) +
              '</option>',
          )
          .join('')
      if (teams.innerHTML !== opts) {
        teams.innerHTML = opts
        if (u.groups.some((g) => g.id === +old)) teams.value = old
      }
      lines.push(
        'Completados ' +
          s.success +
          ' · relevos ' +
          s.replaced +
          ' · aportes diferidos ' +
          s.deferred,
      )
      for (let g of [...new Set([group(), ...u.groups, ...u.archive])])
        if (g)
          lines.push(
            '#' +
              g.id +
              ' · ' +
              g.purpose +
              ' · ' +
              g.state +
              '\n' +
              time(g.start) +
              ' → ' +
              time(g.end ?? g.until) +
              '\n' +
              g.members
                .map(
                  (id, i) =>
                    i +
                    1 +
                    '. ' +
                    (id == null ? 'Vacante' : name(id)) +
                    ' · ' +
                    g.roles[i] +
                    (g.deps[i].length
                      ? ' ← ' + g.deps[i].map((x) => x + 1).join(',')
                      : '') +
                    (g.done[id]
                      ? ' ✓ #' +
                        g.done[id].uid +
                        ' · ' +
                        c.stations[g.done[id].resource].name
                      : g.deps[i].every((k) => g.done[g.members[k]])
                        ? ' · pendiente'
                        : ' · espera'),
                )
                .join('\n') +
              '\n' +
              g.exits
                .map(
                  (x) =>
                    name(x.id) +
                    ' · ' +
                    x.reason +
                    (x.by != null ? ' → ' + name(x.by) : ''),
                )
                .join('\n') +
              '\n',
          )
    }
    if (m === 5)
      lines.push(
        'Recreación ficticia · últimas 60 líneas',
        ...c.transcript
          .slice(-60)
          .reverse()
          .map((x) => time(x.at) + ' · ' + x.text),
      )
    if (m === 6)
      lines.push(
        'Campamento Vivo 5.1 · ' + u.scenario,
        'Contactos iniciales dirigidos · ' + s.first,
        'Conversaciones · ' + s.chats,
        'Reenvíos · ' + s.relays + ' · cambios locales de orden ' + s.flips,
        'Encargos por tamaño · ' +
          [2, 3, 4, 5, 6].map((k) => k + '× ' + s['size' + k]).join(' / '),
        'Tertulias · ' + s.circles,
        'Equipos formados · ' + s.formed,
        'Encargos completos · ' + s.success,
        'Raciones consumidas · ' + s.meals,
        'Compromisos cumplidos · ' + s.honored,
        'Avisos confirmados · ' + s.confirmed,
        'Discrepancias o vencidos · ' + s.stale,
        'Tiempo social · ' + Math.round(s.socialSeconds) + ' s-persona',
        ...u.events
          .slice(0, 12)
          .map(
            (h) =>
              time(h.at) +
              ' · ' +
              name(h.from) +
              ' → ' +
              name(h.to) +
              ' · ' +
              h.type,
          ),
      )
    if (m === 7) {
      for (let x of d.querySelectorAll('#experiment8 input[type=checkbox]'))
        x.checked = x.value === 'red' ? u.on : !u.off[x.value]
      lines.push(
        'Escenario · ' + u.scenario,
        'Cambiar de escenario reinicia la simulación. Los vínculos manuales se marcan como intervención.',
      )
    }
    if (m === 8) {
      const list = Object.values(u.circles).filter((g) => g.hits >= 3)
      lines.push(
        'Círculos activos · ' + list.length + ' / apariciones ' + s.communities,
        ...list.map(
          (g) =>
            g.ids.map(name).join(' · ') +
            '\nDesde ' +
            time(g.start) +
            ' · ' +
            g.hits +
            ' controles\n',
        ),
        'Colaboraciones repetidas de ' + a.name,
        ...Object.values(n.edges)
          .filter((e) => e.shared >= 2)
          .map((e) => name(e.id) + ' · ' + e.shared + ' encargos'),
        'Aportes por tarea',
        ...Object.entries(n.skill).map(([k, v]) => k + ' · ' + v),
      )
    }
    if (m === 9) {
      let pick = q('entry81'),
        old = pick.value,
        options =
          '<option value="">Último suceso</option>' +
          u.journal
            .map(
              (x) =>
                '<option value="' +
                x.id +
                '">' +
                time(x.at) +
                ' · ' +
                x.type +
                '</option>',
            )
            .join('')
      if (pick.innerHTML !== options) {
        pick.innerHTML = options
        if (u.journal.some((x) => x.id === +old)) pick.value = old
      }
      const event = journal()
      lines.push('Diario de ficción · ' + s.stories + ' sucesos')
      if (event) {
        lines.push(
          time(event.at) + ' · ' + event.type,
          event.ids.map(name).join(' → '),
          event.detail,
          'Referencia ' + event.ref + ' · relevancia ' + event.weight,
        )
        lines.push('Contexto · ' + event.provenance)
        for (let x of event.context || [])
          if (x.x != null) {
            lines.push(
              name(x.id) +
                ' · ' +
                (x.goal || 'libre') +
                ' · (' +
                x.x +
                ', ' +
                x.z +
                ')',
            )
            for (let [to, before, after] of x.changes)
              lines.push(
                'Confianza hacia ' +
                  name(to) +
                  ' · ' +
                  fmt(before) +
                  ' → ' +
                  fmt(after),
              )
          }
        let match = [...u.archive, ...u.groups].find((g) => g.id === event.ref),
          msg = u.mail.find((m) => m.id === event.ref)
        if (match)
          lines.push(
            ...Object.values(match.done).map(
              (x) =>
                time(x.at) +
                ' · ' +
                x.role +
                ' · ' +
                c.stations[x.resource].name +
                ' #' +
                x.uid,
            ),
          )
        if (msg)
          lines.push(
            msg.status +
              ' · ' +
              msg.trail
                .map((x) => time(x.at) + ' [' + fmt(x.certainty) + ']')
                .join(' → '),
          )
        lines.push(
          '\nHistorial reciente',
          ...u.journal
            .slice(0, 20)
            .map(
              (x) => time(x.at) + ' · ' + x.type + ' · ' + x.ids.join(' / '),
            ),
        )
      }
    }
    if (m === 10) {
      const b = inventory(c)
      lines.push(
        'Raciones del fondo · ' + b.initial,
        'Disponibles ' + b.available,
        'Reservadas ' + b.reserved,
        'En transporte ' + b.carried,
        'En destino ' + b.delivered,
        'Asignadas a personas ' + b.personal,
        'Consumidas ' + b.consumed,
        'Diferencia ' + b.balance,
        '\nLos turnos y el agua se gestionan aparte.',
      )
    }
    q('socData').innerText = lines.join('\n')
  }
  return {
    draw,
    target: () =>
      follow &&
      group()
        ?.members.filter((x) => x != null)
        .map(person),
  }
}
