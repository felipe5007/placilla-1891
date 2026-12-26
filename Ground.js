// Surface shared by the renderer, camera, foot contacts and slope tests.
const { sin, cos, exp, sqrt, abs, hypot, max, min, floor } = Math
export const ease = (x) => {
  x = min(1, max(0, x))
  return x * x * (3 - 2 * x)
}
export const road = (z) =>
  2 * sin(0.14 * z) + ease((abs(z) - 16) / 14) * 3.4 * sin(0.074 * z)
export const ravine = (z) => -38 + 6 * sin(0.075 * z) + 1.7 * sin(0.185 * z)
export const trail = (x) => 27 + 5 * sin(x * 0.105) + x * 0.185
export const path = (x, z) =>
  min(abs(x - road(z)), abs(z + 8 + 0.21 * x) + 0.58, abs(z - trail(x)) + 0.94)
const bell = (x, z, a, b, s, t) =>
  exp(-(((x - a) / s) ** 2 + ((z - b) / t) ** 2))
function form(x, z) {
  let d = hypot(x, z),
    f = ease((d - 18) / 32)
  let v =
    0.32 * sin(z * 0.16 + x * 0.096) +
    0.15 * cos(0.23 * z - 0.12 * x) +
    0.035 * sin(0.95 * x) * cos(0.71 * z)
  let saddle =
    13 * bell(x, z, 53, 31, 21, 29) +
    8 * bell(x, z, 33, -55, 29, 17) +
    6 * bell(x, z, -52, -33, 23, 36) +
    9 * bell(x, z, -28, 60, 41, 18)
  let drainage =
    -5.15 * exp(-(((x - ravine(z)) / 7.8) ** 2)) * (0.92 + 0.14 * cos(0.09 * z))
  let ridge =
    ease((d - 51) / 68) *
    (11 +
      5.8 * sin(0.052 * x + 0.034 * z) +
      4.8 * cos(0.089 * z - 0.04 * x) +
      3.2 * sin(0.154 * x + 0.082 * z) +
      1.1 * cos(0.37 * z + 0.22 * x))
  let far =
    ease((d - 105) / 65) *
    (20 +
      6 * sin(0.031 * x - 0.026 * z) +
      7 * cos(0.072 * z) +
      2.3 * sin(0.18 * x + 0.1 * z) +
      1.6 * cos(0.31 * x + 0.24 * z))
  let y =
    v +
    f *
      (saddle +
        drainage +
        0.7 * sin(0.11 * x + 0.18 * z) +
        0.39 * sin(0.36 * x) * cos(0.24 * z)) +
    ridge +
    far
  for (let [a, b, w, l] of [
    [-19, 7, 10, 4],
    [16, -20, 5, 4],
    [9, 5, 6, 6],
    [-13, -16, 6, 5],
    [-23, 22, 5, 4],
  ]) {
    let blend = ease(max(abs(x - a) - w, abs(z - b) - l) / 4)
    y =
      y * blend +
      (1 - blend) *
        (0.32 * sin(b * 0.16 + a * 0.096) + 0.15 * cos(0.23 * b - 0.12 * a))
  }
  return y
}
export const axis = []
for (let i = -120; i <= 120; i++)
  axis.push(
    abs(i) <= 66
      ? i
      : Math.sign(i) * (66 + (abs(i) - 66) * 1.1 + (abs(i) - 66) ** 2 * 0.041),
  )
export const heights = axis.map((z) => axis.map((x) => form(x, z)))
export function h(x, z) {
  if (abs(x) > 65 || abs(z) > 65) return form(x, z)
  let i = floor(x),
    j = floor(z),
    u = x - i,
    v = z - j
  i += 120
  j += 120
  let a = heights[j],
    b = heights[j + 1]
  return u + v <= 1
    ? a[i] * (1 - u - v) + a[i + 1] * u + b[i] * v
    : b[i + 1] * (u + v - 1) + a[i + 1] * (1 - v) + b[i] * (1 - u)
}
export const gradient = (x, z) =>
  hypot(h(x + 0.5, z) - h(x - 0.5, z), h(x, z + 0.5) - h(x, z - 0.5))
