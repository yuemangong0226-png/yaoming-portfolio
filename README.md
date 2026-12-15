# 龚耀明 · 个人作品集

中文 AI 产品经理作品集，包含哈啰 Match、七牛云 xBuilder 两段实习案例、AI 智能体信任研究和个人介绍。网站使用 React、TypeScript 和 Vite 构建，业务正文由 Markdown 驱动。交互演示在浏览器内运行，无需配置企业接口或模型密钥。

## 本地启动

使用 Node.js 24 和 npm，在仓库根目录执行以下命令。

```sh
npm ci
npm run dev -- --port 5273 --strictPort
```

打开 [首页](http://127.0.0.1:5273/)，也可以直接访问 [Match](http://127.0.0.1:5273/work/match)、[xBuilder](http://127.0.0.1:5273/work/xbuilder) 和 [研究详情](http://127.0.0.1:5273/research/ai-agent-trust)。

## 修改内容

| 修改目标 | 文件入口 |
| --- | --- |
| 站点信息与首页文案 | [site.md](content/site.md)、[home.md](content/home.md) |
| 实习案例正文 | [match.md](content/match.md)、[xbuilder.md](content/xbuilder.md) |
| 研究正文与交互配置 | [research.md](content/research.md)、[research-interaction.md](content/research-interaction.md) |
| 个人介绍与素材索引 | [about.md](content/about.md)、[assets.md](content/assets.md) |
| Match 演示 | [演示配置](content/demos/match.md)、[首页组件](src/Match.tsx)、[详情框架](src/MatchFrame.tsx) |
| xBuilder 演示 | [首页交互](src/work-forest.js)、[详情交互](src/lab.js)、[共用绘制逻辑](src/forest.js) |

修改 Markdown 时保留文件头的字段名和内容结构。运行 `npm run content:check` 检查格式。开发服务器会重新生成内容，请勿直接编辑 `src/generated/` 或 `dist/`。

## 本地预览与公开版本

首次克隆即可运行静态版。开发服务器和 `npm run preview` 还会读取本机可选配置，因此本机画面可能与公开版本不同。

| 功能 | 配有本地资料时 | 仅发布静态目录 `dist/` 时 |
| --- | --- | --- |
| About | 可显示私照、联系方式和简历下载 | 不包含这些本地资料 |
| Match 详情 | 可加载 V13 四个演示 | 使用备用演示 |
| xBuilder | 首页预览和四项详情演示 | 同样可用，无需原始 HTML 文件 |

本机配置见 [LOCAL.md](LOCAL.md)。请勿提交 `about.local.json`、`match.local.json`、`approval.local.json`、私人资料或企业原件。私有仓库中的文件一旦打包进公开网站，访客就可以下载。

## 检查与发布

| 命令 | 用途 |
| --- | --- |
| `npm run lint` | 检查代码 |
| `npm test` | 运行内容测试和 Playwright 浏览器测试。首次运行可先执行 `npx playwright install chromium` |
| `npm run build` | 检查类型并生成静态目录 `dist/` |
| `npm run audit` | 扫描项目和 Git 历史，输出当前文件摘要 |
| `npm run build:release` | 校验本地人工审批记录，通过后执行构建 |

发布前按 [素材安全规范](docs/ASSET_SECURITY.md) 和 [验收清单](docs/ACCEPTANCE.md) 复核公开内容。审批记录绑定项目文件摘要，修改 README 也会改变摘要。摘要变化后需重新核对变更并更新审批记录。

### Cloudflare Pages

连接 GitHub 私有仓库时，选择生产分支 `main`，构建命令填 `npm run build`，输出目录填 `dist`，Node.js 版本使用 24。

**云端普通构建不会执行本地审批检查。** 开启自动部署后，请先在本机运行 `npm run build:release`，通过后再推送到生产分支。若开启分支预览，也要先检查预览内容的公开范围。

部署后分别直接打开并刷新首页、两篇实习案例和研究详情，检查深层链接、交互演示及个人信息展示范围。
