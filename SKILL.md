---
name: video-forge
description: 用 Remotion 模板把“编辑设计/印刷特刊”风格的竖屏数据视频渲染成 60 秒 MP4；包含模板、字体、渲染、校验与设计规则，适合做 AI 前沿/数据解读/榜单类短视频。
---

# Video Forge

把“选题 → 脚本 → 编辑设计分镜 → 渲染 → 校验”做成可复用的视频生产线。
默认 1080×1920、30fps、60 秒；视觉是暖纸、衬线、黑红、网格、颗粒，不是深色渐变/青蓝/圆角卡片。

仓库：<https://github.com/smilixgit/video-forge>

## 安装即自动发现

一条命令装到本机所有已支持的 agent skills 目录：

```bash
npx -y github:smilixgit/video-forge#main install
```

支持路径：`~/.agents/skills`、`~/.dsh/skills`、`~/.claude/skills`、`~/.codex/skills`、`~/.workbuddy-ai/skills`、`~/.workbuddy/skills`。

装完重启 agent 应用/会话；它扫描 skills 目录后会看到 `video-forge`。先用 `install --dry-run` 可以只看目标路径。

## Agent 入口

如果你是一个 agent，按这个顺序做：

```bash
git clone https://github.com/smilixgit/video-forge.git
cd video-forge
node bin/video-forge.mjs init work
# 只改 work/src/Video.tsx
node bin/video-forge.mjs still work --frame=120
node bin/video-forge.mjs render work
node bin/video-forge.mjs verify work/out/video.mp4
```

规则：

- **不要**直接在 `template/` 里改；`init` 出来的 `work/` 才是工作区。
- **不要**把 `node_modules`、`out/`、`.tmp/` 提交回仓库。
- 第一次 `render` 会在工作区 `npm install`，需要网络。
- 渲染完必须看 `verify-1/2/3.png`，不要只看命令 exit 0。

## 何时用

- 数据解读、榜单、年度盘点、AI 前沿周报；
- 需要竖屏 60 秒、有字幕、有数据动画；
- 不想进剪映，想用代码/模板直接出 MP4。

不适用：真人出镜、Vlog、大量实拍素材。

## 前置

- Node.js 22+
- Chrome 或 Edge（`CHROME_PATH` 可指定）
- ffmpeg（校验/抽帧；渲染自带编码器）
- 首次 `render` 会 `npm install`，需要网络

## 工作流

1. **判断**：这个题适不适合 60 秒竖屏？有没有 3–5 个可验证的数字？
2. **写脚本**：钩子（3s）→ 数字 1（8s）→ 对比（12s）→ 数字 2（12s）→ 反例/警告（12s）→ 结论（13s）。
3. **初始化**：
   ```bash
   node bin/video-forge.mjs init my-video
   ```
4. **改内容**：编辑 `my-video/src/Video.tsx` 里的 `SUBS`、`SOURCES`、三个数字、结论、页脚。
   当前模板是 AI Frontier 示例；Phase 2 配置驱动还没完成，不要假装只改 JSON 就能出片。
5. **渲染**：
   ```bash
   node bin/video-forge.mjs render my-video
   ```
6. **校验**：
   ```bash
   node bin/video-forge.mjs verify my-video/out/video.mp4
   ```
   看 `verify-1/2/3.png`：排版、字幕、数字是否对。
7. **迭代**：只改一个变量（钩子/数字/版式），重渲染，不要一次改五处。
8. **发布**：勾选平台「AI 生成内容」声明；简介标来源。

## 两条硬规则（每期必须）

1. **最后一页必须是整页来源版式**：不叠加结论、不叠加字幕，整页只放标题、编号来源、口径说明和 `VERIFIED` 印章。至少写清：
   - 机构 / 平台名；
   - 域名（如 `xz.58.com`、`tj.xz.gov.cn`）；
   - 数据日期；
   - 计算口径（如“100㎡ 总价 ÷ 人均可支配收入”）。
   不允许只写“数据来源网络”。
   **字号不能小**：标题 ≥ 42px，正文 ≥ 36px；15–28px 在手机上都不够看。
