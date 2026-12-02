import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/* ---------------- 设计系统 ---------------- */

const P = {
  paper: '#F1E8D8',
  cream: '#FBF5E9',
  ink: '#16120D',
  red: '#D4382A',
  muted: '#6E6253',
  rule: '#CBBBA3',
  dim: '#9A8B76',
};

const F = {
  serif: '"Instrument Serif", "Noto Serif SC", Georgia, serif',
  cn: '"Noto Serif SC", "Songti SC", SimSun, serif',
  mono: '"JetBrains Mono", "SFMono-Regular", Consolas, monospace',
  sans: '"PingFang SC", "Microsoft YaHei", sans-serif',
};

const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const SUBS = [
  { s: 0, e: 3, t: '2026 年的 AI，看三个数字。' },
  { s: 3, e: 7.5, t: '第一个：ChatGPT 每周活跃用户，9 亿。' },
  { s: 7.5, e: 11, t: '全球每 9 个人，就有 1 个每周在用 AI。' },
  { s: 11, e: 17, t: '第二个：Google 一出现 AI 概览，网站点击率从 15% 掉到 8%。' },
  { s: 17, e: 23, t: '点进来的人，少了一半。靠搜索流量吃饭的生意，正在被改写。' },
  { s: 23, e: 28.5, t: '第三个：微信 AI 小程序，100 天冒出 2.7 万个。' },
  { s: 28.5, e: 35, t: '其中 70% 是个人开发者——一个人做 AI 产品，第一次成了平台级现象。' },
  { s: 35, e: 41, t: '但另一面：抖音一个月处置 50.7 万个 AI 违规账号。' },
  { s: 41, e: 47, t: '批量、低质、不标识，正在被清场。' },
  { s: 47, e: 53.5, t: '所以 2026 年的机会，不是“做 AI”。' },
  { s: 53.5, e: 60, t: '是“用 AI 做出别人做不出的东西”。你记住哪个数字？' },
];

const SOURCES: { from: number; to: number; text: string }[] = [
  { from: 3, to: 11, text: 'a16z · Top 100 Gen AI Consumer Apps · 2026-03' },
  { from: 11, to: 23, text: 'Pew Research · 2025-07' },
  { from: 23, to: 35, text: '证券时报 · 2026-04' },
  { from: 35, to: 47, text: '抖音黑板报 · 2026-10' },
];

/* ---------------- 字体 ---------------- */

const FontFaces: React.FC = () => (
  <style>{`
    @font-face{font-family:'Instrument Serif';src:url('${staticFile('fonts/instrument-serif-0.ttf')}') format('truetype');font-weight:400;font-style:normal;}
    @font-face{font-family:'Instrument Serif';src:url('${staticFile('fonts/instrument-serif-1.ttf')}') format('truetype');font-weight:400;font-style:italic;}
    @font-face{font-family:'JetBrains Mono';src:url('${staticFile('fonts/jetbrains-mono-0.ttf')}') format('truetype');font-weight:400;}
    @font-face{font-family:'JetBrains Mono';src:url('${staticFile('fonts/jetbrains-mono-1.ttf')}') format('truetype');font-weight:600;}
    @font-face{font-family:'Noto Serif SC';src:url('${staticFile('fonts/noto-serif-sc-0.woff2')}') format('woff2');font-weight:400;}
    @font-face{font-family:'Noto Serif SC';src:url('${staticFile('fonts/noto-serif-sc-1.woff2')}') format('woff2');font-weight:700;}
  `}</style>
);

/* ---------------- 纸张、网格、颗粒 ---------------- */

const NOISE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"
  );

const Paper: React.FC<{ red?: boolean }> = ({ red }) => {
  const frame = useCurrentFrame();
  if (red) {
    return (
      <AbsoluteFill style={{ backgroundColor: P.red }}>
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(1000px 700px at 80% 0%, rgba(0,0,0,0.18), transparent 60%), radial-gradient(700px 500px at 0% 100%, rgba(255,255,255,0.08), transparent 60%)',
          }}
        />
        <Grain opacity={0.14} blend="multiply" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: P.paper }}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(1200px 800px at 75% -10%, rgba(255,255,255,0.55), transparent 60%), radial-gradient(900px 700px at -10% 110%, rgba(203,187,163,0.35), transparent 60%), linear-gradient(180deg,#F3EBDD 0%,#EFE5D3 100%)',
        }}
      />
      <GridLines />
      <Grain opacity={0.09} blend="multiply" />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: ((frame * 0.6) % 2200) - 120,
          height: 120,
          background: 'linear-gradient(180deg,transparent,rgba(22,18,13,0.025),transparent)',
        }}
      />
    </AbsoluteFill>
  );
};

