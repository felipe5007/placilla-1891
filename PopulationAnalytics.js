import { keys, rank } from './DecisionSystem'
export function sample(c) {
  let J = c.jobs,
    S = c.stats,
    count = (f) => J.filter(f).length
  return {
    time: +c.time.toFixed(2),
    agents: J.length,
    reenvios: S.soc?.relays ?? 0,
    relevos: S.soc?.replaced ?? 0,
    noticiasUsadas: S.soc?.informed ?? 0,
    sucesos: S.soc?.stories ?? 0,
    comunidadesDetectadas: S.soc?.communities ?? 0,
    entregasMultiples: (S.soc?.success ?? 0) - (S.soc?.size2 ?? 0),
    encuentrosSociales: S.soc?.chats ?? 0,
    compromisos: S.soc?.pledges ?? 0,
    encargos: S.soc?.success ?? 0,
    datos: S.soc?.sent ?? 0,
    confirmados: S.soc?.confirmed ?? 0,
    grupos: c.society?.groups.length ?? 0,
    tiempoSocial: S.soc?.socialSeconds ?? 0,
    humor: J.reduce((s, j) => s + j.psy.mood, 0) / J.length,
    activacion: J.reduce((s, j) => s + j.psy.body, 0) / J.length,
    recuerdos: S.memories,
    olvidos: S.forgotten,
    consolidados: S.consolidated,
    encuentros: S.encounters,
    aprendizajes: S.learning,
    productiva: S.productive,
    agrupados: S.grouped,
    impulsos: S.emotional,
    retomas: S.resumed,
    proyectos: S.projects,
    evaluaciones: S.appraisals,
    intenciones: S.created,
    cumplidas: S.fulfilled,
    vencidas: S.dropped,
    resto: S.inactive,
    moving: count((j) => j.a.moving),
    rest: count((j) => j.stage === 'use' && j.goal === 'Reposo'),
    talk: count((j) => j.stage === 'use' && j.peer),
    queue: count((j) => j.stage === 'queue'),
    use: count((j) => j.st && j.stage === 'use'),
    blocked: count((j) => j.stuck >= 0.5),
    carry: count((j) => j.stage === 'carry'),
    reserved: count((j) => j.st),
    ...Object.fromEntries(
      keys.map((k) => [
        k,
        +(J.reduce((a, j) => a + j.n[k], 0) / J.length).toFixed(3),
      ]),
    ),
    completed: S.completed,
    failed: S.failed,
    changes: S.changes,
    replans: S.replans,
    requests: S.requests,
    refused: S.conflicts,
    meanWait: S.servedQueue ? +(S.waitSum / S.servedQueue).toFixed(2) : null,
  }
}
export function controls(c, panel, chosen) {
  const node = document.createElement('div')
  panel.querySelector('#readout').prepend(node)
  node.innerHTML = `<details id="pop61"><summary>POPULATION ANALYTICS</summary><div id="popdata"></div><canvas style="width:100%;height:86px;position:static;display:block" width="340" height="90"></canvas><small style="color:#95e4d6">Marcha</small> · <small style="color:#ffbd70">Fila</small> · últimas 180 muestras
 <br><button id="baseline">Fijar referencia</button><button id="csv">CSV</button><button id="json">JSON</button><div id="ref"></div></details>
 <details id="debug61"><summary>COGNITIVE DEBUGGER</summary><div id="debugdata" style="white-space:pre-line"></div></details>
 <details><summary>Configuración de ensayo</summary>
 Semilla <input id="seed61" type=number value=0 style="width:80px"> <select id="initial"><option>Normal</option><option>Sed máxima</option><option>Fatiga</option></select>
 <br>Duración en s (0 libre) <input id="end61" type=number min=0 value=0 style="width:70px">
 <br>Paso motor <select id="step61"><option>0.05</option><option>0.1</option></select> s · Frecuencia perceptiva <select id="rate61"><option>1</option><option>0.5</option><option>2</option></select>×
 <br>Plazas de agua <select id="water61"><option>1</option><option>2</option><option>0</option></select> · Reposo <select id="rest61"><option>3</option><option>2</option><option>1</option><option>0</option></select>
 <br><label><input type=checkbox id="fast61"> Aligerar sombras</label>
 <small>Reiniciar aplica semilla y necesidades. Cambia población desde Volver.</small></details>`
  let el = (id) => node.querySelector('#' + id)
  for (let [id, arr] of [
    ['water61', [1, 9]],
    ['rest61', [0, 7, 5]],
  ])
    el(id).onchange = () =>
      arr.forEach((r, i) => {
        if (c.stations[r].enabled !== i < +el(id).value)
          c.toggle(r, i < +el(id).value)
      })
  el('rate61').onchange = () => (c.rate = +el('rate61').value)
  el('baseline').onclick = () => {
    let d = sample(c)
    localStorage.setItem('placilla.ref81', JSON.stringify(d))
  }
  for (let k of ['csv', 'json'])
    el(k).onclick = () => {
      let rows = [...c.series, sample(c)],
        a = document.createElement('a')
      a.download =
        'Placilla-' + c.jobs.length + '-' + Math.round(c.time) + '.' + k
      a.href = URL.createObjectURL(
        new Blob([
          k === 'json'
            ? JSON.stringify({
                rows,
                stats: c.stats,
                events: c.trace,
                society: c.society,
                transcript: c.transcript,
                seed: c.seed,
              })
            : [Object.keys(rows[0]), ...rows.map(Object.values)]
                .map((r) => r.join(','))
                .join('\n'),
        ]),
      )
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1500)
    }
  return () => {
    let j = c.jobs[chosen()],
      s = c.stations[j.ticket?.resource],
      d = sample(c),
      S = c.stats
    if (el('pop61').open) {
      el('popdata').innerText = [
        'Agrupados ' + S.grouped + ' · impulsos ' + S.emotional,
        'Retomas ' + S.resumed + ' · proyectos ' + S.projects,
        'Intenciones ' +
          S.created +
          ' · cumplidas ' +
          S.fulfilled +
          ' · cerradas sin éxito ' +
          S.dropped,
        'Ánimo ' + d.humor.toFixed(2) + ' · tensión ' + d.activacion.toFixed(2),
        'Memorias ' +
          S.memories +
          ' · olvidos ' +
          S.forgotten +
          ' · consolidadas ' +
          S.consolidated,
        'Fila útil ' +
          S.productive.toFixed(1) +
          ' s · resto ' +
          S.inactive.toFixed(1) +
          ' s',
        'Encuentros ' + S.encounters + ' · ajustes ' + S.learning,
        d.agents +
          ' agentes · ' +
          d.moving +
          ' en marcha · ' +
          d.rest +
          ' en reposo',
        d.talk +
          ' dialogan · ' +
          d.queue +
          ' en fila · ' +
          d.blocked +
          ' bloqueados',
        d.use +
          ' usan · ' +
          d.reserved +
          ' reservas · ' +
          d.carry +
          ' trasladan',
        keys.map((k) => k + ' ' + Math.round(d[k] * 100)).join(' · '),
        'Acumulado · ' + d.completed + ' completas · ' + d.failed + ' fallidas',
        d.changes + ' cambios · ' + d.replans + ' nuevas rutas',
        S.grants + ' concesiones · ' + S.conflicts + ' rechazos',
        'Espera hasta concesión · ' + (d.meanWait ?? '—') + ' s',
        d.grupos +
          ' equipos · ' +
          d.encargos +
          ' encargos · ' +
          d.encuentrosSociales +
          ' diálogos',
        S.shared + ' datos compartidos · ' + S.yields + ' cesiones',
        Object.entries(S.goals)
          .map(([k, v]) => k + ' ' + v)
          .join(' · '),
      ].join('\n')
      let ctx = node.querySelector('canvas').getContext('2d')
      ctx.fillStyle = '#132328'
      ctx.fillRect(0, 0, 340, 90)
      for (let [k, color] of [
        ['moving', '#95e4d6'],
        ['queue', '#ffbd70'],
      ]) {
        ctx.beginPath()
        ctx.strokeStyle = color
        ctx.lineWidth = 2
        c.series.forEach((v, i) =>
          ctx.lineTo(i * 1.89, 87 - (84 * v[k]) / d.agents),
        )
        ctx.stroke()
      }
      let b
      try {
        b = JSON.parse(localStorage.getItem('placilla.ref81') || 'null')
      } catch {}
      if (b && b.time && d.time)
        el('ref').innerText =
          'Actividades por agente·h / ' +
          b.agents +
          ' NPC ' +
          Math.round((b.completed * 3600) / b.agents / b.time) +
          ' · actual ' +
          Math.round((d.completed * 3600) / d.agents / d.time)
    }
    if (el('debug61').open)
      el('debugdata').innerText = [
        'Actividad ' +
          (j.uid || '—') +
          ' · ' +
          j.stage +
          ' · ' +
          j.changes +
          ' cambios',
        'Utilidad actual ' +
          (rank(j, c)
            .find((x) => x.key === j.goalRow?.key)
            ?.score.toFixed(2) ?? '—') +
          ' · ' +
          'al elegir ' +
          (j.goalRow?.score?.toFixed(2) ?? '—') +
          ' · ' +
          (j.abandon || 'sin abandono'),
        s
          ? s.name +
            ' · ' +
            s.capacity +
            ' plaza · usuario ' +
            (s.owner ?? '—') +
            ' · fila ' +
            s.queue.join(' → ') +
            '\nSolicitud ' +
            j.ticket.id +
            ' · ' +
            j.ticket.status +
            ' · ' +
            (c.time - j.ticket.at).toFixed(1) +
            ' s · estimación ' +
            (s.mean * (s.queue.indexOf(j.id) + 1)).toFixed(1) +
            ' s'
          : 'Sin turno',
        'Pareja ' +
          (j.peer?.id ?? '—') +
          ' · carga ' +
          (s?.item?.userData.heldBy ?? '—'),
        'Referencias ' +
          ((!j.st || j.st.owner === j.id) &&
          (!j.peer || j.peer.peer === j) &&
          (!s || j.st || s.queue.includes(j.id))
            ? 'coherentes'
            : 'revisar'),
        'Paso ' +
          j.stuck.toFixed(2) +
          ' s · ' +
          (j.cause || 'libre') +
          ' · cerca ' +
          c.jobs
            .filter(
              (b) => b !== j && Math.hypot(b.a.u - j.a.u, b.a.v - j.a.v) < 2,
            )
            .map((b) => b.id),
        'Rayos libres / 3 · ' +
          Object.entries(j.rays || {})
            .map(([k, v]) => k + '=' + v)
            .join(' · '),
        'Estado observado · ' +
          Object.entries(j.known)
            .map(
              ([k, v]) =>
                k +
                ' ' +
                (c.time - v.at > 12
                  ? 'antiguo'
                  : j.senses.seen.includes(+k)
                    ? v.state
                    : 'recordado'),
            )
            .join(', '),
        'CPU ms acumulados · percepción ' +
          S.perceptionMs.toFixed(1) +
          ' · rutas ' +
          S.navMs.toFixed(1) +
          ' · motor ' +
          S.motorMs.toFixed(1),
      ].join('\n')
  }
}
