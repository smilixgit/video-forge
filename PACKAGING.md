# 封装评估：Skill、程序，还是混合？

> 目标：把“编辑设计风格的 60 秒竖屏数据视频”这套能力，做成可以跨机器、跨项目、跨 agent 复用的东西。

---

## 一、结论

**做成混合：程序是核，Skill 是壳。**

- **程序（CLI + 模板）**：负责“确定性”——渲染、字体、音频、临时目录、浏览器、校验、帧检查。
- **Skill（SKILL.md + references）**：负责“判断力”——选题、脚本、分镜选择、文案、审美规则、QA 和迭代。
- **契约（video.json）**：两者之间唯一的数据接口。

一句话：**Skill 不可移植，程序可以；但没有 Skill，程序每次都要人写代码。**

---

## 二、三种方案对比

| 维度 | 纯 Skill | 纯程序 | 混合 |
|---|---|---|---|
| 可移植 | 2（仍依赖本机工程） | 5（复制即用） | 5 |
| 可复现 | 2（靠 agent 每次发挥） | 5（固定命令） | 5 |
| 创意灵活 | 5 | 3（要改代码） | 5 |
| Agent 易用 | 5 | 2（要懂参数） | 5 |
| CI/批量化 | 1 | 5 | 5 |
| 维护成本 | 4 | 3 | 3 |
| 新人上手 | 4 | 2 | 4 |

**纯 Skill 的问题**：它只是说明书。换一台机器，没有 `src/`、`public/fonts`、`package.json`，它什么也渲染不出来。

**纯程序的问题**：它只会执行。每次换选题、换文案、换配色，都要改代码；agent 也很难判断“这条片子好不好”。

**混合**：程序保证“每次都能出片”，Skill 保证“每次出得像人做的”。

---

## 三、目标架构

```
video-forge/
├── package.json                 # bin: video-forge
├── bin/
│   └── video-forge.mjs          # init / render / verify / voice
├── template/                    # Remotion 工程（不含 node_modules）
│   ├── package.json             # 锁定 remotion@4.0.540 / react@18.3.1
│   ├── src/
│   │   ├── index.ts
│   │   ├── Root.tsx
│   │   ├── Video.tsx            # 从 video.json 读内容
│   │   └── theme.ts             # 纸张/墨/红、字体栈
│   └── public/
│       ├── fonts/               # Instrument Serif / JetBrains Mono / Noto Serif SC 子集
│       └── bed.m4a
├── schema/
│   └── video.schema.json        # 场景、数字、字幕、来源
├── examples/
│   └── ai-frontier-01/
│       ├── video.json
│       ├── voice.mp3            # 可选
│       └── out/
└── SKILL.md                     # agent 入口
```

### 契约：video.json

```json
{
  "meta": {
    "title": "3 个数字，看懂 2026 年的 AI",
    "issue": "EP.01",
    "duration": 60,
    "fps": 30,
    "width": 1080,
    "height": 1920
  },
  "theme": {
    "paper": "#F1E8D8",
    "ink": "#16120D",
    "red": "#D4382A"
  },
  "scenes": [
    { "type": "cover", "kicker": "2026 · 年度特刊", "big": "3", "title": "个数字", "subtitle": "看懂 AI 走到哪了" },
    { "type": "stat", "kicker": "01 — USERS", "value": 9.0, "unit": "亿", "label": "ChatGPT 每周活跃用户", "note": "全球每 9 个人，就有 1 个每周在用 AI。" },
    { "type": "bars", "kicker": "02 — SEARCH", "items": [{ "label": "没有 AI 概览", "value": 15 }, { "label": "有 AI 概览", "value": 8 }], "unit": "%" },
    { "type": "stat", "kicker": "03 — DEVELOPERS", "value": 2.7, "unit": "万个", "label": "微信 AI 小程序，100 天", "extra": "70% 是个人开发者" },
    { "type": "warning", "kicker": "04 — THE OTHER SIDE", "value": 50.7, "unit": "万个", "label": "抖音一个月处置的 AI 违规账号" },
    { "type": "outro", "lines": ["不是「做 AI」。", "是用 AI 做出", "别人做不出的东西。"], "cta": "你记住哪个数字？" }
  ],
  "captions": [
    { "start": 0, "end": 3, "text": "2026 年的 AI，看三个数字。" }
  ],
  "sources": [
    { "from": 3, "to": 11, "text": "a16z · Top 100 Gen AI Consumer Apps · 2026-03" }
  ]
}
```

### 程序命令

```bash
npx video-forge init my-video --template editorial
npx video-forge render my-video            # 读 video.json → out/video.mp4
npx video-forge verify my-video            # ffprobe + 抽 3 帧 + 检查时长/分辨率/音轨
npx video-forge voice my-video --text ...  # 可选：Edge TTS 草稿音
npx video-forge preview my-video           # remotion studio
```

`render` 负责：

- 检测 Node / Chrome / ffmpeg；
- 把 `TEMP/TMP` 指到项目 `.tmp`（避免 C 盘权限问题）；
- `npm ci`（如果 node_modules 不存在）；
- `npx remotion render ... --browser-executable=<detected>`；
- 输出 `out/video.mp4`、`out/still-*.png`。

`verify` 负责：

- `ffprobe` 检查 duration / fps / 分辨率 / 音轨；
- 抽 0s / 中段 / 结尾三帧；
- 断言时长与 `video.json` 的 `duration` 一致。

### Skill 负责

