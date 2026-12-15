# 龚耀明个人作品集 · 本地使用

工程位于外层 Yaoming-Portfolio-V5.3-Fresh。请在该目录打开 PowerShell。建议使用 Node 24，首次在另一台电脑运行时先执行 `npm.cmd ci`。当前电脑已装好依赖。

```powershell
npm.cmd run dev -- --port 5273 --strictPort
```

打开 [本地网站](http://127.0.0.1:5273/)。若已启动，直接访问即可。开发服务只监听回环地址。直接双击 index.html 无法编译 Markdown 或解析路由。

## 内容维护

- 公共标签和控件在 content/site.md。首页文案与顺序在 content/home.md。About 的介绍、经历、教育及操作文案在 content/about.md。首屏使用本人提供的 yaoming_hero_v4.html 中的姓名、按钮和卡通头像。头像文件为 src/portrait.webp，眼睛坐标在 src/eyes.ts。替换图像时要同步核对眼睛定位。仅限本地使用，发布前仍须核对授权。
- 实习正文和摘要分别在 content/match.md 与 content/xbuilder.md，研究详情在 content/research.md。保留路由、锚点和图示引用。首页论文展示文案在 content/home.md 的 paper 字段，三张论文页取自本人提供的 research_paper_stack.html，存放于 src/paper1.webp、paper2.webp、paper9.webp。原模型数据保留在 content/research-interaction.md。
- 首页 Match 双机展示在 content/demos/match.md 的 showcase 字段。xBuilder 工作台来自 work (6).html，对应 src/work-forest.*。四个详情演示来自 xbuilder_demos (7).html，对应 src/lab.*。两处共用 src/forest.js 和六张人物、狐狸动画 WebP。所有运行素材均已内置，可移走下载目录中的两份原文件。演示只模拟生成和代码执行。
- 图注、替代文字、概念流程都在 content/assets.md。开发服务只从清单读取本地示例，其他图使用原创 SVG 及文字图解。正式图需先在工程外脱敏并获批，清除元数据，在 public/images 下按小写英文与连字符命名。对应 ID 可加 path 和 approved 字段。仅接受经过审核的 WebP、AVIF、PNG、JPG。
- [About](http://127.0.0.1:5273/#about) 采用 About-V6.3-Preview.html。邮箱、微信及照片和简历的本地路径与 SHA-256 存在未跟踪的 about.local.json。请保留 D:/windows文件 下的 about-portrait.webp 和 Yaoming-Gong-Resume.pdf。移动或替换后请同步更新路径和校验值并重启服务。dev 与 preview 在本机提供资料，纯 dist 不包含这些资料。截图包含联系方式，请仅在本地查看。
- 默认保存 Markdown 将重新编译并刷新浏览器。校验失败在终端显示错误，预览保留上次成功内容。不要编辑 src/generated。独立详情按路由加载。
- `npm.cmd run build` 与 `npm.cmd run preview` 用于本地性能验证。xBuilder 五个演示均可从 dist 独立运行，Match 详情及个人资料依赖本机服务。
- [验收记录](reports/验收报告.md)与[截图索引](reports/index.html)保存在本地 reports。该目录和生成文件不进入 Git。

## 复测

依次运行 npm.cmd run content:check、npm.cmd run typecheck、npm.cmd run lint、npm.cmd run build、npm.cmd test、npm.cmd run audit。Playwright 可用 CHROME_PATH 指定浏览器，也可运行 npx.cmd playwright install chromium。热更新复测需开发服务在 5273 端口，设置 CHROME_PATH 后执行 node tests/maintenance.mjs。此项临时改动 Markdown 并还原，运行时不要并行编辑这些文件。

发布需本人、企业权利、素材授权、视觉和隐私审核。npm.cmd run build:release 检查本地审批、日期、范围和确定性 SHA-256。没有自动签署或上传步骤。当前缺少批准，必须拒绝发布。

## Match 详情演示

本地 dev 和 preview 从 %LOCALAPPDATA%/YaomingPortfolio/private/match-v13/ 读取独立副本。match.local.json 记录路径及 SHA-256。下载目录中的 HTML 可以移走或删除。请保留私有副本及配置，换机时需另行迁移并更新路径。副本缺失或校验失败时优先显示带标注的 V13 截图。原始 UI 和截图仅限本机，不进入 dist。