const Grain: React.FC<{ opacity: number; blend: 'multiply' | 'screen' }> = ({ opacity, blend }) => (
  <AbsoluteFill
    style={{
      backgroundImage: `url("${NOISE}")`,
      backgroundSize: '240px 240px',
      opacity,
      mixBlendMode: blend,
      pointerEvents: 'none',
    }}
  />
);

const GridLines: React.FC = () => (
  <>
    {[90, 270, 540, 810, 990].map((x) => (
      <div
        key={x}
        style={{ position: 'absolute', left: x, top: 0, bottom: 0, width: 1, background: 'rgba(22,18,13,0.07)' }}
      />
    ))}
    {[140, 1780].map((y) => (
      <div
        key={y}
        style={{ position: 'absolute', left: 0, right: 0, top: y, height: 1, background: 'rgba(22,18,13,0.10)' }}
      />
    ))}
    {[90, 990].map((x) => (
      <div
        key={`t${x}`}
        style={{ position: 'absolute', left: x - 7, top: 132, width: 14, height: 1, background: P.ink, opacity: 0.35 }}
      />
    ))}
  </>
);

/* ---------------- 通用 ---------------- */

const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  distance?: number;
}> = ({ children, delay = 0, duration = 20, distance = 110 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, duration], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div style={{ overflow: 'hidden' }}>
      <div style={{ transform: `translateY(${(1 - p) * distance}%)` }}>{children}</div>
    </div>
  );
};

const Rule: React.FC<{ delay?: number; color?: string; height?: number }> = ({
  delay = 0,
  color = P.ink,
  height = 2,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 18], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  return <div style={{ width: `${p * 100}%`, height, background: color }} />;
};

const Kicker: React.FC<{ children: React.ReactNode; red?: boolean; light?: boolean }> = ({
  children,
  red,
  light,
}) => (
  <div
    style={{
      fontFamily: F.mono,
      fontSize: 22,
      letterSpacing: 4,
      color: light ? 'rgba(251,245,233,0.82)' : red ? P.red : P.muted,
      textTransform: 'uppercase',
      fontWeight: 600,
    }}
  >
    {children}
  </div>
);

const SceneShell: React.FC<{
  duration: number;
  red?: boolean;
  children: React.ReactNode;
}> = ({ duration, red, children }) => {
  const frame = useCurrentFrame();
  const wipe = interpolate(frame, [0, 12], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const drift = interpolate(frame, [0, duration], [1, 1.018], CLAMP);
  return (
    <AbsoluteFill
      style={{
        clipPath: `inset(0 0 ${(1 - wipe) * 100}% 0)`,
        transform: `scale(${drift})`,
        transformOrigin: '50% 46%',
      }}
    >
      <Paper red={red} />
      {children}
    </AbsoluteFill>
  );
};

/* ---------------- 页眉页脚 ---------------- */

const pageOf = (t: number) => {
  if (t < 3) return 1;
  if (t < 11) return 2;
  if (t < 23) return 3;
  if (t < 35) return 4;
  if (t < 47) return 5;
  return 6;
};

const Chrome: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const red = t >= 35 && t < 47;
  const ink = red ? P.cream : P.ink;
  const sub = red ? 'rgba(251,245,233,0.92)' : P.muted;
  const page = pageOf(t);

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: 90,
          top: 92,
          right: 90,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          fontFamily: F.mono,
          fontSize: 20,
          letterSpacing: 4,
          color: ink,
        }}
      >
        <span style={{ fontWeight: 600 }}>AI FRONTIER</span>
        <span style={{ color: sub }}>ISSUE 01 — 2026.11</span>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          bottom: 66,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          fontFamily: F.mono,
          fontSize: 17,
          letterSpacing: 3,
          color: sub,
        }}
      >
        <span>AI 生成 · 数据整理</span>
        <span>
          EP.01 / P.0{page} — 06
        </span>
      </div>
    </>
  );
};

