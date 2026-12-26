import * as T from 'three'
// Rings in rest space, ascending Y. Each ring can blend adjacent joints.
export function workshop(lod, p, mode) {
  const pos = [],
    idx = [],
    rgb = [],
    bones = [],
    weights = [],
    finish = [],
    sole = []
  const N = [24, 10, 7, 5][lod],
    col = new T.Color(),
    dust = new T.Color(0x998060)
  const palette = [
    0xbf8768, 0x322421, 0x364359, 0xebe2ca, 0x543828, 0xb08a4c, 0x876042,
    0x484645, 0x823e30, 0x282120, 0x9c564b, 0xeee1c9, 0x583e28, 0x22242a,
    0x202333, 0x9d8668,
  ]
  const colors = palette.slice(),
    rough = [
      0.7, 0.93, 0.96, 0.9, 0.64, 0.41, 0.8, 0.98, 0.87, 0.86, 0.65, 0.45, 0.47,
      0.6, 0.95, 0.9,
    ]
  const worn = p.wear * 0.01
  function loft(b, c, rows, n = N, warp = null, power = 1) {
    if (lod === 3 && rows.length >= 5 && !warp)
      rows = rows.filter((r, i) => i % 2 === 0 || i === rows.length - 1)
    let start = pos.length / 3
    for (let j = 0; j < rows.length; j++) {
      const [y, w, d, x = 0, z = 0, B = b] = rows[j]
      const [a, e, t] = Array.isArray(B) ? B : [B, B, 0]
      for (let k = 0; k < n; k++) {
        let angle = (2 * Math.PI * k) / n,
          s = Math.sin(angle),
          f = Math.cos(angle)
        const curve = (u) => Math.sign(u) * Math.abs(u) ** power
        let q = [x + w * curve(s), y, z + d * curve(f), 1]
        if (warp) warp(q, s, f, j, angle)
        let id = pos.length / 3
        pos.push(...q.slice(0, 3))
        bones.push(a, e, 0, 0)
        weights.push(1 - t, t, 0, 0)
        if (q[1] < 0.005) sole.push(id)
        const fabric = [2, 3, 7, 8, 14, 15].includes(c),
          dirty = fabric || c === 4 || c === 13
        let noise = Math.sin(73 * k + 53 * j + 17 * x)
        col.setHex((mode === 'materials' ? palette : colors)[c])
        if (dirty)
          col.lerp(
            dust,
            worn * (0.03 + 0.19 * Math.max(0, 1 - q[1] * 2) + 0.035 * noise),
          )
        col.multiplyScalar(
          q[3] *
            (1 + (fabric ? 0.055 : 0.016) * noise) *
            (dirty ? 1 - p.wet * 0.55 : 1),
        )
        rgb.push(col.r, col.g, col.b)
        finish.push(
          rough[c] - (dirty ? p.wet : 0),
          c === 5 ? 0.64 : 0,
          fabric ? 1 : 0,
        )
        if (j) {
          let l = start + j * n + ((k + 1) % n)
          idx.push(id - n, l - n, id, id, l - n, l)
        }
      }
    }
    const last = start + (rows.length - 1) * n
    for (let k = 1; k < n - 1; k++)
      idx.push(start, start + k + 1, start + k, last, last + k, last + k + 1)
  }
  function oval(
    b,
    c,
    x,
    y,
    z,
    w,
    h,
    d,
    tilt = 0,
    n = [12, 6, 5, 4][lod],
    m = Math.ceil(n * 0.58),
  ) {
    const rows = []
    for (let j = 0; j <= m; j++) {
      let a = Math.PI * (j / m - 0.5),
        r = Math.max(0.01, Math.cos(a))
      rows.push([y + h * Math.sin(a), w * r, d * r, x, z])
    }
    loft(b, c, rows, n, (q) => (q[1] += (q[0] - x) * tilt))
  }
  function done() {
    let g = new T.BufferGeometry()
    for (let [name, data, len] of [
      ['position', pos, 3],
      ['color', rgb, 3],
      ['skinWeight', weights, 4],
      ['finish', finish, 3],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(data, len))
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(bones, 4))
    g.setIndex(idx)
    g.computeVertexNormals()
    g.userData.sole = sole
    return g
  }
  return { loft, oval, done, colors, N, lod, p, mode }
}
export function surface() {
  const m = new T.MeshStandardMaterial({ vertexColors: true })
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute vec3 finish; varying vec3 textile; varying vec3 rest;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ntextile=finish;rest=position;',
      )
    s.fragmentShader =
      'varying vec3 textile; varying vec3 rest;\n' +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor=textile.x;',
        )
        .replace(
          '#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\nmetalnessFactor=textile.y;',
        )
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\nfloat weave=sin(rest.y*1700.)*sin((rest.x+rest.z)*1500.); diffuseColor.rgb*=1.+.066*textile.z*weave*(1.-smoothstep(.0005,.003,length(fwidth(rest))));',
        )
  }
  return m
}
