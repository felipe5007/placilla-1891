import * as T from 'three'
export function random(seed) {
  return (n) =>
    ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) *
    (n ?? 1)
}
export function canvasMap(n, fn) {
  let c = document.createElement('canvas')
  c.width = c.height = n
  fn(c.getContext('2d'), n)
  let map = new T.CanvasTexture(c)
  map.wrapT = map.wrapS = T.RepeatWrapping
  map.anisotropy = 4
  return map
}
export function grain(wood = false) {
  const r = random(62)
  return canvasMap(512, (g, n) => {
    g.fillStyle = '#c4c4c4'
    g.fillRect(0, 0, n, n)
    for (let k of [8, 32, 128, 512]) {
      let c = document.createElement('canvas')
      c.width = c.height = k
      let ctx = c.getContext('2d'),
        img = ctx.createImageData(k, k)
      for (let i = 0; i < img.data.length; i += 4) {
        img.data.fill(50 + r(205), i, i + 3)
        img.data[i + 3] = 255
      }
      ctx.putImageData(img, 0, 0)
      g.globalAlpha = wood ? 0.19 : 0.28
      g.drawImage(c, 0, 0, n, n)
    }
    g.globalAlpha = 1
    for (let i = 0; i < (wood ? 3200 : 8500); i++) {
      let x = r(n),
        y = r(n)
      g.fillStyle = i % 2 ? '#4545454d' : '#ffffff66'
      if (wood) g.fillRect(x, y, r(85), r(2))
      else {
        g.beginPath()
        g.ellipse(x, y, 0.35 + r(2), 0.28 + r(1.1), r(6), 0, 7)
        g.fill()
      }
    }
  })
}
