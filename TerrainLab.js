export const surfaces = {
  Plano: () => 0,
  Subida: (x, z) => 0.16 * z + 0.055 * x,
  Bajada: (x, z) => -0.16 * z - 0.055 * x,
  Rocas: (x, z) =>
    0.051 * Math.sin(x * 9 + z * 4) * Math.cos(7 * z) +
    0.022 * Math.sin(x * 13 - z * 8),
  Escalones: (x, z) => 0.085 * Math.floor((z + 0.22) / 0.45),
  Irregular: (x, z) =>
    0.048 * Math.sin(x * 5.1 + z * 2.1) +
    0.036 * Math.sin(6 * z - 2 * x) +
    0.019 * Math.cos(x * 9),
}
