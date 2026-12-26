let ctx, master, buf, wind
export let sound = true,
  voice = false
export function init() {
  if (ctx) {
    ctx.resume()
    return
  }
  if (!window.AudioContext) return
  ctx = new AudioContext()
  master = ctx.createGain()
  master.connect(ctx.destination)
  buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  let d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  wind = noise(400, 0, 0)
  level(0)
}
let lastGain = -1,
  lastWind = -1
export function level(v) {
  if (master) {
    if (lastGain === sound && Math.abs(lastWind - v) < 0.002) return
    lastGain = sound
    lastWind = v
    master.gain.setTargetAtTime(sound ? 1 : 0, ctx.currentTime, 0.1)
    wind.gain.setTargetAtTime(v, ctx.currentTime, 0.4)
  }
}
export function toggle() {
  sound = !sound
  level(0.04)
  if (!sound) window.speechSynthesis?.cancel()
}
export function voices() {
  voice = !voice
}
export function speak(t) {
  if (voice && sound && window.speechSynthesis) {
    speechSynthesis.cancel()
    let s = new SpeechSynthesisUtterance(t)
    s.lang = 'es-CL'
    s.rate = 0.96
    speechSynthesis.speak(s)
  }
}
export function noise(f, v, d, tone = false) {
  if (!ctx || (!sound && d)) return
  let a = tone ? ctx.createOscillator() : ctx.createBufferSource(),
    g = ctx.createGain(),
    b = ctx.createBiquadFilter(),
    t = ctx.currentTime
  if (tone) {
    a.frequency.value = f
    a.frequency.exponentialRampToValueAtTime(f * 1.62, t + d * 0.32)
    a.frequency.exponentialRampToValueAtTime(f * 0.68, t + d)
    b.frequency.value = 1700
  } else {
    a.buffer = buf
    a.loop = true
    b.frequency.value = f
  }
  a.connect(b).connect(g).connect(master)
  g.gain.value = 0.0001
  a.start()
  if (d) {
    g.gain.linearRampToValueAtTime(v, t + d * 0.09)
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    a.stop(t + d)
  }
  return g
}
