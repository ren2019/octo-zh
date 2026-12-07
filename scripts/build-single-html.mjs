// 把 docs/ 多文件静态站打包为单个自包含 HTML（供 Home Lab static publish 的 self-contained HTML 要求）。
// 用法：node scripts/build-single-html.mjs  →  dist/octo-docs.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docs = path.join(root, 'docs');
const read = p => fs.readFileSync(path.join(docs, p), 'utf8');

// 内联 script 时防止数据/代码中的 </script> 提前闭合标签，以及 <!-- 触发 script-data-escaped 解析
const safe = s => s.replace(/<\/script>/gi, '<\\/script>').replace(/<!--/g, '<\\!--');

function collect(dir, ext) {
  const out = {};
  (function walk(d) {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) walk(p);
      else if (p.endsWith(ext)) {
        const id = path.relative(dir, p).replace(/\\/g, '/').slice(0, -ext.length);
        out[id] = fs.readFileSync(p, 'utf8');
      }
    }
  })(dir);
  return out;
}

// 中文译文（对象）与英文原文（markdown 字符串）
const zhRaw = collect(path.join(docs, 'zh'), '.json');
const zhData = {};
for (const [id, s] of Object.entries(zhRaw)) zhData[id] = JSON.parse(s);
const enData = collect(path.join(docs, 'en'), '.md');

// 图片内联为 data URI（目前唯一图片：GitHub Actions 徽章）
const badge = fs.readFileSync(path.join(docs, 'assets/docs-main-pipeline-badge.svg'));
const badgeUri = 'data:image/svg+xml;base64,' + badge.toString('base64');
if (enData.index) enData.index = enData.index.replaceAll('assets/docs-main-pipeline-badge.svg', badgeUri);

const css = read('reader.css');
const vendor = name => read('vendor/' + name);
const dataJs = 'window.OCTO_ZH_DATA=' + JSON.stringify(zhData) + ';window.OCTO_EN_DATA=' + JSON.stringify(enData) + ';';

const scripts = [
  vendor('markdown-it.min.js'),
  vendor('purify.min.js'),
  read('catalog.js'),
  vendor('mermaid.min.js'),
  dataJs,
  read('reader.js'),
].map(s => '<script>' + safe(s) + '</script>').join('\n');

let html = read('index.html');
html = html.replace(/<link rel="stylesheet" href="\.\/reader\.css">/, '');
html = html.replace(/<script defer src="[^"]+"><\/script>/g, '');
// 注意：replacement 用函数形式，避免库代码中的 $& 等被 String.replace 当作特殊替换模式
html = html.replace('</head>', () => '<style>' + css + '</style></head>');
html = html.replace('</body>', () => scripts + '\n</body>');

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist/octo-docs.html');
fs.writeFileSync(out, html);
console.log('生成', path.relative(root, out), (html.length / 1024 / 1024).toFixed(2), 'MB');
console.log('内联：中文页', Object.keys(zhData).length, '| 英文页', Object.keys(enData).length);
