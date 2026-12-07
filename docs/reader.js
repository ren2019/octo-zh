'use strict';
const $ = s => document.querySelector(s);
const { sha, pages } = window.OCTO_CATALOG;
const raw = 'https://raw.githubusercontent.com/JeffSteinbok/octo-docs/' + sha + '/docs/';
const origin = 'https://octo.steinbok.net';
const md = window.markdownit({ html: true });
const body = $('#body'), status = $('#status');
const rows = new Map();                 // 导航中的链接：id -> <a>
const pageIds = new Set(pages.map(p => p.id)); // 全部页面（含 exclude），用于路由识别
let current, section, run = 0, pairs = [], enCache = new Map();

function live(id) { return origin + (id === 'index' ? '/' : '/' + id + '.html'); }
function ref(id, section = '') {
  const q = new URLSearchParams({ doc: id });
  if (section) q.set('section', section);
  if (body.dataset.mode !== 'zh') q.set('view', body.dataset.mode);
  return '?' + q;
}
function notice(s) { status.textContent = s; }
function setMode(mode) {
  if (!['zh', 'both', 'en'].includes(mode)) mode = 'zh';
  body.dataset.mode = mode;
  for (const b of document.querySelectorAll('[data-mode][aria-pressed]'))
    b.setAttribute('aria-pressed', b.dataset.mode === mode);
  for (const [id, a] of rows) a.href = ref(id);
}
function buildNav() {
  const nav = $('#chapters');
  const byParent = new Map();
  for (const p of pages) {
    if (p.exclude) continue;
    const key = p.parent || '';
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(p);
  }
  for (const arr of byParent.values()) arr.sort((a, b) => a.nav - b.nav);

  function makeLink(p) {
    const a = document.createElement('a');
    a.textContent = p.title; a.href = ref(p.id); a.dataset.doc = p.id;
    a.addEventListener('click', ev => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault(); navigate(p.id);
      if (matchMedia('(max-width:810px)').matches) $('#toc').open = false;
    });
    rows.set(p.id, a);
    return a;
  }
  function renderGroup(parentId, container) {
    for (const p of (byParent.get(parentId) || [])) {
      const kids = byParent.get(p.id) || [];
      const a = makeLink(p);
      if (kids.length) {
        const det = document.createElement('details');
        det.className = 'nav-group';
        const sum = document.createElement('summary');
        sum.append(a);
        det.append(sum);
        const box = document.createElement('div');
        box.className = 'nav-children';
        renderGroup(p.id, box);
        det.append(box);
        container.append(det);
      } else {
        container.append(a);
      }
    }
  }
  renderGroup('', nav);

  $('#filter').addEventListener('input', e => {
    const q = e.target.value.toLowerCase().trim();
    for (const [id, a] of rows) {
      const p = pages.find(x => x.id === id);
      const hay = (id + ' ' + p.title + ' ' + p.en).toLowerCase();
      a.hidden = !!(q && !hay.includes(q));
    }
    if (q) for (const d of nav.querySelectorAll('details.nav-group')) d.open = true;
  });
}
function expandTo(id) {
  const a = rows.get(id);
  if (!a) return;
  let el = a.closest('details');
  while (el) { el.open = true; el = el.parentElement.closest('details'); }
}
function clean(html, page) {
  // 将 markdown 的 mermaid 代码块转为可渲染容器（data-mermaid 在 sanitize 中保留）
  html = html.replace(/<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g, (m, code) => '<div data-mermaid>' + code + '</div>');
  const dom = DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true,
    FORBID_TAGS: ['style', 'script', 'iframe', 'form', 'input', 'button', 'video', 'audio', 'source', 'svg', 'math', 'template'],
    FORBID_ATTR: ['style', 'srcset', 'id', 'name', 'class'] });
  for (const a of dom.querySelectorAll('a[href]')) {
    try {
      const u = new URL(a.getAttribute('href'), live(page));
      if (!['http:', 'https:', 'mailto:'].includes(u.protocol)) { a.removeAttribute('href'); continue; }
      const id = u.pathname === '/' ? 'index' : u.pathname.slice(1).replace(/\.html?$/, '').replace(/\.md$/, '').replace(/\/$/, '');
      if (u.origin === origin && pageIds.has(id)) {
        a.href = ref(id, u.hash.slice(1)); a.dataset.doc = id; a.dataset.section = u.hash.slice(1);
      } else { a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    } catch { a.removeAttribute('href'); }
  }
  for (const img of dom.querySelectorAll('img')) {
    const src = img.getAttribute('src');
    if (src) { try { img.src = new URL(src, live(page)).href; } catch { } }
    img.setAttribute('loading', 'lazy');
    img.setAttribute('referrerpolicy', 'no-referrer');
  }
  return dom;
}
function renderSections(markdown, page) {
  const plain = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  const dom = clean(md.render(plain), page);
  // 按“节”分组：每个标题（h1-h6）开始新节，节内包含其后的内容节点。
  const sections = [];
  let cur = null;
  const push = node => {
    if (!cur) { cur = document.createElement('div'); cur.className = 'en-section'; sections.push(cur); }
    cur.appendChild(node);
  };
  for (const n of [...dom.childNodes]) {
    if (n.nodeType === 1) {
      if (/^H[1-6]$/.test(n.tagName)) cur = null;
      push(n);
    } else if (n.nodeType === 3 && n.textContent.trim()) {
      const p = document.createElement('p'); p.textContent = n.textContent; push(p);
    }
  }
  return sections;
}
function addPair(zhHTML, enNode) {
  const row = document.createElement('section'); row.className = 'pair';
  const cn = document.createElement('div'), en = document.createElement('div');
  cn.className = 'pane target'; cn.lang = 'zh-CN';
  en.className = 'pane source'; en.lang = 'en';
  const cnLabel = document.createElement('span'), enLabel = document.createElement('span');
  cnLabel.className = enLabel.className = 'label';
  cnLabel.textContent = '中文 · 译文'; enLabel.textContent = 'English · 原文';
  cn.append(cnLabel); cn.insertAdjacentHTML('beforeend', zhHTML);
  en.append(enLabel); en.appendChild(enNode ? enNode.cloneNode(true) : document.createTextNode('（本节无对应英文原文）'));
  row.append(cn, en); body.append(row);
  const heading = enNode && enNode.querySelector ? enNode.querySelector('h1,h2,h3,h4,h5,h6') : null;
  if (heading) {
    const slug = heading.textContent.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s+/g, '-');
    const base = 'sec-' + slug; let id = base, n = 1;
    while (document.getElementById(id)) id = base + '-' + n++;
    row.id = id;
  }
  row.addEventListener('click', ev => {
    if (ev.target.closest('a, button')) return;
    row.classList.toggle('expanded');
  });
  pairs.push(row);
}
function scrollToSection(which) {
  let decoded = which;
  try { decoded = decodeURIComponent(which); } catch { }
  const el = decoded && document.getElementById('sec-' + decoded);
  if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
}
async function renderMermaid() {
  if (!window.mermaid) return;
  for (const el of body.querySelectorAll('[data-mermaid]')) {
    if (el.dataset.rendered) continue;
    const code = el.textContent;
    if (!code.trim()) continue;
    try {
      const id = 'mmd-' + Math.random().toString(36).slice(2);
      const { svg } = await window.mermaid.render(id, code);
      el.innerHTML = svg;
      el.dataset.rendered = '1';
      el.classList.add('mermaid-rendered');
    } catch { /* 渲染失败则保留源码文本 */ }
  }
}
async function loadEN(id) {
  if (enCache.has(id)) return enCache.get(id);
  const url = id === 'index'
    ? 'https://raw.githubusercontent.com/JeffSteinbok/octo-docs/' + sha + '/README.md'
    : raw + id + '.md';
  const response = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok) throw Error('upstream unavailable');
  const markdown = await response.text();
  const nodes = renderSections(markdown, id);
  enCache.set(id, nodes);
  return nodes;
}
async function load(id, jump = '') {
  current = id; section = jump; pairs = [];
  const page = pages.find(x => x.id === id);
  $('#title').textContent = page.title;
  $('#upstream').href = live(id) + (jump ? '#' + jump : '');
  for (const [key, a] of rows) {
    if (key === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }
  expandTo(id);
  body.replaceChildren();
  setMode(body.dataset.mode || 'zh');
  notice('正在读取…');
  let zhSections = [{ zh: '<p>本页中文译文未能加载，可点击段落查看英文原文。</p>' }];
  let zhTitle = page.title;
  try {
    const res = await fetch('./zh/' + id + '.json');
    if (res.ok) {
      const data = await res.json();
      if (data.title) zhTitle = data.title;
      if (data.sections && data.sections.length) zhSections = data.sections;
    }
  } catch { }
  $('#title').textContent = zhTitle;
  let enNodes = [];
  try { enNodes = await loadEN(id); } catch { notice('英文原文暂时不可用。'); }
  const n = Math.max(zhSections.length, enNodes.length);
  for (let i = 0; i < n; i++) {
    addPair((zhSections[i] && zhSections[i].zh) || '<p></p>', enNodes[i] || null);
  }
  if (!pairs.length) { notice('没有可显示的正文，请打开原站。'); return; }
  scrollToSection(jump);
  notice('');
  renderMermaid();
}
function navigate(id, jump = '') {
  history.pushState({}, '', ref(id, jump));
  if (id === current && pairs.length) { section = jump; $('#upstream').href = live(id) + (jump ? '#' + jump : ''); scrollToSection(jump); }
  else load(id, jump);
}
function fromURL() {
  const q = new URLSearchParams(location.search); const id = q.get('doc');
  setMode(q.get('view') || 'zh'); load(pageIds.has(id) ? id : 'index', q.get('section') || '');
}
for (const b of document.querySelectorAll('[data-mode][aria-pressed]'))
  b.addEventListener('click', () => { setMode(b.dataset.mode); history.replaceState({}, '', ref(current, section)); });
body.addEventListener('click', ev => {
  const a = ev.target.closest('a[data-doc]'); if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
  ev.preventDefault(); navigate(a.dataset.doc, a.dataset.section);
});
window.addEventListener('popstate', fromURL);
const v = document.createElement('a'); v.href = 'https://github.com/JeffSteinbok/octo-docs/commit/' + sha; v.textContent = sha.slice(0, 8);
$('#version').append('上游快照 ', v, ' · 同一版本对照');
if (window.mermaid) window.mermaid.initialize({ startOnLoad: false, theme: 'default' });
buildNav(); if (matchMedia('(max-width:810px)').matches) $('#toc').open = false; fromURL();
