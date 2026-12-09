// howieip-studio 发布助手（各平台填写引擎）在哪：
//   默认用本地仓库（config.plugin = 'local' + config.pluginDir），来自 HowieZhao95/howieip-studio-publisher。
//   旧配置 plugin = 'store' 仍可读 egolite 里已装的扩展目录，但安装向导不再引导去 Chrome 应用商店。
import fs from 'node:fs'; import path from 'node:path';
import { config } from './feishu.mjs';
import { PROFILE } from './chrome-shim.mjs';

export const PUBLISHER_REPO = 'https://github.com/HowieZhao95/howieip-studio-publisher';
// 旧版商店扩展 ID（仅兼容已装过的资料目录，不再对外链接）
const LEGACY_STORE_ID = 'eaaipbilkhibicihiollecmbpneikpnj';

const ver = (s) => s.split(/[._]/).map(Number);
const newer = (a, b) => { const x = ver(a), y = ver(b); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
const usable = (d) => d && fs.existsSync(path.join(d, 'lib', 'publish.js'));

// egolite 资料目录里旧商店版的最新版本目录（形如 Extensions/<id>/0.4.0_0）
export function storeDir() {
  const base = path.join(PROFILE, 'Default', 'Extensions', LEGACY_STORE_ID);
  let dirs = []; try { dirs = fs.readdirSync(base).filter(n => /^\d+(\.\d+)*_\d+$/.test(n)); } catch { return null; }
  const best = dirs.sort(newer).reverse().map(n => path.join(base, n)).find(usable);
  return best || null;
}

function versionOf(dir) { try { return JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')).version; } catch { return null; } }

export function installHint() {
  return `还没装 howieip-studio 发布助手：git clone ${PUBLISHER_REPO}，在 config.json 设 "plugin":"local" 和 "pluginDir":"<仓库路径>"；需要面板时在 egolite 的 chrome://extensions 打开开发者模式 → 加载已解压的扩展程序`;
}

// 返回 { source: 'store' | 'local' | null, dir, version }
export function pluginInfo() {
  const local = config.pluginDir && usable(config.pluginDir) ? config.pluginDir : null;
  if (config.plugin === 'local') return local ? { source: 'local', dir: local, version: versionOf(local) } : { source: null };
  if (config.plugin === 'store') {
    const store = storeDir();
    if (store) return { source: 'store', dir: store, version: versionOf(store) };
    return local ? { source: 'local', dir: local, version: versionOf(local) } : { source: null };
  }
  // 未写 plugin：优先本地，再退回旧商店目录
  if (local) return { source: 'local', dir: local, version: versionOf(local) };
  const store = storeDir();
  return store ? { source: 'store', dir: store, version: versionOf(store) } : { source: null };
}

export function pluginDir() {
  const p = pluginInfo();
  if (!p.dir) throw new Error(installHint());
  return p.dir;
}
