import * as T from 'three'
// Low-poly swept profiles shared by all 84 instances.
export function column(rows, n = 7) {
  const pos = [],
    idx = []
  rows.forEach(([y, w, d, z = 0], j) => {
    for (let i = 0; i < n; i++) {
      let a = (i * 2 * Math.PI) / n,
        k = j * n + i,
        l = j * n + ((i + 1) % n)
      pos.push(Math.sin(a) * w, y, z + Math.cos(a) * d)
      if (j) idx.push(k - n, l - n, k, k, l - n, l)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