/* ---------------- 字幕与来源 ---------------- */

const Caption: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cue = SUBS.find((s) => t >= s.s && t < s.e) ?? (t >= 60 ? SUBS[SUBS.length - 1] : null);
  if (!cue) return null;
  const red = t >= 35 && t < 47;
  const bg = red ? P.cream : 'rgba(251,245,233,0.94)';
  const fg = red ? P.ink : P.ink;

  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 90,
        bottom: 118,
        display: 'flex',
        gap: 16,
        alignItems: 'stretch',
      }}
    >
      <div style={{ width: 5, background: red ? P.ink : P.red, flex: '0 0 5px' }} />
      <div
        style={{
          background: bg,
          color: fg,
          fontFamily: F.cn,
          fontWeight: 400,
          fontSize: 40,
          lineHeight: 1.42,
          padding: '12px 20px',
          letterSpacing: 0.5,
        }}
      >
        {cue.t}
      </div>
    </div>
  );
};

const SourceLine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const src = SOURCES.find((s) => t >= s.from && t < s.to);
  if (!src) return null;
  const red = t >= 35 && t < 47;
  return (
    <div
      style={{
        position: 'absolute',
        right: 90,
        top: red ? 178 : undefined,
        bottom: red ? undefined : 92,
        fontFamily: F.mono,
        fontSize: 16,
        letterSpacing: 1.5,
        color: red ? 'rgba(251,245,233,0.82)' : P.dim,
        textAlign: 'right',
        maxWidth: 520,
      }}
    >
      {src.text}
    </div>
  );
};

/* ---------------- 场景 1：封面 ---------------- */