- 判断这个选题适不适合做、做多长、竖屏还是横屏；
- 把选题写成 `video.json`（场景类型、数字、字幕、来源）；
- 遵守设计规则（纸张、衬线、黑红、网格、遮罩上浮、颗粒）；
- 渲染后看 `still-*.png`，判断排版、溢出、节奏；
- 决定“继续改”还是“可以发”。

Skill 不负责：装依赖、找 Chrome、改渲染参数、处理 ffmpeg 报错。

---

## 四、可移植清单

### 必须带走

- `template/src`（React 场景）
- `template/public/fonts`（6 个字体文件，约 0.6 MB）
- `template/public/bed.m4a`（约 1 MB）
- `template/package.json` + `package-lock.json`
- `schema/video.schema.json`
- `bin/video-forge.mjs`
- `SKILL.md` + `references/design.md`

### 不要带走

- `node_modules`（453 MB）
- `out/`（成片，按需）
- `tts/`、`tts2/`（中间音频）
- `voice-samples/`（只作试听）
- `.tmp/`（临时目录）

### 目标机器需要

- Node.js 22+
- Chrome 或 Edge
- ffmpeg（校验/音频；Remotion 渲染自带编码器）
- 首次 `npm ci` 需要网络

### 跨平台注意

- 不要硬编码 `C:\Program Files\...`，用 `CHROME_PATH` 或自动探测；
- `TEMP/TMP` 指到项目 `.tmp`，不要用系统盘；
- 字体路径用 `staticFile()`，不要写绝对路径；
- 时长/帧率从 `video.json` 读，不要散落在代码里。

---

## 五、迁移步骤

### Phase 1（0.5–1 天）：拆模板

1. 复制 `src/`、`public/fonts`、`public/bed.m4a`、`package.json`、`tsconfig.json` 到 `video-forge/template/`；
2. 删除 `node_modules`、`out`、`tts`、`tts2`、`voice-samples`；
3. 生成 `package-lock.json`，锁定版本；
4. 写 `.gitignore`；
5. 在另一台机器上 `npm ci && npx remotion render` 跑通。

### Phase 2（1–2 天）：配置驱动

1. 把 `Video.tsx` 里写死的数字/文案/字幕抽到 `video.json`；
2. 场景组件按 `type` 分发：`cover | stat | bars | donut | warning | outro`；
3. `Root.tsx` 从 `video.json` 读 `duration/fps/size`；
4. 写 `schema/video.schema.json`，`render` 前校验。

### Phase 3（0.5 天）：CLI + Skill

1. `bin/video-forge.mjs`：`init/render/verify/voice/preview`；
2. `SKILL.md`：工作流 + 设计规则 + QA 清单；
3. `examples/ai-frontier-01` 作为可运行样例；
4. 在空目录里从 0 跑到成片，验证可移植。

### Phase 4（可选）：分发

- `npm pack` 成 tarball，或推到私有 GitHub；
- `npx video-forge` 直接用；
- CI 里 `render + verify`，产物上传对象存储。

---

## 六、成本与风险

| 项 | 评估 |
|---|---|
| 拆模板 | 0.5–1 天 |
| 配置驱动 | 1–2 天 |
| CLI + Skill | 0.5 天 |
| 总计 | **2–3 天** |
| Remotion 许可 | 个人/小团队免费；公司规模使用需确认 Remotion 商业许可 |
| 字体 | Instrument Serif / JetBrains Mono / Noto Serif SC 均为 OFL，可随包分发 |
| Edge TTS | 免费接口无明确商用授权；正式发布用自己的录音或有授权的 TTS |
| Chrome | 目标机器需有 Chrome/Edge，或允许 Remotion 下载 Headless Shell |
| 存储 | 模板约 2 MB；`node_modules` 453 MB，装一次即可 |

---

## 七、为什么不直接做成纯程序

因为这套东西的“价值”不在渲染，而在：

- 知道什么时候用衬线、什么时候用红页；
- 知道 60 秒里该放几个数字；
- 知道字幕要压到 40px、行高 1.42；
- 知道“AI 味”长什么样，怎么避开。

这些是判断，不是 API。程序只能执行判断，Skill 才能承载判断。

---

## 八、为什么不直接做成纯 Skill

因为纯 Skill 换一台机器就废了：没有模板、没有字体、没有 lockfile、没有 Chrome 检测，agent 只能重新写一遍。

Skill 是“说明书”，程序是“机器”。说明书不能代替机器。

---

## 九、参考：HyperFrames 的做法

工作区里的 `hyperframes` 就是混合形态：

- `hyperframes/SKILL.md`：工作流、渲染契约、场景类型、审核规则；
- `hyperframes-cli/SKILL.md`：`init / check / snapshot / render / preview / tts` 命令表；
- 真正的渲染、浏览器、编码、云渲染都在 CLI 里。

它的 SKILL.md 甚至明确写了“先 `check`，再 `snapshot`，再 `render`”的闭环——这正是我们该抄的作业。

---

## 十、建议

**先做 Phase 1 + Phase 3 的最小闭环**：

1. 拆出 `video-forge/template`（不带 node_modules）；
2. 写 `bin/video-forge.mjs` 的 `init/render/verify`；
3. 写 `SKILL.md`；
4. 在空目录跑一遍：`init → 改 video.json → render → verify → 出片`。

配置驱动（Phase 2）可以第二步做；先用“模板 + 改代码”也能移植，只是每次改文案要动 `Video.tsx`。
