import { useEffect, useRef, useState } from 'react'
import { sky } from '../art'
import { useQuiet } from '../motion'
import { imageRadii } from './math'
import { Canvas, Range, Stage, Switch, type Painter } from './ui'

const defaults = { angle: 21, lens: 1, brightness: 1, disk: true, stars: true }
export default function Spacetime() {
  const quiet = useQuiet()
  const [running, setRunning] = useState(!quiet)
  const [config, setConfig] = useState(defaults)
  const phase = useRef(0)
  useEffect(() => { if (quiet) setRunning(false) }, [quiet])
  const paint: Painter = (ctx, w, h, dt) => {
    const radius = Math.min(w, h)
    const einstein = radius * .18
    const silhouette = radius * .163
    const tilt = config.angle * Math.PI / 180
    if (running) phase.current = (phase.current + dt * .65) % (Math.PI * 2)
    ctx.fillStyle = '#080710'
    ctx.fillRect(0, 0, w, h)
    ctx.translate(w / 2, h / 2)
    if (config.stars) {
      for (const [x, y, s] of sky) {
        const bx = (x - .5) * w
        const by = (y - .5) * h
        const b = Math.hypot(bx, by)
        if (b === 0) continue
        const [outside, inside] = imageRadii(b / einstein, config.lens)
        ctx.fillStyle = s > .8 ? '#e5c4ff' : '#c0b4db'
        for (const [index, image] of [outside, inside].entries()) {
          if (image === 0) continue
          ctx.globalAlpha = (.21 + .68 * s) * (index === 0 ? 1 : .44)
          ctx.beginPath()
          ctx.arc(bx / b * image * einstein, by / b * image * einstein, .38 + s * 1.03, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    ctx.globalAlpha = 1
    if (config.disk) {
      ctx.rotate(-.12)
      const halo = ctx.createRadialGradient(0, 0, silhouette * .85, 0, 0, radius * .47)
      halo.addColorStop(0, '#d797fd26')
      halo.addColorStop(.22, '#a35ee741')
      halo.addColorStop(1, '#793aab00')
      ctx.globalAlpha = Math.min(1, config.brightness)
      ctx.save()
      ctx.scale(1.18, .76)
      ctx.fillStyle = halo
      ctx.fillRect(-radius / 2, -radius / 2, radius, radius)
      ctx.restore()
      for (let i = 0; i < 52; i++) {
        const r = radius * (.17 + i * .0064)
        const fade = 1 - i / 52
        ctx.strokeStyle = i % 3 ? '#cb83ff' : '#ffe4fe'
        ctx.globalAlpha = Math.min(.75, fade * .32 * config.brightness)
        ctx.lineWidth = i % 5 ? 1 : 2
        ctx.beginPath()
        ctx.ellipse(0, radius * .025, r, r * (.86 + .02 * Math.sin(i * .44)), 0, Math.PI, 2 * Math.PI)
        ctx.stroke()
      }
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = '#030306'
    ctx.beginPath()
    ctx.arc(0, 0, silhouette, 0, Math.PI * 2)
    ctx.fill()
    if (config.disk) {
      ctx.shadowBlur = 9
      ctx.shadowColor = '#b75cfa'
      for (let i = 0; i < 64; i++) {
        const r = radius * (.171 + i * .0064)
        const glow = .75 + .25 * Math.sin(i * .52 + phase.current * 2)
        ctx.globalAlpha = Math.min(.82, (1 - i / 65) * .38 * glow * config.brightness)
        ctx.strokeStyle = i % 7 ? '#d794ff' : '#fff0fe'
        ctx.lineWidth = i % 4 ? .9 : 1.7
        ctx.beginPath()
        ctx.ellipse(0, radius * .025, r, r * Math.sin(tilt), 0, 0, Math.PI)
        ctx.stroke()
      }
    }
  }
  return <Stage running={running} toggle={() => setRunning(!running)}
    reset={() => {setConfig(defaults); phase.current = 0; setRunning(!quiet)}} status="薄透镜近似 + 艺术盘面" controls={<>
      <Range label="盘面倾角（相对边缘）" min={2} max={80} step={1} value={config.angle} unit="°" disabled={!config.disk} onChange={angle => setConfig({...config, angle})}/>
      <Range label="透镜强度 k" min={0} max={2.5} step={.05} value={config.lens} disabled={!config.stars} onChange={lens => setConfig({...config, lens})}/>
      <Range label="盘面亮度" min={.15} max={2} step={.05} value={config.brightness} disabled={!config.disk} onChange={brightness => setConfig({...config, brightness})}/>
      <Switch label="艺术化吸积盘" value={config.disk} onChange={disk => setConfig({...config, disk})}/>
      <Switch label="透镜背景星空" value={config.stars} onChange={stars => setConfig({...config, stars})}/>
      <p className="helper">仅星点像的位置来自弱场透镜方程。中心遮罩、亮度与盘面形态为示意。</p>
    </>}><Canvas label="黑洞艺术化吸积盘与薄透镜背景星像" animated={running && config.disk} paint={paint}/></Stage>
}
