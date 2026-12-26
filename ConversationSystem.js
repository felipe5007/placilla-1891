export function dialogue(j, w, turn, peer) {
  let p = j.psy,
    b = p.bio,
    k = j.uid + '-' + turn
  if (p.lines[0]?.k === k) return p.lines[0].text
  let h = (p.threads[peer.id] ??= { visits: 0 })
  let id = Math.min(j.uid, peer.uid)
  if (h.id !== id) {
    let topic =
      j.n.sed > 0.6
        ? 'agua'
        : p.body > 0.35
          ? 'ánimo'
          : p.plans.length
            ? 'pendiente'
            : 'oficio'
    if (h.topic === topic) topic = topic === 'agua' ? 'oficio' : 'agua'
    h = {
      id,
      visits: h.visits + 1,
      topic,
      previous: h.topic,
      at: w.time,
      lines: [],
    }
    p.threads[peer.id] = peer.psy.threads[j.id] = h
  }
  let water = j.known[1],
    name = peer.name.split(' ')[0]
  let question = {
    agua: '¿Sabes dónde hay agua?',
    ánimo: 'Estoy intranquilo. ¿Cómo te encuentras?',
    pendiente: '¿Puedes orientarme con una tarea?',
    oficio: '¿En qué trabajabas antes?',
  }
  let answer = {
    agua: water
      ? 'Recuerdo el bebedero cerca de las mesas. ' +
        (water.available ? 'Lo vi libre.' : 'Podría estar ocupado.')
      : 'Todavía no sé dónde queda.',
    ánimo:
      p.body > 0.32 ? 'También estoy en alerta.' : 'Estoy más tranquilo ahora.',
    pendiente:
      j.n.cansancio > 0.7
        ? 'Necesito descansar primero.'
        : 'Cuéntame al terminar.',
    oficio: 'En ' + b.origin + ' trabajaba de ' + b.job + '.',
  }
  let phrase =
    turn === 0
      ? (h.visits > 1
          ? 'Nos vemos otra vez, ' + name + '. '
          : 'Buenas, ' + name + '. ') + question[h.topic]
      : turn === 1
        ? answer[h.topic]
        : h.topic === 'agua'
          ? 'Gracias, voy a tenerlo presente.'
          : 'Hasta luego, ' + name + '.'
  let bond = p.net?.edges[peer.id]
  if (w.society?.on && turn === 0 && bond?.thanks > 0.1)
    phrase = 'Agradezco el auxilio de antes. ' + phrase
  if (w.society?.on && turn === 2 && bond?.shared)
    phrase = 'Como cuando preparamos las raciones. ' + phrase
  let text = j.name + ' · ' + phrase
  if (p.lines.some((l) => l.text === text)) w.stats.repeats++
  h.lines.push(text)
  peer.psy.threads[j.id] = h
  w.transcript.push({ speaker: j.id, listener: peer.id, text, at: w.time })
  for (let a of [j, peer]) {
    a.psy.lines.unshift({ k, at: w.time, text })
    a.psy.lines.length = Math.min(60, a.psy.lines.length)
  }
  return text
}
