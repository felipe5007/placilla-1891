export const clothes = [
  'Vecina',
  'Sanitaria',
  'Balmacedista',
  'Congresista',
  'Oficial',
  'Corresponsal',
  'Rural',
  'Civil',
  'Sanitario',
]
export function identity(i, seed = 189104 + i * 7193) {
  let n = seed >>> 0
  const r = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
  const female = i < 2
  return {
    seed,
    female,
    age: 21 + Math.floor(r() * 37),
    height: Math.round(162 + r() * 20) - (female ? 6 : 0),
    build: Math.round(86 + 28 * r()),
    shoulder: 0.95 + 0.1 * r(),
    leg: 0.97 + 0.06 * r(),
    arm: 0.96 + 0.08 * r(),
    face: Math.round(91 + 18 * r()),
    jaw: 0.84 + 0.29 * r(),
    nose: 0.78 + 0.44 * r(),
    hair: Math.floor(r() * 4),
    brow: 0.7 + 0.6 * r(),
    beard: female ? 0 : Math.floor(r() * 4),
    tone: Math.floor(r() * 5),
    posture: Math.round(r() * 9) - 2,
    wear: Math.round(r() * 88),
    wet: r() * 0.22,
    cloth:
      i < 2 ? i : i === 2 ? 2 : i === 3 ? 3 : i % 9 === 0 ? 4 : 2 + (i % 2),
  }
}
const key = 'placilla.humans.4'
export function validated(i, o) {
  if (!Number.isInteger(o?.seed) || o.seed < 0 || o.seed > 4294967295)
    return null
  let d = identity(i, o.seed)
  const bounds = {
    age: [20, 65],
    tone: [0, 4],
    height: [150, 195],
    build: [80, 125],
    face: [85, 115],
    hair: [0, 3],
    beard: [0, 3],
    wear: [0, 100],
    posture: [-3, 12],
    cloth: [0, 8],
  }
  for (let [k, [lo, hi]] of Object.entries(bounds)) {
    if (!Number.isInteger(o[k]) || o[k] < lo || o[k] > hi) return null
    d[k] = o[k]
  }
  return d
}
export function read(i) {
  try {
    return (
      validated(i, JSON.parse(localStorage.getItem(key + i))) || identity(i)
    )
  } catch {
    return identity(i)
  }
}
export function write(i, p) {
  try {
    localStorage.setItem(key + i, JSON.stringify(p))
    return true
  } catch {
    return false
  }
}