const SceneCover: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 200 } });
  const scale = interpolate(s, [0, 1], [0.94, 1]);
  const stamp = interpolate(frame, [45, 60], [0, 1], CLAMP);

  return (
    <SceneShell duration={90}>
      <div style={{ position: 'absolute', left: 90, right: 90, top: 300 }}>
        <Reveal delay={0} duration={22}>
          <Kicker>2026 · 年度特刊</Kicker>
        </Reveal>

        <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 6 }}>
          <Reveal delay={6} duration={26}>
            <div
              style={{
                fontFamily: F.serif,
                fontSize: 600,
                lineHeight: 0.78,
                color: P.ink,
                letterSpacing: -18,
                transform: `scale(${scale})`,
                transformOrigin: 'left bottom',
              }}
            >
              3
            </div>
          </Reveal>
          <div style={{ marginLeft: 18, paddingBottom: 70 }}>
            <Reveal delay={14} duration={22}>
              <div style={{ fontFamily: F.cn, fontSize: 128, fontWeight: 700, color: P.ink, letterSpacing: 4 }}>
                个数字
              </div>
            </Reveal>
          </div>
        </div>

        <div style={{ marginTop: 6 }}>
          <Reveal delay={24} duration={22}>
            <div style={{ fontFamily: F.cn, fontSize: 78, fontWeight: 400, color: P.ink, letterSpacing: 2 }}>
              看懂 AI 走到哪了
            </div>
          </Reveal>
          <div style={{ marginTop: 18, width: 520 }}>
            <Rule delay={34} color={P.red} height={6} />
          </div>
        </div>

        <Reveal delay={40} duration={20}>
          <div style={{ marginTop: 22, fontFamily: F.mono, fontSize: 20, letterSpacing: 3, color: P.muted }}>
            不看发布会，看数字。
          </div>
        </Reveal>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 90,
          top: 300,
          width: 250,
          height: 250,
          borderRadius: '50%',
          border: `3px solid ${P.red}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `rotate(9deg) scale(${stamp})`,
          opacity: stamp,
        }}
      >
        <div style={{ textAlign: 'center', fontFamily: F.mono, color: P.red, letterSpacing: 2 }}>
          <div style={{ fontSize: 16 }}>EST.</div>
          <div style={{ fontSize: 44, fontWeight: 600 }}>2026</div>
          <div style={{ fontSize: 14 }}>VOL.01</div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 90, right: 90, bottom: 360 }}>
        <Rule delay={40} color={P.ink} height={1} />
        <div style={{ display: 'flex', gap: 40, marginTop: 16 }}>
          {[
            ['9 亿', 'ChatGPT 周活'],
            ['8%', '搜索点击率'],
            ['2.7 万', 'AI 小程序'],
          ].map(([a, b], i) => (
            <Reveal key={a} delay={38 + i * 5} duration={18}>
              <div style={{ fontFamily: F.serif, fontSize: 42, color: P.ink, lineHeight: 1 }}>{a}</div>
              <div style={{ fontFamily: F.mono, fontSize: 15, color: P.muted, marginTop: 6, letterSpacing: 1 }}>{b}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};

/* ---------------- 场景 2：9 亿 ---------------- */

const DotNine: React.FC = () => {
  const frame = useCurrentFrame();
  const lit = interpolate(frame, [30, 48], [0, 1], CLAMP);
  return (
    <div
      style={{
        position: 'absolute',
        right: 90,
        top: 1040,
        width: 330,
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 92px)',
        gap: 18,
      }}
    >
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={i}
          style={{
            width: 92,
            height: 92,
            borderRadius: '50%',
            background: i === 0 ? P.red : 'transparent',
            border: `1.5px solid ${i === 0 ? P.red : 'rgba(22,18,13,0.35)'}`,
            opacity: i === 0 ? 0.3 + 0.7 * lit : 1,
            transform: i === 0 ? `scale(${0.85 + 0.15 * lit})` : 'none',
          }}
        />
      ))}
      <div
        style={{
          gridColumn: '1 / span 3',
          marginTop: 12,
          fontFamily: F.mono,
          fontSize: 16,
          letterSpacing: 2,
          color: P.muted,
        }}
      >
        9 个人里，1 个每周在用
      </div>
    </div>
  );
};

const SceneNine: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 26], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const value = (9.0 * p).toFixed(1);
  const grow = interpolate(frame, [26, 44], [0, 1], CLAMP);

  return (
    <SceneShell duration={240}>
      <div style={{ position: 'absolute', left: 90, right: 90, top: 300 }}>
        <Reveal delay={0}>
          <Kicker red>01 — USERS</Kicker>
        </Reveal>

        <div style={{ marginTop: 18, display: 'flex', alignItems: 'flex-end' }}>
          <div
            style={{
              fontFamily: F.serif,
              fontSize: 360,
              lineHeight: 0.82,
              color: P.ink,
              letterSpacing: -10,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {value}
          </div>
          <div style={{ fontFamily: F.cn, fontSize: 92, color: P.ink, marginBottom: 30, marginLeft: 14 }}>亿</div>
        </div>

        <div style={{ marginTop: 10, width: 620 }}>
          <Rule delay={18} color={P.red} height={4} />
        </div>

        <Reveal delay={24}>
          <div style={{ marginTop: 22, maxWidth: 660, fontFamily: F.cn, fontSize: 36, color: P.ink, lineHeight: 1.55 }}>
            ChatGPT 每周活跃用户。
            <br />
            全球每 <span style={{ color: P.red, fontWeight: 700 }}>9 个人</span>，就有 1 个每周在用 AI。
          </div>
        </Reveal>

        <Reveal delay={40}>
          <div
            style={{
              marginTop: 40,
              maxWidth: 560,
              fontFamily: F.serif,
              fontStyle: 'italic',
              fontSize: 48,
              lineHeight: 1.3,
              color: P.ink,
            }}
          >
            “AI 不再是工具，它正在变成基础设施。”
          </div>
        </Reveal>
      </div>

      <DotNine />

      <div
        style={{
          position: 'absolute',
          left: 90,
          bottom: 440,
          width: 170,
          height: 170,
          borderRadius: '50%',
          border: `2px solid ${P.red}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: 'rotate(-7deg)',
        }}
      >
        <div style={{ textAlign: 'center', color: P.red }}>
          <div style={{ fontFamily: F.serif, fontSize: 54, lineHeight: 1 }}>1/9</div>
          <div style={{ fontFamily: F.mono, fontSize: 12, letterSpacing: 2, marginTop: 4 }}>WEEKLY</div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 90,
          bottom: 300,
          fontFamily: F.mono,
          fontSize: 15,
          letterSpacing: 2,
          color: P.dim,
        }}
      >
        FIG.01 — WEEKLY ACTIVE USERS
      </div>

      <div
        style={{
          position: 'absolute',
          right: 90,
          bottom: 300,
          width: 300,
          height: 2,
          background: P.ink,
          opacity: 0.25,
          transform: `scaleX(${grow})`,
          transformOrigin: 'right center',
        }}
      />
    </SceneShell>
  );
};

