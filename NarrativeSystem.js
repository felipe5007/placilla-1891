import { sites, roles, titles } from './story'
export const routes = {
  help: [10, 'Abre paso hacia el puesto de socorro'],
  call: [1, 'Avisa a Inés'],
  leave: [5, 'Refúgiate junto a las cajas'],
}
export function objective(role, stage, choice) {
  const R = roles[role]
  return [
    [R[3], 'Habla con ' + sites[R[3]][2]],
    [R[4], R[5]],
    [9, 'Encuentra a Mateo en el camino'],
    routes[choice],
    [11, 'Llega a la bandera del valle'],
  ][stage]
}
export function transition(current, next, role, choice, events) {
  if (next !== current + 1 || !titles[next]) throw Error('Transición inválida')
  let [target, goal] = objective(role, next, choice)
  events.emit('chapter', { stage: next, goal, target })
  return { stage: next, goal, target }
}
export function decodeSave(raw) {
  try {
    let d = JSON.parse(raw)
    if (
      ![0, 1, 2].includes(d.letter) ||
      !Number.isInteger(d.role) ||
      !roles[d.role] ||
      !Number.isInteger(d.stage) ||
      !titles[d.stage]
    )
      return null
    if (d.stage >= 3 ? !Object.hasOwn(routes, d.choice) : d.choice !== '')
      return null
    if (
      ![
        'x',
        'z',
        't',
        'age',
        'pitch',
        'yaw',
        'injury',
        'stress',
        'stamina',
        'heat',
        'after',
        'march',
      ].every((k) => Number.isFinite(d[k])) ||
      Math.max(Math.abs(d.x), Math.abs(d.z)) > 59
    )
      return null
    if (
      !Array.isArray(d.record) ||
      !d.record.every((s) => typeof s === 'string') ||
      !Array.isArray(d.party) ||
      d.party.length !== 24 ||
      !d.party.every(
        (a) =>
          Array.isArray(a) &&
          a.length === 3 &&
          a.every(Number.isFinite) &&
          Number.isInteger(a[2]) &&
          a[2] >= 0 &&
          a[2] <= 4,
      )
    )
      return null
    ;[d.target, d.goal] = objective(d.role, d.stage, d.choice)
    return d
  } catch {
    return null
  }
}
