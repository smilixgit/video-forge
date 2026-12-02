#!/usr/bin/env node
// video-forge: portable wrapper around the Remotion editorial template.
// Usage: node bin/video-forge.mjs <init|render|verify|preview|help> [dir] [options]

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');
const TEMPLATE = path.join(PKG_ROOT, 'template');

const args = process.argv.slice(2);
const cmd = args[0] || 'help';

function log(msg) {
  console.log(`\n[video-forge] ${msg}`);
}
function fail(msg) {
  console.error(`\n[video-forge] ERROR: ${msg}`);
  process.exit(1);
}

function flag(name, fallback) {
  const hit = args.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return fallback;
  if (hit.includes('=')) return hit.slice(hit.indexOf('=') + 1);
  const i = args.indexOf(hit);
  return args[i + 1];
}

function positional() {
  return args.slice(1).filter((a) => !a.startsWith('--') && a !== flag('out') && a !== flag('composition'));
}

function exists(p) {
  try {
    fs.accessSync(p);
    return true;
  } catch {
    return false;
  }
}

function chromeCandidates() {
  const c = [];
  if (process.env.CHROME_PATH) c.push(process.env.CHROME_PATH);
  if (process.platform === 'win32') {
    c.push(
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
    );
  } else if (process.platform === 'darwin') {
    c.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
    );
  } else {
    c.push('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser');
  }
  return c.filter(exists);
}

function run(bin, a, opts = {}) {
  log(`run: ${bin} ${a.join(' ')}`);
  const r = spawnSync(bin, a, { stdio: 'inherit', ...opts });
  if (r.error) fail(r.error.message);
  if (r.status !== 0) process.exit(r.status || 1);
}

function npmCmd() {
  return process.platform === 'win32' ? 'npm.cmd' : 'npm';
}

function remotionCli(projectDir) {
  const req = createRequire(path.join(projectDir, 'package.json'));
  const pkg = req.resolve('@remotion/cli/package.json');
  return path.join(path.dirname(pkg), 'remotion-cli.js');
}

function ensureProjectDir(dir) {
  const abs = path.resolve(dir || '.');
  if (!exists(path.join(abs, 'package.json'))) fail(`not a video project: ${abs}`);
  return abs;
}

function init() {
  const target = path.resolve(positional()[0] || 'my-video');
  const force = args.includes('--force');
  if (exists(target) && fs.readdirSync(target).length > 0 && !force) {
    fail(`target not empty: ${target} (use --force)`);
  }
  fs.mkdirSync(target, { recursive: true });
  fs.cpSync(TEMPLATE, target, {
    recursive: true,
    filter: (src) => !src.includes('node_modules') && !src.includes(`${path.sep}out`),
  });
  log(`created ${target}`);
  log('next: edit template/src/Video.tsx (or video.json, phase 2), then:');
  log(`  node ${path.relative(process.cwd(), path.join(PKG_ROOT, 'bin', 'video-forge.mjs'))} render ${path.relative(process.cwd(), target)}`);
}

function installDeps(dir) {
  if (exists(path.join(dir, 'node_modules', '@remotion', 'cli'))) return;
  log('installing dependencies (first run, may take a few minutes)...');
  const hasLock = exists(path.join(dir, 'package-lock.json'));
  run(npmCmd(), hasLock ? ['ci', '--no-audit', '--no-fund'] : ['install', '--no-audit', '--no-fund'], {
    cwd: dir,
    shell: process.platform === 'win32',
  });
}

function render() {
  const dir = ensureProjectDir(positional()[0] || '.');
  installDeps(dir);

  const tmp = path.join(dir, '.tmp');
  fs.mkdirSync(tmp, { recursive: true });
  const env = { ...process.env, TEMP: tmp, TMP: tmp };
  const chrome = chromeCandidates()[0];
  if (!chrome) log('Chrome not found; Remotion will try to download Headless Shell.');

  const out = flag('out', 'out/video.mp4');
  const comp = flag('composition', 'AIFrontier01');
  const cli = remotionCli(dir);
  const a = ['render', 'src/index.ts', comp, out, '--codec=h264', '--crf=18', '--concurrency=4'];
  if (chrome) a.push(`--browser-executable=${chrome}`);
  run(process.execPath, [cli, ...a], { cwd: dir, env });
  log(`done: ${path.join(dir, out)}`);
}

function ffprobe(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file], {
    encoding: 'utf8',
  });
  if (r.error) fail('ffprobe not found. Install ffmpeg and retry.');
  if (r.status !== 0) fail(r.stderr || 'ffprobe failed');
  return JSON.parse(r.stdout);
}

