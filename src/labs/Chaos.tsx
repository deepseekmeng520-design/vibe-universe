import { useEffect, useRef, useState } from 'react'
import { useQuiet } from '../motion'
import { integrate, pendulumEnergy, type PendulumState } from './math'
import { Canvas, grid, Range, Stage, Switch, type Painter } from './ui'

const defaults = { gravity: 9.81, l1: 1.2, l2: 1, m1: 1, m2: 1, a: 138, b: 109, speed: 1 }
const rad = Math.PI / 180
const hStep = 1 / 360
const epsilon = .01
type Point = [number, number]
const colors = ['#b5a0ff', '#7ce4ed']
const makeModel = (config: typeof defaults) => ({
  states: [[config.a * rad, config.b * rad, 0, 0], [(config.a + epsilon) * rad, config.b * rad, 0, 0]] as PendulumState[],
  trails: [[], []] as Point[][], time: 0, carry: 0,
})

export default function Chaos() {
  const quiet = useQuiet()
  const [running, setRunning] = useState(!quiet)
  const [compare, setCompare] = useState(true)
  const [config, setConfig] = useState(defaults)
  const [stats, setStats] = useState({time: 0, separation: 0, drift: 0})
  const model = useRef(makeModel(defaults))
  useEffect(() => { if (quiet) setRunning(false) }, [quiet])

  const apply = (next: typeof defaults, restart = true) => {
    setConfig(next)
    if (restart) {
      model.current = makeModel(next)
      setStats({time: 0, separation: 0, drift: 0})
    }
  }
  const paint: Painter = (ctx, w, h, dt) => {
    const current = model.current
    const pivot: Point = [w / 2, h * .47]
    const scale = Math.min(w * .43, h * .41) / (config.l1 + config.l2)
    const position = ([a, b]: PendulumState): [Point, Point] => {
      const x1 = config.l1 * Math.sin(a)
      const y1 = config.l1 * Math.cos(a)
      return [[x1, y1], [x1 + config.l2 * Math.sin(b), y1 + config.l2 * Math.cos(b)]]
    }
    const previousTime = current.time
    if (running && dt > 0) {
      current.carry += dt * config.speed
      while (current.carry >= hStep) {
        current.states = current.states.map(s => integrate(s, config, hStep))
        current.time += hStep
        current.carry -= hStep
      }
      for (let i = 0; i < 2; i++) {
        const trail = current.trails[i]
        trail.push(position(current.states[i])[1])
        if (trail.length > 300) trail.shift()
      }
      if (Math.floor(current.time * 5) !== Math.floor(previousTime * 5)) {
        const ends = current.states.map(state => position(state)[1])
        const initial = pendulumEnergy([config.a * rad, config.b * rad, 0, 0], config)
        const denominator = config.gravity * ((config.m1 + config.m2) * config.l1 + config.m2 * config.l2)
        setStats({time: current.time, separation: Math.hypot(ends[0][0] - ends[1][0], ends[0][1] - ends[1][1]), drift: Math.abs(pendulumEnergy(current.states[0], config) - initial) / denominator})
      }
    }
    grid(ctx, w, h)
    ctx.translate(...pivot)
    for (let i = compare ? 1 : 0; i >= 0; i--) {
      const color = colors[i]
      const trail = current.trails[i]
      ctx.lineWidth = 1.3
      ctx.strokeStyle = color
      for (let j = 1; j < trail.length; j++) {
        ctx.globalAlpha = .65 * j / trail.length
        ctx.beginPath()
        ctx.moveTo(trail[j - 1][0] * scale, trail[j - 1][1] * scale)
        ctx.lineTo(trail[j][0] * scale, trail[j][1] * scale)
        ctx.stroke()
      }
      const [p1, p2] = position(current.states[i])
      ctx.globalAlpha = i ? .68 : 1
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(p1[0] * scale, p1[1] * scale)
      ctx.lineTo(p2[0] * scale, p2[1] * scale)
      ctx.stroke()
      ctx.fillStyle = color
      for (const [p, mass] of [[p1, config.m1], [p2, config.m2]] as const) {
        ctx.beginPath()
        ctx.arc(p[0] * scale, p[1] * scale, 4 + 3 * Math.sqrt(mass), 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = '#eeefff'
    ctx.beginPath()
    ctx.arc(0, 0, 3, 0, Math.PI * 2)
    ctx.fill()
  }
  return <Stage running={running} toggle={() => setRunning(!running)} reset={() => {apply(defaults); setCompare(true); setRunning(!quiet)}}
    status={stats.time.toFixed(1) + ' s · RK4'} controls={<>
      <Switch label="对照摆（+0.01°）" value={compare} onChange={setCompare}/>
      <Range label="重力" min={1.62} max={24.79} step={.01} value={config.gravity} unit=" m/s²" onChange={gravity => apply({...config, gravity})}/>
      <Range label="摆长 L₁" min={.4} max={2} step={.05} value={config.l1} unit=" m" onChange={l1 => apply({...config, l1})}/>
      <Range label="摆长 L₂" min={.4} max={2} step={.05} value={config.l2} unit=" m" onChange={l2 => apply({...config, l2})}/>
      <Range label="质量 m₁" min={.25} max={4} step={.05} value={config.m1} unit=" kg" onChange={m1 => apply({...config, m1})}/>
      <Range label="质量 m₂" min={.25} max={4} step={.05} value={config.m2} unit=" kg" onChange={m2 => apply({...config, m2})}/>
      <Range label="初始角度 θ₁" min={-180} max={180} step={1} value={config.a} unit="°" onChange={a => apply({...config, a})}/>
      <Range label="初始角度 θ₂" min={-180} max={180} step={1} value={config.b} unit="°" onChange={b => apply({...config, b})}/>
      <Range label="时间速度" min={.25} max={2} step={.25} value={config.speed} unit="×" onChange={speed => apply({...config, speed}, false)}/>
    </>}>
    <Canvas label="双摆运动与末端轨迹。紫色是原始摆，青色是对照摆。" animated={running} paint={paint}/>
    <div className="plot-legend mono"><span>归一化能量漂移 {stats.drift.toExponential(1)}</span>{compare && <span>末端距离 {stats.separation.toFixed(3)} m</span>}</div>
  </Stage>
}
