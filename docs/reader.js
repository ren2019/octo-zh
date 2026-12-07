'use strict';
const $ = s => document.querySelector(s);
const { sha, pages } = window.OCTO_CATALOG;
const raw = 'https://raw.githubusercontent.com/JeffSteinbok/octo-docs/' + sha + '/docs/';
const origin = 'https://octo.steinbok.net';
const md = window.markdownit({ html: true });
const body = $('#body'), status = $('#status');
const rows = new Map();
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
  const nav = $('#chapters'), groups = new Map();
  const names = { harness: '工程工作流', hooks: '钩子', plugins: '插件', services: '服务', skills: '技能', releases: '历史版本' };
  for (const page of pages) {
    const group = page.id.includes('/') ? page.id.split('/')[0] : '';
    if (!groups.has(group)) {
      const box = document.createElement('div');
      if (group) { const h = document.createElement('h2'); h.textContent = names[group] || group; box.append(h); }
      nav.append(box); groups.set(group, box);
    }
    const a = document.createElement('a'); a.textContent = page.title; a.href = ref(page.id);
    a.addEventListener('click', ev => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault(); navigate(page.id);
      if (matchMedia('(max-width:810px)').matches) $('#toc').open = false;
    });
    groups.get(group).append(a); rows.set(page.id, a);
  }
  $('#filter').addEventListener('input', e => {
    const q = e.target.value.toLowerCase().trim();
    for (const [id, a] of rows) a.hidden = !(id + ' ' + a.textContent).toLowerCase().includes(q);
    for (const group of groups.values()) group.hidden = !group.querySelector('a:not([hidden])');
  });
}
function clean(html, page) {
  const dom = DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true,
    FORBID_TAGS: ['style', 'script', 'iframe', 'form', 'input', 'button', 'video', 'audio', 'source', 'svg', 'math', 'template'],
    FORBID_ATTR: ['style', 'srcset', 'id', 'name', 'class'] });
  for (const a of dom.querySelectorAll('a[href]')) {
    try {
      const u = new URL(a.getAttribute('href'), live(page));
      if (!['http:', 'https:', 'mailto:'].includes(u.protocol)) { a.removeAttribute('href'); continue; }
      const id = u.pathname === '/' ? 'index' : u.pathname.slice(1).replace(/\.html?$/, '').replace(/\.md$/, '').replace(/\/$/, '');
      if (u.origin === origin && rows.has(id)) {
        a.href = ref(id, u.hash.slice(1)); a.dataset.doc = id; a.dataset.section = u.hash.slice(1);
      } else { a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    } catch { a.removeAttribute('href'); }
  }
  for (const img of dom.querySelectorAll('img')) {
    const alt = img.getAttribute('alt');
    const label = document.createElement('span'); label.textContent = alt ? '[' + alt + ' · 原站插图]' : '[插图见原站]';
    img.replaceWith(label);
  }
  return dom;
}
function renderNodes(markdown, page) {
  const plain = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  const dom = clean(md.render(plain), page);
  const nodes = [];
  for (const n of [...dom.childNodes]) {
    if (n.nodeType === 1) nodes.push(n);
    else if (n.nodeType === 3 && n.textContent.trim()) {
      const p = document.createElement('p'); p.textContent = n.textContent; nodes.push(p);
    }
  }
  return nodes;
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
  en.append(enLabel); en.appendChild(enNode ? enNode.cloneNode(true) : document.createTextNode('（无英文段落）'));
  row.append(cn, en); body.append(row);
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
async function loadEN(id) {
  if (enCache.has(id)) return enCache.get(id);
  const file = id === 'index' ? 'README.md' : id + '.md';
  const response = await fetch(raw + file, { credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok) throw Error('upstream unavailable');
  const markdown = await response.text();
  const nodes = renderNodes(markdown, id);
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
  body.replaceChildren();
  setMode(body.dataset.mode || 'zh');
  notice('正在读取…');
  let zhSections = [{ zh: '<p>本页暂无中文译文，可点击段落查看英文原文。</p>' }];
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
}
function navigate(id, jump = '') {
  history.pushState({}, '', ref(id, jump));
  if (id === current && pairs.length) { section = jump; $('#upstream').href = live(id) + (jump ? '#' + jump : ''); scrollToSection(jump); }
  else load(id, jump);
}
function fromURL() {
  const q = new URLSearchParams(location.search); const id = q.get('doc');
  setMode(q.get('view') || 'zh'); load(rows.has(id) ? id : 'index', q.get('section') || '');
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
buildNav(); if (matchMedia('(max-width:810px)').matches) $('#toc').open = false; fromURL();
