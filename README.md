# video-forge

> **我是 video-forge，一个给 agent 用的“60 秒竖屏数据视频”技能。**
>
> 你给我一个题、3–5 个可验证的数字，我还你一条 1080×1920、30fps、60 秒、带字幕、带数据动画、最后一页是整页来源的 MP4。

我不是剪辑软件，也不是“一键生成爆款”的黑盒。我是一套**可复制的 Remotion 模板 + 命令行 + 设计规则 + QA 清单**：程序保证每次都能渲，Skill 保证片子像人做的。

---

## 我适合做什么

- 数据解读、榜单、年度盘点、AI 前沿周报；
- 需要竖屏 60 秒、有字幕、有数字动画的短视频；
- 不想进剪映，希望用代码/模板直接出片；
- 希望换机器、换 agent 后还能复现同一种视觉。

我不适合：

- 真人出镜、Vlog、大量实拍素材；
- 需要复杂转场、影视级特效的片子；
- 没有可验证数字、纯情绪口播的题。

---

## 视觉签名

不是深色渐变，不是青蓝发光，不是圆角卡片。

- 暖纸：`#F1E8D8`
- 奶油：`#FBF5E9`
- 墨黑：`#16120D`
- 印刷红：`#D4382A`
- 中文标题：Noto Serif SC 700
- 拉丁标题/数字：Instrument Serif
- 标签/页码：JetBrains Mono，字距 3–4px
- 网格、细线、颗粒、整页来源

---

## 安装即自动发现

一条命令装到本机所有已支持的 agent skills 目录：

```bash
npx -y github:smilixgit/video-forge#main install
```

会自动探测并安装到：

- `~/.agents/skills/video-forge`（通用 Agent Skills）
- `~/.dsh/skills/video-forge`（DSH）
- `~/.claude/skills/video-forge`（Claude Code）
- `~/.codex/skills/video-forge`（Codex）
- `~/.workbuddy-ai/skills/video-forge`（WorkBuddy）
- `~/.workbuddy/skills/video-forge`（旧 WorkBuddy，如果存在）

装完重启 agent 应用/会话，它会扫描 skills 目录并发现 `video-forge`。

先看会装到哪：

```bash
npx -y github:smilixgit/video-forge#main install --dry-run
```

只装到自定义目录：

```bash
npx -y github:smilixgit/video-forge#main install --target=/path/to/skills
```

已经装过时默认跳过；要覆盖：

```bash
npx -y github:smilixgit/video-forge#main install --force
```

## 手动快速开始

环境：

- Node.js 22+
- Chrome 或 Edge（可用 `CHROME_PATH` 指定）
- ffmpeg（`verify` 抽帧用；渲染本身不需要）

```bash
git clone https://github.com/smilixgit/video-forge.git
cd video-forge

# 1. 复制模板到一个工作目录
node bin/video-forge.mjs init my-video

# 2. 改内容
#    my-video/src/Video.tsx
#    当前版本改：SUBS / SOURCES / 数字 / 结论 / 页脚

# 3. 先渲一张静帧检查排版
node bin/video-forge.mjs still my-video --frame=120

# 4. 渲整片
node bin/video-forge.mjs render my-video

# 5. 校验 + 抽三帧
node bin/video-forge.mjs verify my-video/out/video.mp4
```

首次 `render` 会在 `my-video/` 里 `npm install`（约 450 MB，装到项目目录，不装到仓库根目录）。

---

## 给 agent 的调用方式

把仓库克隆到任意目录，读 `SKILL.md`，然后按里面的工作流做。

### 给其他 agent 的完整投递文本（介绍 + 指令）

> video-forge 是一个给 agent 用的 60 秒竖屏数据视频技能。它用 Remotion 模板 + CLI，把“选题 + 数据 + 脚本”变成 1080×1920、30fps、H.264+AAC 的成片；视觉是暖纸、衬线、黑红、网格、颗粒的印刷特刊风，带字幕、数字动画和整页来源。适合数据解读、榜单、年度盘点、AI 前沿周报；不适合真人出镜、Vlog、大量实拍或没有可验证数字的题。当前模板是 AI Frontier 示例，需要改 `work/src/Video.tsx`；完全配置驱动还没做完，也没有内置 TTS。
>
> 使用 video-forge 技能：如果技能未出现在你的 skills 列表，先运行 `npx -y github:smilixgit/video-forge#main install` 安装到本机 agent skills 目录并重启；出现后读取 `video-forge` 的 `SKILL.md`，进入该 skill 目录，执行 `node bin/video-forge.mjs init work`，只改 `work/src/Video.tsx`，再依次运行 `still`、`render`、`verify`。

最小契约：

```text
1. 先判断题目是否适合 60 秒竖屏，是否有 3–5 个可验证数字。
2. init 一个工作目录，不要直接在模板目录里改。
3. 只改工作目录里的 src/Video.tsx。
4. 渲染前先 still 检查排版。
5. 渲染后 verify，确认 60.0s / 1080×1920 / 30fps / h264+aac。
6. 最后一页必须是整页来源，不允许只写“数据来源网络”。
7. 0–1 秒静音，第一句字幕从 1.0 秒开始。
```

---

## 产出契约

一条合格的片子：

- 60.000 秒；
- 1080×1920，30fps；
- H.264 + AAC；
- 字幕与数字对得上；
- 最后一页是整页来源：机构/平台、域名、数据日期、计算口径；
- 0–1 秒静音；
- 右上角有“AI 生成”标识。

---

## 当前边界

- 模板目前是 **AI Frontier 这一期**的示例：新视频要改 `src/Video.tsx` 的文案/数字/字幕。
- `schema/video.schema.json` 已写好，但 **Phase 2（完全配置驱动）还没做完**；现在不是“只改 JSON 就能出片”。
- 字体是 OFL 子集，随模板分发；`template/public/bed.m4a` 只是示例垫乐，商用请换成你有授权的音轨。
- Remotion 有自己的许可条款；公司/商业使用前请确认 Remotion License。
- 没有 TTS：配音需要你自己生成后替换/混音，或把模板接上你的 TTS。

---

## 目录

```text
video-forge/
├── bin/video-forge.mjs       # init / render / still / verify / preview
├── template/                 # Remotion 工程（不含 node_modules）
│   ├── src/                  # Video.tsx / Root.tsx / index.ts
│   └── public/               # fonts + bed.m4a
├── schema/video.schema.json  # Phase 2 配置契约（未完全启用）
├── SKILL.md                  # agent 入口
├── PACKAGING.md              # 为什么是 Skill + 程序混合
├── NOTICE.md                 # 字体/音频/依赖说明
├── LICENSE                   # MIT（代码）
└── README.md
```

---

## 为什么是“Skill + 程序”

- **纯 Skill**：换机器没有模板、字体、lockfile，agent 只能重写；
- **纯程序**：能出片，但换题要改代码，agent 判断不了“好不好”；
- **混合**：程序保证可复现，Skill 保证选题、结构、设计规则和 QA 不跑偏。

详见 [`PACKAGING.md`](PACKAGING.md)。

---

## 许可

- 本仓库代码：MIT，见 [`LICENSE`](LICENSE)
- 字体、音频、Remotion 依赖：见 [`NOTICE.md`](NOTICE.md)
- 使用前请确认你拥有素材/音乐/字体的商用权利
