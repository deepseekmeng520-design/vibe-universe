# VIBE · 万物有理

五个在浏览器中运行的互动科学实验。改变条件、暂停过程、重置实验，并通过每个展项的展签理解观察结果。

| 展项 | 可操作内容 |
| --- | --- |
| 混沌之舞 | 双摆质量、长度、重力、初始角度和倍率，两组初始角相差 0.01° 的对照 |
| 时空之眼 | 盘面倾角和亮度，弱场点透镜强度，盘面和星空独立开关 |
| 波的秘密 | 方波、三角波、锯齿波和正弦波，旋转圆、实时波形和谐波频谱 |
| 数字生命 | 画笔、键盘、暂停、单步、速度，滑翔机、闪烁器和高斯帕滑翔机枪 |
| AI 的语言 | cl100k_base 与 o200k_base 实时计数、Token ID、分词边界和 UTF-8 字节 |

## 开发与验证

需要 Node.js 24 和 npm。访客只需现代浏览器。

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright 对生产构建运行，先执行 `npm run build`。Linux 环境可用 `VIBE_CHROMIUM=/usr/bin/chromium npm run test:e2e` 指向已安装的兼容 Chromium。测试覆盖桌面配置和 Pixel 7 触控模拟。

## 部署

`npm run build` 输出 `dist/`。把整个目录发布到任何静态 HTTP 服务。使用相对资源路径和哈希路由，支持 GitHub Pages 项目子路径及展项 URL 的直接打开和刷新。开发完成后可用 `npm run preview` 检查产物。

GitHub 仓库中进入 **Settings → Pages → Build and deployment**，将 Source 设为 **GitHub Actions**。工作流在 PR 和 main 更新上验证，在 main 验证成功后发布 Pages；也支持从 main 手动运行。Node、Chromium 与依赖下载只用于构建和测试。站点运行时仅请求同源静态资产。

## 使用与限制

- 导航栏的低动态开关默认跟随浏览器设置，手动选择保存在本地。低动态模式下可主动播放实验。
- 双摆为无摩擦理想模型，使用有限时间步长。运行时间越长，混沌轨迹越不适合作为精确预测。
- 黑洞展项使用弱场薄透镜计算背景星像位置，并分别标记了艺术化吸积盘与阴影。首页黑洞图片为生成式艺术。
- 生命游戏棋盘是有限环面。在棋盘运行足够久后，滑翔机可能绕回并撞到发射源。
- Token 输入限制为 1500 个 UTF-16 代码单元。两套词表随站点发布，只在分词展项载入时下载。输入留在页面和 Worker 内存，退出展项会终止 Worker。

参见 [架构与新增专题指南](ARCHITECTURE.md)。
