import { Canvas } from './labs/ui'
import type { ExhibitID } from './registry'

export function seeded(seed: number) {
  let value = seed >>> 0
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return value / 4294967296
  }
}

export const sky = (() => {
  const random = seeded(211)
  return Array.from({ length: 350 }, () => [random(), random(), random()] as const)
})()

function trace(ctx: CanvasRenderingContext2D, count: number, position: (t: number) => [number, number]) {
  ctx.beginPath()
  for (let i = 0; i <= count; i++) {
    const [x, y] = position(i / count)
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()
}

export function CoverArt({ id, color }: {id: ExhibitID; color: string}) {
  return <Canvas label="" paint={(ctx, w, h) => {
    const size = Math.min(w, h)
    ctx.translate(w / 2, h / 2)
    ctx.strokeStyle = color
    ctx.fillStyle = color
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, w * .55)
    glow.addColorStop(0, color + '26')
    glow.addColorStop(1, color + '00')
    ctx.fillStyle = glow
    ctx.fillRect(-w / 2, -h / 2, w, h)
    ctx.fillStyle = color
    if (id === 'chaos') {
      ctx.rotate(-.32)
      for (let i = 0; i < 19; i++) {
        ctx.globalAlpha = .15 + i * .023
        trace(ctx, 230, t => {
          const a = t * Math.PI * 2
          const r = size * (.26 + .05 * Math.sin(3 * a + i * .19))
          return [1.58 * r * Math.cos(a) + Math.cos(2.1 * a + i * .1) * size * .15, r * Math.sin(a) + Math.sin(a * 2.1 + i * .13) * size * .16]
        })
      }
      return
    }
    if (id === 'spacetime') {
      for (const [x, y, s] of sky.slice(0, 95)) {
        ctx.globalAlpha = s * .5
        ctx.fillRect((x - .5) * w, (y - .5) * h, 1, 1)
      }
      ctx.rotate(-.14)
      for (let i = 0; i < 27; i++) {
        ctx.globalAlpha = .13 + .33 * (1 - i / 27)
        ctx.beginPath()
        ctx.ellipse(0, 0, size * (.39 + i * .016), size * (.28 + i * .0024), 0, i < 17 ? Math.PI : 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.fillStyle = '#09090e'
      ctx.beginPath()
      ctx.arc(0, -.025 * size, size * .23, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = color
      ctx.shadowBlur = 12
      ctx.shadowColor = color
      ctx.beginPath()
      ctx.ellipse(0, size * .035, size * .57, size * .095, 0, 0, Math.PI)
      ctx.stroke()
      ctx.shadowBlur = 0
      return
    }
    if (id === 'waves') {
      for (let i = 0; i < 13; i++) {
        ctx.globalAlpha = .15 + i * .04
        trace(ctx, 180, t => [(t - .5) * w, Math.sin(t * 13 - i * .22) * (size * .15 + i) * Math.sin(t * Math.PI) + (i - 6) * size * .017])
      }
      return
    }
    if (id === 'life') {
      const random = seeded(907)
      const cell = Math.max(5, Math.round(size / 18))
      for (let y = -8; y <= 8; y++) for (let x = -13; x <= 13; x++) {
        const r = random()
        ctx.globalAlpha = r > .71 ? (1 - Math.min(1, Math.hypot(x / 15, y / 12))) * .95 : .07
        if (r > .71) ctx.fillRect(x * cell, y * cell, cell - 2, cell - 2)
        else ctx.strokeRect(x * cell, y * cell, cell - 2, cell - 2)
      }
      return
    }
    ctx.font = '10px "JetBrains Mono Variable", monospace'
    const labels = ['[ 101 ]', '0xE4', 'hello', '▧ 142', ' · VIBE', '0x9E', '9027', ' [ 87 ]', 'token', ' 2819 ']
    labels.forEach((label, i) => {
      const x = (i % 3 - 1.5) * Math.min(w * .28, 63) + (i % 2) * 10
      const y = (Math.floor(i / 3) - 1.7) * 22
      ctx.globalAlpha = .12 + (i % 4) * .085
      ctx.fillRect(x, y, 57, 17)
      ctx.globalAlpha = .5 + (i % 3) * .17
      ctx.fillText(label, x + 4, y + 12)
    })
  }}/>
}

export function StarField({ animated }: {animated: boolean}) {
  return <Canvas label="" animated={animated} paint={(ctx, w, h) => {
    const t = animated ? performance.now() * .00055 : 0
    for (const [x, y, v] of sky) {
      ctx.fillStyle = v > .85 ? '#b5a0ff' : '#c5c2de'
      ctx.globalAlpha = (.12 + v * .53) * (.76 + .24 * Math.sin(t + v * 34))
      ctx.beginPath()
      ctx.arc(x * w, y * h, v > .92 ? 1.15 : .57, 0, Math.PI * 2)
      ctx.fill()
    }
  }}/>
}
