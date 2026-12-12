export type PendulumState = [number, number, number, number]
export interface PendulumParams { gravity: number; l1: number; l2: number; m1: number; m2: number }

// Absolute angles measured from the downward vertical, with point masses and rigid massless rods.
export function derivatives([a, b, u, v]: PendulumState, {gravity: g, l1, l2, m1, m2}: PendulumParams): PendulumState {
  const d = a - b
  const c = Math.cos(d)
  const s = Math.sin(d)
  const denominator = m1 + m2 * s * s
  return [u, v,
    (-g * (m1 + m2) * Math.sin(a) + m2 * g * Math.sin(b) * c - m2 * s * (l2 * v * v + l1 * u * u * c)) / (l1 * denominator),
    ((m1 + m2) * (l1 * u * u * s + g * (Math.sin(a) * c - Math.sin(b))) + m2 * l2 * v * v * s * c) / (l2 * denominator),
  ]
}

export function integrate(state: PendulumState, p: PendulumParams, dt: number): PendulumState {
  const offset = (s: PendulumState, slope: PendulumState, scale: number): PendulumState =>
    [s[0] + slope[0] * scale, s[1] + slope[1] * scale, s[2] + slope[2] * scale, s[3] + slope[3] * scale]
  const k1 = derivatives(state, p)
  const k2 = derivatives(offset(state, k1, dt / 2), p)
  const k3 = derivatives(offset(state, k2, dt / 2), p)
  const k4 = derivatives(offset(state, k3, dt), p)
  const slope: PendulumState = [0, 1, 2, 3].map(i => (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6) as PendulumState
  return offset(state, slope, dt)
}

export function pendulumEnergy([a, b, u, v]: PendulumState, {gravity: g, l1, l2, m1, m2}: PendulumParams) {
  return ((m1 + m2) * l1 ** 2 * u ** 2 + m2 * l2 ** 2 * v ** 2) / 2 +
    m2 * l1 * l2 * u * v * Math.cos(a - b) - g * ((m1 + m2) * l1 * Math.cos(a) + m2 * l2 * Math.cos(b))
}

export type Wave = 'square' | 'triangle' | 'saw' | 'sine'
export function harmonics(wave: Wave, count: number, amplitude: number) {
  return Array.from({length: wave === 'sine' ? 1 : count}, (_, i) => {
    const n = wave === 'square' || wave === 'triangle' ? 2 * i + 1 : i + 1
    const coefficient = {
      square: 4 / (Math.PI * n),
      triangle: 8 * (-1) ** i / (Math.PI * n) ** 2,
      saw: 2 * (-1) ** i / (Math.PI * n),
      sine: 1,
    }[wave]
    return {n, amplitude: amplitude * coefficient}
  })
}

export function sampleWave(terms: ReturnType<typeof harmonics>, phase: number) {
  return terms.reduce((sum, term) => sum + term.amplitude * Math.sin(term.n * phase), 0)
}

export function lifeStep(cells: Uint8Array, width: number, height: number) {
  const next = new Uint8Array(cells.length)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let neighbors = 0
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx || dy) neighbors += cells[((y + dy + height) % height) * width + (x + dx + width) % width]
        }
      }
      const i = y * width + x
      next[i] = Number(neighbors === 3 || (cells[i] === 1 && neighbors === 2))
    }
  }
  return next
}

// Thin point lens in Einstein-radius units. Returns image radii on opposite sides of the lens.
export function imageRadii(sourceRadius: number, strength: number): [number, number] {
  const outer = (sourceRadius + Math.sqrt(sourceRadius ** 2 + 4 * strength)) / 2
  return [outer, outer === 0 ? 0 : -strength / outer]
}
