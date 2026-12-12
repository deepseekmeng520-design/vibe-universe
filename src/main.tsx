import { Suspense, useEffect, useRef, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { Activity, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Atom, CircleHelp, FlaskConical, Menu, X } from 'lucide-react'
import { domAnimation, LazyMotion, MotionConfig, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/jetbrains-mono'
import { CoverArt, StarField } from './art'
import { MotionSettings, useQuiet } from './motion'
import { exhibits, type Exhibit } from './registry'
import './styles.css'

const getRoute = () => location.hash.slice(1) || '/'
const exhibitLink = (id: string) => '#/lab/' + id
const accent = (exhibit: Exhibit) => ({'--accent': exhibit.color} as CSSProperties)

function Header({ route, quiet, toggleMotion }: {route: string; quiet: boolean; toggleMotion: () => void}) {
  const [menu, setMenu] = useState(false)
  const home = route === '/'
  const gallery = route === '/exhibits' || route.startsWith('/lab/')
  return <header className="header">
    <div className="shell header-inner">
      <a className="brand" href="#/" aria-label="VIBE 万物有理首页" onClick={() => setMenu(false)}><span className="brand-icon"><Atom size={21}/></span><strong>VIBE</strong><span className="brand-cn">万物有理</span></a>
      <button className="icon-button mobile-menu" onClick={() => setMenu(!menu)} aria-label={menu ? '关闭导航' : '打开导航'} aria-expanded={menu}>{menu ? <X size={20}/> : <Menu size={20}/>}</button>
      <nav className={menu ? 'nav open' : 'nav'} aria-label="主导航">
        <a className={home ? 'active' : ''} aria-current={home ? 'page' : undefined} href="#/" onClick={() => setMenu(false)}>首页</a>
        <a className={gallery ? 'active' : ''} aria-current={gallery ? 'location' : undefined} href="#/exhibits" onClick={() => setMenu(false)}>实验展厅</a>
        <a className={route === '/about' ? 'active' : ''} aria-current={route === '/about' ? 'page' : undefined} href="#/about" onClick={() => setMenu(false)}>关于项目</a>
      </nav>
      <button className="motion-button" onClick={toggleMotion} aria-pressed={quiet} aria-label="减少动态效果" title="切换减少动态效果"><Activity size={15}/><span>{quiet ? '低动态' : '动态模式'}</span></button>
    </div>
  </header>
}
function Footer() {
  return <footer className="footer"><div className="shell footer-inner"><a className="brand" href="#/"><span className="brand-icon"><Atom size={19}/></span><strong>VIBE</strong><span className="brand-cn">万物有理</span></a>
    <span>一个开放的交互科学实验馆</span><span className="mono">PHASE 01 / 2026</span></div></footer>
}
function Home() {
  const quiet = useQuiet()
  const [hasArt, setHasArt] = useState(true)
  return <section className="hero">
    <div className="hero-stars" aria-hidden="true"><StarField animated={!quiet}/></div>
    <div className="shell hero-inner">
      <div className="hero-visual" aria-hidden="true">
        {hasArt ? <img src={import.meta.env.BASE_URL + 'art/horizon.webp'} alt="" fetchPriority="high" onError={() => setHasArt(false)}/> : <CoverArt id="spacetime" color="#a785ff"/>}
      </div>
      <span className="visual-coordinates mono" aria-hidden="true"><span>ART STUDY</span> / EVENT HORIZON</span>
      <m.div className="hero-content" initial={quiet ? false : {opacity: .35, y: 10}} animate={{opacity: 1, y: 0}} transition={{duration: .55}}>
        <div className="hero-kicker mono"><i/> 交互科学实验馆 <span>/</span> PHASE 01</div>
        <h1>万物<span>有理</span><b>.</b></h1>
        <p className="hero-english mono">THE SCIENCE OF EVERYTHING</p>
        <p className="hero-copy">从混沌双摆到黑洞边缘，把抽象的科学<br className="desktop-break"/>变成可以亲手拨动的数字实验。</p>
        <a className="primary" href="#/exhibits">进入实验展厅 <ArrowRight size={19}/></a>
      </m.div>
      <a className="hero-down" href="#/exhibits" aria-label="浏览首发展项"><ArrowDown size={17}/></a>
    </div>
  </section>
}
function Gallery() {
  return <section id="exhibits" tabIndex={-1} className="gallery shell" aria-labelledby="gallery-title">
    <div className="gallery-heading">
      <div><p className="eyebrow mono"><span className="section-mark"/> THE EXHIBITIONS</p><h2 id="gallery-title">探索展厅</h2><p className="gallery-copy">五个独立的实验，从不同尺度观察同一个世界。</p></div>
      <span className="gallery-count mono">01 — 05 <span>/</span> 首发展项</span>
    </div>
    <div className="exhibit-cards">
      {exhibits.map((exhibit, index) => <a className="exhibit-card" key={exhibit.id} style={accent(exhibit)} href={exhibitLink(exhibit.id)}>
        <div className="card-art"><div aria-hidden="true"><CoverArt id={exhibit.id} color={exhibit.color}/></div><span className="card-index mono">0{index + 1}</span><ArrowUpRight className="card-arrow" size={17}/></div>
        <div className="card-caption"><p className="card-category"><i/>{exhibit.category}</p><h3>{exhibit.name}</h3><p>{exhibit.blurb}</p></div>
      </a>)}
    </div>
  </section>
}
function Lab({ exhibit }: {exhibit: Exhibit}) {
  const Experiment = exhibit.component
  const index = exhibits.indexOf(exhibit)
  const next = exhibits[(index + 1) % exhibits.length]
  return <main id="main" tabIndex={-1} className="shell lab" style={accent(exhibit)}>
    <a className="back" href="#/exhibits"><ArrowLeft size={16}/> 返回展厅</a>
    <div className="lab-heading"><p className="eyebrow mono"><span className="section-mark"/> EXHIBITION 0{index + 1} / {exhibit.category}</p>
      <h1>{exhibit.name}</h1><p className="mono lab-english">{exhibit.english}</p><p>{exhibit.blurb}</p></div>
    <Suspense fallback={<p role="status">正在载入实验…</p>}><Experiment/></Suspense>
    <div className="notes">
      <article><p className="eyebrow mono">01 / OBSERVE</p><h2>观察现象</h2><p>{exhibit.intro}</p></article>
      <article><p className="eyebrow mono">02 / PRINCIPLE</p><h2>科学原理</h2><p>{exhibit.theory}</p><p className="formula mono">{exhibit.formula}</p></article>
      <article><p className="eyebrow mono">03 / TRY IT</p><h2>推荐实验</h2><p>{exhibit.try}</p></article>
      <article><p className="eyebrow mono">04 / REFERENCE</p><h2>参考资料</h2><a href={exhibit.url} target="_blank" rel="noreferrer">{exhibit.source} <ArrowUpRight size={16}/></a></article>
    </div>
    <a className="next" href={exhibitLink(next.id)}><span>下一展项 <strong>{next.name}</strong></span><ArrowRight size={22}/></a>
  </main>
}
function About() {
  return <main id="main" tabIndex={-1} className="shell about"><p className="eyebrow mono"><span className="section-mark"/> ABOUT VIBE</p><h1>关于万物有理</h1>
    <p className="about-lead">VIBE 是一座运行在浏览器里的科学实验馆。你可以改变初始条件、暂停过程，再亲手检验自己的猜想。</p>
    <div className="notes"><article><FlaskConical/><h2>实验如何运行</h2><p>数值积分、傅里叶合成、细胞演化和分词都在浏览器内完成。黑洞专题在展签上标明了计算近似和艺术化渲染。</p></article>
    <article><CircleHelp/><h2>无障碍与输入隐私</h2><p>导航栏可切换低动态模式。分词文本保留在当前页面内存中，切换页面后清除。</p></article></div>
    <a className="primary" href="#/exhibits">浏览展厅 <ArrowRight size={18}/></a>
  </main>
}
function App() {
  const [route, setRoute] = useState(getRoute)
  const previousRoute = useRef(route)
  const systemQuiet = useReducedMotion()
  const [override, setOverride] = useState<boolean | null>(() => {
    try { const value = localStorage.getItem('vibe-quiet'); return value === null ? null : value === 'true' } catch { return null }
  })
  const quiet = override ?? !!systemQuiet
  const toggleMotion = () => {
    setOverride(!quiet)
    try { localStorage.setItem('vibe-quiet', String(!quiet)) } catch { /* storage may be disabled */ }
  }
  useEffect(() => {
    const update = () => setRoute(getRoute())
    addEventListener('hashchange', update)
    return () => removeEventListener('hashchange', update)
  }, [])
  useEffect(() => {
    const navigated = previousRoute.current !== route
    previousRoute.current = route
    if (route === '/exhibits') {
      const gallery = document.getElementById('exhibits')
      if (navigated) gallery?.focus({preventScroll: true})
      gallery?.scrollIntoView({block: 'start', behavior: quiet ? 'instant' : 'smooth'})
    } else if (navigated) {
      document.querySelector('main')?.focus({preventScroll: true})
      window.scrollTo({top: 0, behavior: 'instant'})
    }
  }, [route, quiet])
  const exhibit = exhibits.find(item => '/lab/' + item.id === route)
  useEffect(() => { document.title = exhibit ? exhibit.name + ' · VIBE' : 'VIBE · 万物有理' }, [exhibit])
  return <MotionSettings.Provider value={quiet}><MotionConfig reducedMotion={quiet ? 'always' : 'never'}><LazyMotion features={domAnimation} strict>
    <a className="skip" href="#main" onClick={event => {event.preventDefault(); document.querySelector<HTMLElement>('main')?.focus(); document.querySelector('main')?.scrollIntoView()}}>跳到主要内容</a>
    <Header route={route} quiet={quiet} toggleMotion={toggleMotion}/>
    <div key={exhibit?.id ?? (route === '/about' ? 'about' : 'home')} data-quiet={quiet}>
      {exhibit ? <Lab exhibit={exhibit}/> : route === '/about' ? <About/> : <main id="main" tabIndex={-1}><Home/><Gallery/></main>}
    </div>
    <Footer/>
  </LazyMotion></MotionConfig></MotionSettings.Provider>
}
createRoot(document.getElementById('root')!).render(<App/>)
