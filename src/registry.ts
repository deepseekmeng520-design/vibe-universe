import { lazy } from 'react'

export const exhibits = [
  {
    id: 'chaos', name: '混沌之舞', english: 'THE DANCE OF CHAOS', category: '混沌动力学', color: '#b5a0ff',
    blurb: '微小的差异，如何演变成截然不同的轨迹？', component: lazy(() => import('./labs/Chaos')),
    intro: '两个双摆从几乎相同的位置释放。即使遵循同一组确定性的方程，它们的轨迹也可能迅速分离。不同初始角度下，分离的时间与程度各不相同。',
    theory: '模型采用刚性无质量杆与质点，忽略摩擦。角度从竖直向下测量。四阶 Runge–Kutta（RK4）以固定时间步长积分角度和角速度，由耦合动力学方程决定角加速度。能量漂移可以用来观察数值误差。',
    formula: 'M(θ) θ̈ = F(θ, θ̇),   Δt = 1/360 s',
    try: '开启对照，观察两条轨迹何时分离。再将两根杆的起始角度调低，比较同样的初始扰动会产生多大差异。',
    source: 'MyPhysicsLab · Double Pendulum', url: 'https://www.myphysicslab.com/pendulum/double-pendulum-en.html',
  },
  {
    id: 'spacetime', name: '时空之眼', english: 'THE EYE OF SPACETIME', category: '引力与宇宙', color: '#ef9fcf',
    blurb: '从黑洞的边缘，窥见引力如何弯曲光线。', component: lazy(() => import('./labs/Spacetime')),
    intro: '远处星光经过一团致密质量附近时会偏折。同一背景光源可以形成两个像，接近精确对准时，扩展光源可以形成爱因斯坦环。',
    theory: '背景星点的位置来自弱场、薄透镜点质量方程，角度以默认爱因斯坦半径为单位。吸积盘、黑色遮罩、发光环与盘的上方弧线均为艺术化示意。弱场模型在黑洞附近失效，画面中的阴影尺寸和亮度不用于推断物理参数。',
    formula: 'β = θ − k/θ,   θ± = (β ± √(β² + 4k))/2',
    try: '先关闭吸积盘与星空中的一项，再改变透镜强度，辨认哪些元素来自透镜方程。改变观察倾角，观察艺术盘面的投影。',
    source: 'Scholarpedia · Weak Gravitational Lensing', url: 'http://www.scholarpedia.org/article/Weak_gravitational_lensing',
  },
  {
    id: 'waves', name: '波的秘密', english: 'THE SECRET OF WAVES', category: '波动与频谱', color: '#7ce4ed',
    blurb: '把复杂的波形，拆解成一圈圈简单的旋转。', component: lazy(() => import('./labs/Waves')),
    intro: '左侧每个圆表示一个正弦分量。旋转向量的纵向投影叠加得到中间的波形，底部频谱则显示各分量的幅值。',
    theory: '方波与三角波只含奇次谐波。方波系数随 1/n 衰减，三角波系数随 1/n² 衰减。时间相位偏移按谐波次数放大。有限项方波在跃变处附近出现吉布斯现象。',
    formula: 'x(t) = Σₙ Aₙ sin[n(2π f₀t + φ)]',
    try: '选方波，从一个谐波增加到十二个，观察跃变边缘。再切换到三角波，比较频谱柱的衰减速度。',
    source: 'MIT OpenCourseWare · Signals and Systems', url: 'https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/',
  },
  {
    id: 'life', name: '数字生命', english: 'DIGITAL LIFE', category: '复杂系统', color: '#89e5a6',
    blurb: '几条简单的规则，孕育出意想不到的生命。', component: lazy(() => import('./labs/Life')),
    intro: '生命游戏的每个细胞只读相邻的八个格子。局部规则同时更新，却能形成跨越格子的移动、周期和持续发射。',
    theory: '采用康威的 B3/S23 规则。恰有三个活邻居时出生，活细胞有两个或三个活邻居时存活。网格横纵两端相接，便于观察跨边界运动。格局走出边缘后会从对侧出现，可能与发射源碰撞。',
    formula: 'c(t+1) = 1 ⇔ N = 3 ∨ (c(t) = 1 ∧ N = 2)',
    try: '载入闪烁器并单步两次，确认它回到原状。载入滑翔机，观察四代后它沿对角线平移一格。再运行滑翔机枪，看第一批滑翔机离开。',
    source: 'LifeWiki · Conway’s Game of Life', url: 'https://conwaylife.com/wiki/Conway%27s_Game_of_Life',
  },
  {
    id: 'tokens', name: 'AI 的语言', english: 'THE LANGUAGE OF AI', category: '语言与计算', color: '#ffc984',
    blurb: '在模型读懂句子之前，文字先变成了数字。', component: lazy(() => import('./labs/Tokens')),
    intro: '模型输入是一串 Token ID。中文、英文、空格和 Emoji 在不同词表下会产生不同的边界和计数。同一个 ID 在不同词表中也可能指向不同字节。',
    theory: '本展项使用 js-tiktoken 以及 OpenAI 的 cl100k_base 和 o200k_base 词表在浏览器内执行字节对合并。一个 Token 可以包含不完整的 UTF-8 字符，列表会显示这些 Token 的十六进制字节。输入按普通文本处理，不注入聊天模板或特殊 Token。',
    formula: '(x₁, x₂, …, xₘ) → (token_id₁, …, token_idₙ)',
    try: '输入中英文混合的句子，在词表之间切换，比较总数与切分边界。尝试单个 Emoji，检查是否拆成多个字节片段。',
    source: 'OpenAI · tiktoken', url: 'https://github.com/openai/tiktoken',
  },
] as const

export type Exhibit = typeof exhibits[number]
export type ExhibitID = Exhibit['id']
