import { rank } from './DecisionSystem'
import { mind } from './DecisionSystem'
import { initP, affect, updateP } from './HumanPsychologySystem'
const fmt = (x) => Number(x).toFixed(2),
  pairs = (o) =>
    Object.entries(o)
      .map(([k, v]) => k + ' ' + fmt(v))
      .join(' · ')
export function compare(j, b, w, trait, low, high) {
  return [j, b].map((a, i) => {
    let x = mind(j.a)
    initP(x)
    x.n = {
      ...x.n,
      sed: 0.1,
      cansancio: 0.1,
      hambre: 0.55,
      actividad: 0.25,
      seguridad: 0,
    }
    x.known = { 1: { point: [-3, 22], available: true, at: 0 } }
    x.psy.traits[trait] = i ? high : low
    const env = { ...w, time: 0, stats: { ...w.stats } }
    const rows = rank(x, env)
    affect(x, env, 'alarma', -0.85)
    env.time = 0.5
    updateP(x, env)
    let r = x.psy.traits
    return {
      name: j.name + (i ? ' B' : ' A'),
      value: r[trait],
      goal: rows[0].goal,
      options: rows.map((e) => [e.goal, e.score]),
      fear: x.psy.em.miedo.v,
      threshold:
        0.28 +
        0.11 *
          (r.paciencia + r.perseverancia - r.impulsividad - r.flexibilidad),
    }
  })
}
export function psychology(c, panel, chosen, open) {
  let box = document.createElement('details')
  box.id = 'psych'
  box.open = open
  panel.querySelector('#readout').prepend(box)
  const current = () => c.jobs[chosen()]
  box.innerHTML = `<summary style="color:#ffcf93;font-size:16px">PSYCHOLOGY LAB</summary>
 <div style="padding:8px 0;color:#99ddcf" id="pname"></div>
 <select id="tab7">${['Identidad ficticia', 'Personalidad', 'Emociones', 'Memory Explorer', 'Decisión', 'Diario personal', 'Conversaciones', 'Comparador', 'Población'].map((k) => '<option>' + k + '</option>').join('')}</select>
 <div id="filters7"><input placeholder="Actividad" id="act7" style="width:85px"><input placeholder="Origen" id="src7" style="width:80px"><input placeholder="X,Z ±2 m" id="loc7" style="width:76px"> Desde s <input type=number id="since7" min=0 value=0 style="width:55px"> NPC <input type=number id="who7" style="width:46px"> Relevancia mínima <input type=number id="rel7" value=0 step=.1 style="width:50px"></div>
 <div id="cmp7"><select id="trait7"></select><input type=range id="val7" min=0 max=100 value=90><button id="apply7">Aplicar al NPC</button><button id="test7">Repetir A/B</button></div>
 <div id="out7" style="white-space:pre-line;overflow-wrap:anywhere;line-height:1.48"></div>
 <button id="alarm7">Alarma cercana</button><button id="info7">Informar del agua</button><button id="history7">Transcripción TXT</button></details>`
  let el = (k) => box.querySelector('#' + k + '7'),
    tab = () => el('tab').selectedIndex
  let text = '',
    prev
  el('alarm').onclick = () =>
    c.event('alarma', [current().a.u, current().a.v], -1, 6, 1, false, 3)
  el('info').onclick = () => {
    let j = current()
    j.known[1] = { at: c.time, available: true, point: [-3, 22], source: -1 }
    affect(j, c, 'Aviso de agua', 0.3, 'Agua', 'lugar1', -1, 'comunicación')
  }
  el('apply').onclick = () => {
    current().psy.traits[el('trait').value] = +el('val').value / 100
    text = 'Aplicado a ' + current().name
  }
  el('test').onclick = () => {
    let a = current(),
      b = c.jobs[(chosen() + 1) % c.jobs.length]
    text =
      'Copias del perfil de ' +
      a.name +
      '. Solo cambia ' +
      el('trait').value +
      '. Misma sed, hambre, posición y agua.\n' +
      compare(a, b, c, el('trait').value, 0.1, +el('val').value / 100)
        .map(
          (x, i) =>
            '\n' +
            (i ? 'B' : 'A') +
            ' · ' +
            fmt(x.value) +
            ' → ' +
            x.goal +
            '\n' +
            pairs(Object.fromEntries(x.options)) +
            '\nMiedo ' +
            fmt(x.fear) +
            ' · umbral ' +
            fmt(x.threshold),
        )
        .join('\n')
  }
  el('history').onclick = () => {
    let a = document.createElement('a')
    a.download = 'dialogos.txt'
    a.href = URL.createObjectURL(
      new Blob([
        c.transcript
          .filter(
            (l) => l.listener === current().id || l.speaker === current().id,
          )
          .map((l) => fmt(l.at) + ' ' + l.text)
          .join('\n'),
      ]),
    )
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 500)
  }
  return () => {
    let j = current(),
      p = j.psy,
      b = p.bio,
      i = tab()
    if (!el('trait').options.length) {
      c.jobs.forEach(
        (b, i) =>
          (panel.querySelector('#cwho').options[i].textContent =
            b.id + ' · ' + b.name),
      )
      el('trait').innerHTML = Object.keys(p.traits)
        .map((k) => '<option>' + k + '</option>')
        .join('')
      el('trait').value = 'curiosidad'
    }
    if (!box.open) return
    if (prev !== j) {
      prev = j
      text = ''
    }
    el('filters').hidden = i !== 3
    el('cmp').hidden = i !== 7
    box.querySelector('#pname').textContent =
      j.id +
      ' · ' +
      j.name +
      ' / ' +
      (j.goal || j.stage) +
      ' · ' +
      fmt(c.time) +
      ' s'
    let lines = []
    if (i === 0)
      lines = [
        b.age + ' años · ' + b.origin + ' · ' + b.role,
        b.job + ' · ' + b.condition,
        b.education,
        b.family + '. Antes ' + b.story + '.',
        'Semilla visual ' + j.a.p.seed,
        'Motivos persistentes',
        pairs(p.motives),
      ]
    if (i === 1)
      lines = [
        'Rasgos',
        pairs(p.traits),
        'Temperamento',
        pairs(p.temp),
        'Valores',
        pairs(p.values),
        'Preferencia aprendida',
        pairs(
          Object.fromEntries(
            Object.entries(p.learn).map(([k, v]) => [k, v.value]),
          ),
        ),
      ]
    if (i === 2)
      lines = [
        'Ánimo ' + fmt(p.mood) + ' · tensión ' + fmt(p.body) + ' · ' + p.face,
        'Tensión reciente ' +
          p.trend
            .slice(0, 6)
            .reverse()
            .map((v) => fmt(v.body))
            .join(' → '),
        ...Object.entries(p.em)
          .sort((a, b) => b[1].v - a[1].v)
          .map(
            ([k, e]) =>
              k + ' ' + fmt(e.v) + ' · ' + e.cause + ' @ ' + fmt(e.at),
          ),
      ]
    if (i === 3)
      lines = [
        'Recuperados ' + p.retrieved.join(', ') + ' · olvidados ' + p.forgot,
        ...p.trace
          .slice(0, 3)
          .map(
            (e) =>
              fmt(e.at) +
              ' s · ' +
              e.id +
              ' → ' +
              e.key +
              ' ' +
              fmt(e.delta) +
              (e.flip ? ' · cambió elección' : ''),
          ),
        ...p.episodes
          .filter(
            (e) =>
              (e.goal || '')
                .toLowerCase()
                .includes(el('act').value.toLowerCase()) &&
              e.origin.includes(el('src').value) &&
              (!el('loc').value ||
                Math.hypot(
                  ...el('loc')
                    .value.split(',')
                    .map((v, i) => v - e.place[i]),
                ) <= 2) &&
              e.at >= +el('since').value &&
              e.relevance >= +el('rel').value &&
              (!el('who').value || e.peer === +el('who').value),
          )
          .map(
            (e) =>
              fmt(e.at) +
              ' s · ' +
              e.id +
              ' · ' +
              e.cause +
              ' / ' +
              (e.goal || 'entorno') +
              '\n' +
              e.origin +
              ' · certeza ' +
              fmt(e.certainty) +
              ' · relevancia ' +
              fmt(e.relevance) +
              ' · NPC ' +
              (e.peer ?? '—') +
              ' · intensidad ' +
              fmt(e.intensity) +
              ' · vínculo ' +
              (e.link || '—'),
          ),
        'Creencias',
        ...Object.entries(p.beliefs).map(
          ([k, v]) =>
            c.stations[k].name +
            ' · ' +
            v.origin +
            ' · ' +
            fmt(v.certainty) +
            ' · ' +
            (v.available ? 'libre' : 'ocupado'),
        ),
      ]
    if (i === 4)
      lines = [
        'Última evaluación · compromiso +0,11 al retomar',
        ...j.scores.map(
          (r) =>
            r.goal +
            ' ' +
            fmt(r.score) +
            ' · base ' +
            fmt(r.value) +
            ' · coste ' +
            fmt(r.cost) +
            ' · penalización ' +
            fmt(r.penalty) +
            '\n' +
            pairs(r.ps?.parts || {}) +
            ' · ajuste neto ' +
            fmt(r.ps?.sum || 0) +
            ' · recuerdo ' +
            (r.ps?.memory || '—') +
            ' · duración estimada ' +
            fmt(p.learn[r.key]?.duration || 10) +
            ' s',
        ),
      ]
    if (i === 5)
      lines = [
        'Experiencias simuladas · ' + p.serial,
        'Pendiente ' + p.plans.map((v) => v.key).join(', '),
        ...p.life.map(
          (e) =>
            fmt(e.at) +
            ' s · ' +
            e.cause +
            ' · ' +
            (e.goal || 'entorno') +
            ' · lugar ' +
            e.place.map(fmt).join(', '),
        ),
        'Recientes',
        ...p.episodes.map(
          (e) => fmt(e.at) + ' s · ' + e.cause + ' · ' + (e.goal || 'entorno'),
        ),
      ]
    if (i === 6)
      lines = [
        'Últimas 60 intervenciones · Familiaridad · ' + pairs(p.social),
        ...p.lines.map((l) => fmt(l.at) + ' s · ' + l.text),
      ]
    if (i === 7)
      lines = [
        text ||
          'A = 0,10 · B = deslizador. El ensayo usa copias y no modifica al agente.',
      ]
    if (i === 8)
      lines = [
        'Perfil dominante por motivación · sociabilidad',
        ...c.jobs.map(
          (x) =>
            x.name +
            ' · ' +
            Object.entries(x.psy.motives).sort((a, b) => b[1] - a[1])[0][0] +
            ' · ' +
            fmt(x.psy.traits.sociabilidad),
        ),
      ]
    el('out').innerText = lines.join('\n')
  }
}
