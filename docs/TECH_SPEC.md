# TECH_SPEC.md｜V5.3 Fresh 工程契约

## 1. 技术栈与目录
React + TypeScript strict + Vite + Tailwind CSS（配合 CSS variables / CSS module）+ Motion（仅 Hero 等必要场景）；React Router；图形 CSS/SVG；Node 当前受支持 LTS、npm 锁文件、ESLint、Playwright。选择实际兼容的稳定版本并锁定；记录 Node/npm/依赖版本，不复制旧工程。禁用大 UI 库、WebGL、iframe 远程编辑器、全量游戏引擎、Markdown 客户端解释器、CMS、真实模型 API、访客追踪。必要小依赖先说明作用和成本。推荐目录：

```text
src/  app/  pages/  components/  features/work/  features/research/  features/about/
      generated/  styles/  types/
content/            # 唯一可见文本及配置
scripts/            # content-compile.mjs、release gate、asset audit
assets/             # 本地源素材，非自动公开目录
public/images/      # 仅经许可的公开素材
 tests/             # Playwright 与内容/门禁测试
 docs/              # 本地规范，不导入前端
```

在新目录检查是否已有用户文件，初始化时保留交接内容；不得执行清空目录、删除旧 Git 等破坏性操作。建立独立本地 Git，忽略 node_modules、dist、generated、缓存、私有材料。禁止自动远程推送。

## 2. 路由和加载
React Router history；`/`、`/work/match`、`/work/xbuilder`、`/research/ai-agent-trust`、NotFound；稳定锚点见内容。首页 `#work/#research/#about`，链接支持直接访问/刷新/返回及历史；hash 定位后正确焦点、scroll-margin 顶栏补偿，非必要平滑滚动在 reduce 下关闭。每页唯一 H1、main/skip link、语义导航，外链安全 rel。详情 lazy chunks，首页 Hero 优先加载；Work Demo 可在接近视口或展开时按需加载，静态摘要立即可见，预留尺寸避免 CLS；不用 autoplay。未知路径显示 NotFound（静态 SPA fallback 的 HTTP 状态限制记录）。

## 3. Markdown 编译（需实现）
使用 Node 端 yaml、unified/remark-parse/remark-gfm 或同等可验证 AST 解析；仅白名单 `site.md, home.md, match.md, xbuilder.md, research.md, about.md, assets.md, demos/match.md, demos/xbuilder.md, research-interaction.md`，禁止递归 glob 扫 docs、deferred、源码参考或私有文件。YAML 严格 schema：按实际字段白名单消费，不透传原文、注释或未知值；拒绝重复键、未知字段、缺失必填、重复 ID/锚点、无效路由和资产引用。正文支持 Markdown 标题、段落、粗斜体、列表、表格、链接；`{#stable-id}` 解析为锚点；`asset:ID` 映射 Figure；拒绝 raw HTML、MDX、脚本、危险 URL、路径穿越，使用 React 安全节点渲染，不 eval / dangerouslySetInnerHTML。合法站内链接、https、经确认 mailto；图片路径需存在和审核，不请求远程 CDN。

`content-compile.mjs` 生成按路由模块、首页摘要、demo 配置和资产映射；详情正文不进首页必需 chunk。`npm run content:check` 仅校验；`content:generate` 生成；`dev` 先生成并监听白名单文件 HMR，失败提示并保留上次有效预览但禁止失败内容发布；`build` 先生成、类型检查再构建本地测试产物；`build:release` 先过发布门禁再构建；`preview` 本地；`lint`、`typecheck`、`test` 可重复执行。所有 UI 文案、选项和图注来源 content；缺字段补 Markdown 后校验，禁止散落 JSX 字符串。固定结构和逻辑 ID 可在代码内定义。对研究模型的系数、样本数与 research.md 正文交叉校验；变更需人工核对原论文。

Demo 配置 schema：唯一 option/variable/costume ID，选项非空且同题不重复；Match 白名单映射去除首尾空格精确匹配、拒绝非预设/超长输入（≤60字符），不得保存未知文本；xBuilder 台词仅来自有限数组、时长 1–3 秒整数、最多三条，造型与舞台 asset ID 必须存在；禁止执行展示代码。所有状态仅组件内存；停止、重置、卸载清理定时器。移动展开用可关闭对话框/独立视图，焦点还原、Esc 可退、无横向页面溢出，不引入全局键盘拦截。测试详见 ACCEPTANCE。

## 4. 资产与发布安全
ASSET_PLACEHOLDERS.yaml 是唯一 dev 映射：preview 和 detail-only 只在对应位置显示占位；demo-local 为原创演示美术，只可本地使用直至许可审批；optional 默认隐藏，deferred 永远不载入。使用显式 dev middleware 或等价受控 URL，校验文件在指定目录、尺寸与 MIME；不能把 assets 整目录复制 public，也不能让生产 import 引入占位。生产测试构建若缺获准资源用无图等价文本/独立安全图形，禁止假可用按钮；正式发布依 ASSET_SECURITY 门禁。若 Demo 缺获准资源/真实 UI 验收，先停止发布、提交用户决策，不自动发布未完成内容。图像永久脱敏，去元数据、隐藏图层、OCR/人工复核。公司正文、素材、源码、测试和构建均扫描。源图、PRD 与审批材料不得进入工程或远程仓库；批准摘要记录可本地保存，不进入 dist。禁止自动上传/抓取私有图源。

`build:release` 需人工批准后写入记录（日期、批准范围、确定性 SHA-256），对 content 白名单、实际渲染资源、构建/依赖配置、源码与规范按路径排序及路径+字节哈希；文件增删/改动、缺记录、未知素材许可、检测敏感或读取失败即非零退出。排除审批记录自身、缓存和生成目录；不得自动重签或降级；常规 build 只允许本地验证，不可部署。关闭自动 Preview；发布前复核 Git 历史、待提交文件、静态资源、dist、source map（生产关闭）。用户许可和合法公开权是独立必要条件，不因 hash 通过而视为授权。

## 5. 性能与验证
引用 PRD AC-08：首页首批 JS gzip 尽量≤150KB，首屏资源≤1MB，移动 Lighthouse≥90，实验室 LCP≤2.5s、CLS≤0.1，实际 INP≤200ms目标（无现场数据标未测）。Hero 可见素材桌面≤500KB/移动≤250KB，不下载隐藏图；SVG/静态 WebP，图片明确宽高、折叠下 lazy，必要字体子集或系统字体，避免阻塞。Motion 局部、离屏/后台停止；Work 无装饰动效；不得为了指标删核心内容。测试 clean install、typecheck、lint、content:check、build、Playwright；移动 Lighthouse 至少3次冷缓存记录环境、中位数与范围；记录首屏实际请求（不只整个 dist gzip）。键盘/触屏/200%/减少动态及对比度测试，检查错误、无效按钮、网络及页面稳定。测试用合成内容、不用真实用户数据。

## 6. 未来部署（本轮不执行）
用户明确授权后再核查 Vercel Hobby 当前适用条款与中国大陆可达性；仅使用 build:release、静态 SPA 路由 rewrites，HTTPS；备选 Cloudflare Pages 仅在实测必要时采用。无域名或公网 URL 不虚构；中国大陆网络、移动及微信真实测试并记录条件。保留本地版本与回滚方式。部署及性能尚未实测。