function verify() {
  const file = path.resolve(positional()[0] || 'out/video.mp4');
  if (!exists(file)) fail(`missing file: ${file}`);
  const info = ffprobe(file);
  const v = info.streams.find((s) => s.codec_type === 'video');
  const a = info.streams.find((s) => s.codec_type === 'audio');
  const dur = Number(info.format.duration || 0);
  log(`duration: ${dur.toFixed(3)}s`);
  log(`video: ${v ? `${v.codec_name} ${v.width}x${v.height} ${v.r_frame_rate}` : 'none'}`);
  log(`audio: ${a ? a.codec_name : 'none'}`);
  log(`size: ${(Number(info.format.size) / 1024 / 1024).toFixed(2)} MB`);

  const outDir = path.dirname(file);
  const points = [1, Math.max(1, dur / 2), Math.max(1, dur - 1)];
  points.forEach((t, i) => {
    const out = path.join(outDir, `verify-${i + 1}.png`);
    const r = spawnSync('ffmpeg', ['-y', '-ss', String(t), '-i', file, '-frames:v', '1', out, '-loglevel', 'error'], {
      encoding: 'utf8',
    });
    if (r.status === 0) log(`frame ${i + 1}: ${out}`);
  });
}

function still() {
  const dir = ensureProjectDir(positional()[0] || '.');
  installDeps(dir);
  const tmp = path.join(dir, '.tmp');
  fs.mkdirSync(tmp, { recursive: true });
  const env = { ...process.env, TEMP: tmp, TMP: tmp };
  const chrome = chromeCandidates()[0];
  const frame = flag('frame', '120');
  const comp = flag('composition', 'AIFrontier01');
  const cli = remotionCli(dir);
  const a = ['still', 'src/index.ts', comp, 'out/still.png', `--frame=${frame}`];
  if (chrome) a.push(`--browser-executable=${chrome}`);
  run(process.execPath, [cli, ...a], { cwd: dir, env });
  log(`done: ${path.join(dir, 'out/still.png')}`);
}

function preview() {
  const dir = ensureProjectDir(positional()[0] || '.');
  installDeps(dir);
  run(process.execPath, [remotionCli(dir), 'studio', 'src/index.ts'], { cwd: dir });
}

function installTargets() {
  const home = os.homedir();
  return [
    ['Agent Skills', path.join(home, '.agents', 'skills')],
    ['DSH', path.join(home, '.dsh', 'skills')],
    ['Claude Code', path.join(home, '.claude', 'skills')],
    ['Codex', path.join(home, '.codex', 'skills')],
    ['WorkBuddy', path.join(home, '.workbuddy-ai', 'skills')],
    ['WorkBuddy legacy', path.join(home, '.workbuddy', 'skills')],
  ].filter(([, dir]) => exists(path.dirname(dir)));
}

function copySkill(dst) {
  const skip = new Set(['.git', 'node_modules', 'out', '.tmp', '.private']);
  fs.cpSync(PKG_ROOT, dst, {
    recursive: true,
    filter: (src) => {
      const base = path.basename(src);
      if (skip.has(base)) return false;
      if (base.startsWith('verify-') && base.endsWith('.png')) return false;
      return true;
    },
  });
}

function install() {
  const dry = args.includes('--dry-run');
  const force = args.includes('--force');
  const custom = flag('target');
  const targets = custom
    ? [['custom', path.join(path.resolve(custom), 'video-forge')]]
    : installTargets().map(([name, dir]) => [name, path.join(dir, 'video-forge')]);

  if (targets.length === 0) {
    fail('no supported agent skill directory found; use --target <dir> or copy this repo manually');
  }

  log(`package: ${PKG_ROOT}`);
  for (const [name, target] of targets) {
    const existsAlready = exists(target);
    if (existsAlready && !force) {
      log(`${name}: exists, skip (use --force to replace)`);
      continue;
    }
    if (dry) {
      log(`${name}: would install -> ${target}`);
      continue;
    }
    if (existsAlready) {
      const backup = `${target}.bak-${Date.now()}`;
      fs.renameSync(target, backup);
      log(`${name}: old copy moved to ${backup}`);
    }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    copySkill(target);
    log(`${name}: installed -> ${target}`);
  }
  log('done. Restart the agent app/session so it rescans skills.');
  log('then ask: "use the video-forge skill to make a 60s vertical data video"');
}

function help() {
  console.log(`
video-forge — portable editorial video template (Remotion)

  init <dir> [--force]        copy the template into <dir>
  render <dir> [--out=...]    install deps + render MP4
  still <dir> [--frame=120]   render one PNG for quick layout checks
  verify <file>               ffprobe checks + 3 still frames
  preview <dir>               open Remotion Studio
  install [--dry-run] [--force] [--target=dir]
                              install this skill into detected agent skill dirs
  help

Env:
  CHROME_PATH                 Chrome/Edge executable (auto-detected if omitted)

Notes:
  - Template is ~2 MB; node_modules installs on first render (~450 MB).
  - TEMP/TMP are redirected to <dir>/.tmp, never the system drive.
  - The template currently hardcodes the AI Frontier episode; edit
    template/src/Video.tsx (phase 2: video.json).
`);
}

switch (cmd) {
  case 'init': init(); break;
  case 'render': render(); break;
  case 'still': still(); break;
  case 'verify': verify(); break;
  case 'preview': preview(); break;
  case 'install': install(); break;
  default: help();
}
