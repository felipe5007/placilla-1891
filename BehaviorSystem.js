import { r } from './TerrainManager'
export function choose(a, i, { t, panic, stage, choice, fallen }) {
  if (a.routed) return
  if (t > a.until) {
    a.until = t + 2 + r(4)
    a.X = a.u
    a.Z = a.v
    if (i < 4) {
      a.state = panic ? 'preocupación' : 'espera'
      if (i === 1 && choice === 'call' && stage === 4) {
        a.X = -1
        a.Z = -3
        a.state = 'auxilio'
      }
    } else if (i === 4) {
      a.state = fallen ? 'herido' : 'auxilio'
      if (!fallen) {
        a.X = 1
        a.Z = -12
      }
    } else if (panic) {
      a.state = [
        'huida',
        'miedo',
        'refugio',
        'confusión',
        'rendición',
        'agotamiento',
        'auxilio',
        'desorientación',
      ][i % 8]
      if (i % 8 === 0 || i % 8 === 2 || i % 8 === 6) {
        a.X = i % 8 === 6 ? -2 + r(2) : r(6) - 3
        a.Z = i % 8 === 6 ? -3 + r(2) : i % 8 === 0 ? 26 : -15
      }
      if (i % 8 === 3 || i % 8 === 7) {
        a.X += r(10) - 5
        a.Z += r(10) - 5
      }
    } else {
      a.state = 'paseo'
      a.X = a.home[0] + r(5) - 2.5
      a.Z = a.home[1] + r(9) - 4.5
    }
  }
}