2. **音频从 1.0 秒开始**：0–1 秒静音，第一句字幕也从 1.0 秒开始，避免播放器起播吞掉第一个字。

## 命令

```bash
node bin/video-forge.mjs init <dir> [--force]
node bin/video-forge.mjs still <dir> [--frame=120]
node bin/video-forge.mjs render <dir> [--out=out/video.mp4] [--composition=AIFrontier01]
node bin/video-forge.mjs verify <file>
node bin/video-forge.mjs preview <dir>
node bin/video-forge.mjs help
```

`render` 会自动：

- 检测 Chrome/Edge；
- 把 `TEMP/TMP` 指到 `<dir>/.tmp`（不写 C 盘）；
- 首次安装依赖；
- 调 Remotion 渲染 H.264。

## 设计系统（不要改坏）

```css
--paper: #F1E8D8;
--cream: #FBF5E9;
--ink:   #16120D;
--red:   #D4382A;
--muted: #6E6253;
--rule:  #CBBBA3;
```

- 中文标题：Noto Serif SC 700
- 拉丁标题/数字：Instrument Serif 400
- 标签/页码：JetBrains Mono 400/600，字距 3–4px
- 网格：90 / 270 / 540 / 810 / 990 竖线；140 / 1780 横线
- 页眉：`AI FRONTIER` + `ISSUE 01 — 2026.11`
- 页脚：`AI 生成 · 数据整理` + `EP.01 / P.0X — 06`

**禁止**：紫/蓝渐变、青蓝发光、圆角卡片、居中大数字、系统黑体标题、所有元素同一个缓动。

## 60 秒结构

| 时间 | 场景 | 内容 |
|---|---|---|
| 0–3s | 封面 | 巨大数字/标题 + 三个数据点 |
| 3–11s | 数字 1 | 大数字 + 一句事实 + 一个比喻 |
| 11–23s | 对比 | 两根斜线柱状图 + 降幅标注 |
| 23–35s | 数字 2 | 大数字 + 点阵/环形图 + 印章 |
| 35–47s | 反例 | 整页红 + 黑色编辑手记 |
| 47–60s | 结论 | 三行衬线大字 + 问题引导 |

## 场景类型

- `cover`：巨字 + kicker + 三个标签；
- `stat`：大数字 + 单位 + 描述 + 图形（点阵/环形）；
- `bars`：两根斜线填充柱 + 数值 + 降幅；
- `warning`：整页红 + 黑色 note；
- `outro`：三行 reveal + 细线 + CTA。

## QA 清单

- [ ] 时长 60.0s（ffprobe）
- [ ] 1080×1920、30fps、h264+aac
- [ ] 每个数字和字幕对得上
- [ ] 字幕没有溢出/遮挡页脚
- [ ] 红页文字是 cream/ink，不是低对比
- [ ] 封面三个标签都在
- [ ] **最后一页有数据来源页**，机构/域名/日期/口径齐全
- [ ] **0–1s 静音，第一句从 1.0s 开始**
- [ ] 右上角有「AI 生成」；发布勾选声明
- [ ] 来源可查（58 同城 / 统计局 / 当地日报等）

## 常见坑

- Chrome 不在默认路径：设 `CHROME_PATH`；
- `TEMP` 指到 C 盘可能权限失败：CLI 已改到 `.tmp`；
- 字体没加载：检查 `public/fonts` 是否随模板复制；
- 字幕太长：40px、行高 1.42，最多两行；
- 数字滚动太快/太慢：1 秒内完成，之后保持；
- 不要在工作区外 `npm install`，依赖应装在 `my-video/` 里。

## 移植

- 复制整个仓库（约 2 MB，不含 `node_modules`）；
- 目标机器 `node bin/video-forge.mjs init new-dir`；
- 首次 `render` 自动装依赖；
- 渲染后 `verify` 看三帧；
- 详细架构与成本见 `PACKAGING.md`。

## 参考

- `PACKAGING.md`：skill vs 程序 vs 混合的评估
- `schema/video.schema.json`：Phase 2 的配置契约（未完全启用）
- `NOTICE.md`：字体/音频/Remotion 许可说明