/* ---------------- 场景 3：15% vs 8% ---------------- */

const EditorialBar: React.FC<{
  x: number;
  height: number;
  label: string;
  value: string;
  red?: boolean;
  progress: number;
}> = ({ x, height, label, value, red, progress }) => {
  const h = height * progress;
  const base = 1480;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: base,
          width: 170,
          height: 1,
          background: P.ink,
          opacity: 0.5,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x,
          top: base - h,
          width: 170,
          height: h,
          background: red
            ? `repeating-linear-gradient(135deg, ${P.red} 0 8px, #B92C20 8px 16px)`
            : `repeating-linear-gradient(135deg, ${P.ink} 0 7px, #2A241C 7px 14px)`,
          opacity: 0.94,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x,
          top: base - h - 86,
          fontFamily: F.serif,
          fontSize: 76,
          color: red ? P.red : P.ink,
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: base + 18,
          width: 200,
          fontFamily: F.mono,
          fontSize: 16,
          letterSpacing: 1.5,
          color: P.muted,
          lineHeight: 1.5,
        }}
      >
        {label}
      </div>
    </>
  );
};

const SceneBars: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p1 = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 200 } });
  const p2 = spring({ frame: Math.max(0, frame - 28), fps, config: { damping: 200 } });
  const drop = interpolate(frame, [40, 52], [0, 1], CLAMP);

  return (
    <SceneShell duration={360}>
      <div style={{ position: 'absolute', left: 90, right: 90, top: 300 }}>
        <Reveal delay={0}>
          <Kicker red>02 — SEARCH</Kicker>
        </Reveal>
        <Reveal delay={8}>
          <div style={{ marginTop: 16, fontFamily: F.cn, fontSize: 78, fontWeight: 700, color: P.ink }}>
            AI 概览出现，
            <br />
            网站点击率
            <span style={{ color: P.red }}> 少了一半</span>。
          </div>
        </Reveal>
        <div style={{ marginTop: 18, width: 560 }}>
          <Rule delay={18} color={P.ink} height={1} />
        </div>
      </div>

      <EditorialBar x={200} height={520} label="没有 AI 概览" value="15%" progress={p1} />
      <EditorialBar x={560} height={520 * (8 / 15)} label="有 AI 概览" value="8%" red progress={p2} />

      <div
        style={{
          position: 'absolute',
          left: 200,
          top: 640,
          width: 560,
          height: 2,
          background: P.red,
          transform: `scaleX(${drop})`,
          transformOrigin: 'left center',
          opacity: 0.8,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 800,
          top: 980,
          fontFamily: F.mono,
          fontSize: 18,
          letterSpacing: 2,
          color: P.red,
          opacity: drop,
          transform: `rotate(-4deg)`,
        }}
      >
        −47%
      </div>

      <div
        style={{
          position: 'absolute',
          left: 90,
          bottom: 300,
          fontFamily: F.mono,
          fontSize: 15,
          letterSpacing: 1.5,
          color: P.dim,
        }}
      >
        FIG.02 — CTR, WITH VS. WITHOUT AI OVERVIEW
      </div>

      <div
        style={{
          position: 'absolute',
          right: 90,
          bottom: 300,
          width: 300,
          fontFamily: F.cn,
          fontSize: 24,
          lineHeight: 1.5,
          color: P.muted,
          textAlign: 'right',
        }}
      >
        靠搜索流量吃饭的生意，
        <br />
        正在被改写。
      </div>
    </SceneShell>
  );
};

