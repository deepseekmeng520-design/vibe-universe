import {describe, expect, it} from 'vitest'
import {derivatives, harmonics, imageRadii, integrate, lifeStep, pendulumEnergy, sampleWave, type PendulumState} from './math'
import {height, seedPattern, width} from './patterns'

describe('double pendulum', () => {
  const config = { gravity: 9.81, l1: 1.2, l2: 1, m1: 1, m2: 1 }
  it('keeps the resting vertical state fixed', () => {
    expect(derivatives([0, 0, 0, 0], config).map(Math.abs)).toEqual([0, 0, 0, 0])
  })
  it('conserves energy to within 1e-6 of the physical energy scale over 20 simulated seconds', () => {
    let state: PendulumState = [138 * Math.PI / 180, 109 * Math.PI / 180, 0, 0]
    const initial = pendulumEnergy(state, config)
    const scale = config.gravity * ((config.m1 + config.m2) * config.l1 + config.m2 * config.l2)
    let maximum = 0
    for (let i = 0; i < 7200; i++) {
      state = integrate(state, config, 1 / 360)
      maximum = Math.max(maximum, Math.abs(pendulumEnergy(state, config) - initial) / scale)
    }
    expect(maximum).toBeLessThan(1e-6)
  })
})
describe('Fourier series', () => {
  it('uses odd harmonics with the correct signs for triangle and square waves', () => {
    expect(harmonics('square', 3, 1).map(t => t.n)).toEqual([1, 3, 5])
    expect(harmonics('triangle', 2, 1)[1].amplitude).toBeCloseTo(-8 / (3 * Math.PI) ** 2)
    expect(sampleWave(harmonics('sine', 5, 2), Math.PI / 2)).toBeCloseTo(2)
  })
  it('approximates a square wave away from discontinuities', () => {
    expect(sampleWave(harmonics('square', 32, 1), Math.PI / 2)).toBeCloseTo(1, 1)
  })
})
describe('thin point lens', () => {
  it('recovers the source angle when substituting either image into the lens equation', () => {
    for (const angle of imageRadii(.7, 1.2)) expect(angle - 1.2 / angle).toBeCloseTo(.7)
    expect(imageRadii(0, 1)).toEqual([1, -1])
    expect(imageRadii(2, 0)).toEqual([2, -0])
  })
})
describe('Conway Life', () => {
  const step = (cells: Uint8Array) => lifeStep(cells, width, height)
  it('returns a blinker to its starting state after two steps', () => {
    const start = seedPattern('blinker')
    expect(step(start)).not.toEqual(start)
    expect(step(step(start))).toEqual(start)
  })
  it('translates a glider diagonally in four generations', () => {
    const start = seedPattern('glider')
    let end = start
    for (let i = 0; i < 4; i++) end = step(end)
    expect(end).toEqual(start.map((_, i) => start[i - width - 1] ?? 0))
  })
  it('supports births across the wrapped edges', () => {
    const cells = new Uint8Array(25)
    for (const i of [24, 20, 4]) cells[i] = 1
    expect(lifeStep(cells, 5, 5)[0]).toBe(1)
  })
  it('emits a glider and restores the Gosper gun after 30 generations', () => {
    const start = seedPattern('gun')
    expect(start.reduce((sum, n) => sum + n, 0)).toBe(36)
    let end = start
    for (let i = 0; i < 30; i++) end = step(end)
    expect(end.reduce((sum, n) => sum + n, 0)).toBe(41)
    start.forEach((cell, i) => { if (cell) expect(end[i]).toBe(1) })
  })
})
