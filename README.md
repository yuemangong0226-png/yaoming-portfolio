# Yaoming Portfolio · V5.3 全新工程交接包

**这是完整新建开发包，不是补丁，也不是已实现的网站。** 旧版本工程保留备份；解压至独立目录，由 Codex 从零初始化代码。无需复制任何旧工程源码或其他 ZIP。当前只授权本地开发，公网部署另行确认。

## 文件导航
- `AGENTS.md`：Codex 入口与最高约束；`docs/CODEX_TASK.md`：实施任务及分阶段交付；`docs/PRD.md`、`CONTENT.md`、`DESIGN_SPEC.md`、`TECH_SPEC.md`：范围、内容、视觉、工程规范。
- `docs/WORK_DEMO.md`、`RESEARCH_INTERACTION.md`：交互任务、来源、状态、视觉要求；`ASSET_SECURITY.md`、`ACCEPTANCE.md`：资源许可、脱敏、验收。
- `content/` 十个 Markdown：七个页面/公共/素材文件，两个 Demo 文件及研究交互配置。两段实习及研究详情正文与上版相同；About 无 Beyond Work。个人项目草稿在 `deferred/`，不构建、不展示。
- `assets/placeholders/`：19 个原占位；`assets/original-demo/`：3 张原创示例 SVG（两个造型及一个场景），仅本地候选，非仓库素材；`ASSET_PLACEHOLDERS.yaml`：路径、尺寸与用途。

## 直接发给 Codex
请完整阅读 AGENTS.md、README.md、docs/ 全部规范、content/ 及素材清单。以本包为唯一基线，在全新目录从零开发，不继承旧代码，不删除旧工程。先做简短计划，然后按 CODEX_TASK.md 实现并运行完整本地网站。保持原定业务正文、Markdown 内容驱动与 V4.2 Hero，重点实现 V5.3 高保真正视手机/横屏 Work 交互、Research 可探索模型、About 立体工牌。产品演示禁止倾斜漂浮、无效动效、假按钮或真实企业 API。原 UI 与授权缺口如实标注，不把临时独立界面称为真实还原；先完成可运行的本地版本，其余模块不等待素材。最后执行全部适用验收，提供本地地址、截图及真实测试结果。不创建远程仓库、不推送、不部署公网。

## 后续维护
- 普通正文改 `content/match.md`、`xbuilder.md`、`research.md`、`about.md` 等；Demo 文案和选项改 `content/demos/`，研究节点改 `research-interaction.md`。生成文件禁止手编。开发完成后 HMR 自动更新本地；公网更新须审批、重新构建并部署。
- 正式图片授权后替换 `content/assets.md` 对应 ID 路径，不改组件；需要新行为才改代码。素材外部参考不进入网页构建。
- 已知未完成：Match 原 UI 下载失败、原 Figma 无权限；七牛参考截图和源代码路径已核验，但代码/美术/标识许可仍需审核；首屏正式美术、本人照片/公开联系方式未提供；尚未实际实现网站和测试。未授权企业数据不随包提供。全部发布门禁在正式工程实现后才可测试，不等于已有授权。