/* ---------------- 场景 4：2.7 万 / 70% ---------------- */

const DotHundred: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [20, 55], [0, 1], CLAMP);
  const redCount = Math.round(70 * p);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 22px)', gap: 8, marginTop: 22 }}>
      {Array.from({ length: 100 }).map((_, i) => (
        <div
          key={i}
          style={{
            width: 22,
            height: 22,
            background: i < redCount ? P.red : 'transparent',
            border: `1px solid ${i < redCount ? P.red : 'rgba(22,18,13,0.25)'}`,
          }}
        />
      ))}
    </div>
  );
};

const SceneNum27: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 28], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const value = (2.7 * p).toFixed(1);
  const stamp = interpolate(frame, [40, 58], [0, 1], CLAMP);

  return (
    <SceneShell duration={360}>
      <div style={{ position: 'absolute', left: 90, right: 90, top: 300 }}>
        <Reveal delay={0}>
          <Kicker red>03 — DEVELOPERS</Kicker>
        </Reveal>

        <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 12 }}>
          <div
            style={{
              fontFamily: F.serif,
              fontSize: 330,
              lineHeight: 0.82,
              color: P.ink,
              letterSpacing: -10,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {value}
          </div>
          <div style={{ fontFamily: F.cn, fontSize: 84, color: P.ink, marginBottom: 28, marginLeft: 16 }}>万个</div>
        </div>

        <div style={{ marginTop: 8, width: 520 }}>
          <Rule delay={16} color={P.ink} height={1} />
        </div>

        <Reveal delay={20}>
          <div style={{ marginTop: 20, maxWidth: 560, fontFamily: F.cn, fontSize: 34, color: P.ink, lineHeight: 1.6 }}>
            微信 AI 小程序，上线 100 天。
            <br />
            其中 <span style={{ color: P.red, fontWeight: 700 }}>70%</span> 是个人开发者。
          </div>
        </Reveal>

        <Reveal delay={34}>
          <div style={{ marginTop: 26, maxWidth: 540, fontFamily: F.cn, fontSize: 26, color: P.muted, lineHeight: 1.7 }}>
            一个人做 AI 产品，第一次成了平台级现象。
          </div>
        </Reveal>
      </div>

      <div style={{ position: 'absolute', right: 90, top: 980, width: 340 }}>
        <div style={{ fontFamily: F.mono, fontSize: 15, letterSpacing: 2, color: P.dim }}>FIG.03 — 100 个开发者</div>
        <DotHundred />
        <div style={{ marginTop: 16, fontFamily: F.mono, fontSize: 15, color: P.muted, letterSpacing: 1.5 }}>
          70 / 100 = 个人开发者
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 90,
          bottom: 340,
          width: 220,
          height: 220,
          borderRadius: '50%',
          border: `3px solid ${P.red}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `rotate(-8deg) scale(${stamp})`,
          opacity: stamp,
        }}
      >
        <div style={{ textAlign: 'center', color: P.red }}>
          <div style={{ fontFamily: F.serif, fontSize: 64, lineHeight: 1 }}>70%</div>
          <div style={{ fontFamily: F.mono, fontSize: 13, letterSpacing: 1.5, marginTop: 4 }}>INDIE</div>
        </div>
      </div>
    </SceneShell>
  );
};

/* ---------------- 场景 5：50.7 万（红页） ---------------- */

const SceneWarning: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 26], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const value = (50.7 * p).toFixed(1);
  const slash = interpolate(frame, [30, 46], [0, 1], CLAMP);

  return (
    <SceneShell duration={360} red>
      <div style={{ position: 'absolute', left: 90, right: 90, top: 300 }}>
        <Kicker light>04 — THE OTHER SIDE</Kicker>
        <Reveal delay={8}>
          <div style={{ marginTop: 18, fontFamily: F.cn, fontSize: 44, color: P.cream, lineHeight: 1.5 }}>
            抖音一个月处置的
            <br />
            AI 违规账号
          </div>
        </Reveal>

        <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 10 }}>
          <div
            style={{
              fontFamily: F.serif,
              fontSize: 330,
              lineHeight: 0.8,
              color: P.cream,
              letterSpacing: -10,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {value}
          </div>
          <div style={{ fontFamily: F.cn, fontSize: 88, color: P.cream, marginBottom: 26, marginLeft: 14 }}>万个</div>
        </div>

        <div style={{ marginTop: 14, width: 640 }}>
          <Rule delay={20} color={P.cream} height={6} />
        </div>

        <Reveal delay={26}>
          <div style={{ marginTop: 24, fontFamily: F.cn, fontSize: 38, color: P.ink, lineHeight: 1.55 }}>
            批量、低质、不标识——
            <br />
            正在被清场。
          </div>
        </Reveal>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 90,
          top: 1130,
          width: 620,
          background: P.ink,
          padding: '24px 28px 26px',
        }}
      >
        <div style={{ fontFamily: F.mono, fontSize: 13, letterSpacing: 3, color: 'rgba(251,245,233,0.55)' }}>
          EDITOR'S NOTE
        </div>
        <div style={{ marginTop: 10, fontFamily: F.cn, fontSize: 26, lineHeight: 1.7, color: P.cream }}>
          批量生产的时代结束了。
          <br />
          留下来的，是有信息增量的人。
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 58,
          background: `repeating-linear-gradient(135deg, ${P.ink} 0 26px, ${P.cream} 26px 52px)`,
          opacity: 0.35,
          transform: `translateY(${(1 - slash) * 100}%)`,
        }}
      />
    </SceneShell>
  );
};

/* ---------------- 场景 6：结尾 ---------------- */

const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const last = interpolate(frame, [80, 96], [0, 1], CLAMP);

  return (
    <SceneShell duration={390}>
      <div style={{ position: 'absolute', left: 90, right: 90, top: 330 }}>
        <Reveal delay={0}>
          <Kicker red>05 — AFTER</Kicker>
        </Reveal>

        <div style={{ marginTop: 26 }}>
          <Reveal delay={10} duration={24}>
            <div style={{ fontFamily: F.cn, fontSize: 92, color: P.muted, lineHeight: 1.35 }}>不是「做 AI」。</div>
          </Reveal>
          <Reveal delay={24} duration={24}>
            <div style={{ fontFamily: F.cn, fontSize: 92, color: P.ink, lineHeight: 1.35 }}>是用 AI 做出</div>
          </Reveal>
          <Reveal delay={38} duration={24}>
            <div style={{ fontFamily: F.cn, fontSize: 92, color: P.red, lineHeight: 1.35, fontWeight: 700 }}>
              别人做不出的东西。
            </div>
          </Reveal>
        </div>

        <div style={{ marginTop: 40, width: 760 }}>
          <Rule delay={58} color={P.ink} height={1} />
        </div>

        <div
          style={{
            marginTop: 18,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            opacity: last,
          }}
        >
          <div style={{ fontFamily: F.mono, fontSize: 18, letterSpacing: 2, color: P.muted }}>
            数据 / 判断 / 审美
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 18, letterSpacing: 2, color: P.red }}>你记住哪个数字？</div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 40,
          bottom: 230,
          fontFamily: F.serif,
          fontSize: 420,
          lineHeight: 0.8,
          color: 'rgba(22,18,13,0.045)',
          pointerEvents: 'none',
        }}
      >
        06
      </div>
    </SceneShell>
  );
};

/* ---------------- 主合成 ---------------- */

export const AIFrontier01: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: P.paper, fontFamily: F.cn }}>
      <FontFaces />
      <Audio src={staticFile('bed.m4a')} volume={0.35} />

      <Sequence from={0} durationInFrames={90}>
        <SceneCover />
      </Sequence>
      <Sequence from={90} durationInFrames={240}>
        <SceneNine />
      </Sequence>
      <Sequence from={330} durationInFrames={360}>
        <SceneBars />
      </Sequence>
      <Sequence from={690} durationInFrames={360}>
        <SceneNum27 />
      </Sequence>
      <Sequence from={1050} durationInFrames={360}>
        <SceneWarning />
      </Sequence>
      <Sequence from={1410} durationInFrames={390}>
        <SceneOutro />
      </Sequence>

      <Chrome />
      <Caption />
      <SourceLine />
    </AbsoluteFill>
  );
};
