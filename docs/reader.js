'use strict';
const $ = s => document.querySelector(s);
const { sha, pages } = window.OCTO_CATALOG;
const raw = 'https://raw.githubusercontent.com/JeffSteinbok/octo-docs/' + sha + '/docs/';
const origin = 'https://octo.steinbok.net';
const opts = {sourceLanguage:'en', targetLanguage:'zh'};
const md = window.markdownit({ html:true });
const body = $('#body'), start = $('#translate'), status = $('#status');
const rows = new Map();
let current, section, run = 0, pairs = [], translator, availability, translated = false, busy = false;
function live(id) { return origin + (id === 'index' ? '/' : '/' + id + '.html'); }
function ref(id, section='') {
  const q = new URLSearchParams({doc:id});
  if (section) q.set('section', section);
  if (body.dataset.mode !== 'both') q.set('view', body.dataset.mode);
  return '?' + q;
}
function notice(s) { status.textContent = s; }
function updateButton() {
  start.disabled = busy || !pairs.length || !availability || availability === 'unavailable' || translated;
  start.textContent = translated ? '已生成本机译文' : '开始本机翻译';
}
function fallback() {
  notice('此浏览器没有可用的本机英译中。可以使用桌面 Chrome（138+），或打开原站使用浏览器的网页翻译。英文版仍可读。');
}
async function detect() {
  if (!globalThis.Translator?.availability) {availability = 'unavailable'; return;}
  try {availability = await Translator.availability(opts);} catch {availability = 'unavailable';}
  updateButton();
  if (pairs.length && !translated && !busy) {
    if (availability === 'unavailable') fallback();
    else notice('已读取英文。点「开始本机翻译」生成中文，首次可能需要下载语言包。');
  }
}
function setMode(mode) {
  if (!['both','zh','en'].includes(mode)) mode = 'both';
  body.dataset.mode = mode;
  for (const b of document.querySelectorAll('[data-mode][aria-pressed]')) b.setAttribute('aria-pressed', b.dataset.mode === mode);
  for (const [id,a] of rows) a.href = ref(id);
}
function buildNav() {
  const nav = $('#chapters'), groups = new Map();
  const names = {harness:'工程工作流',hooks:'钩子',plugins:'插件',services:'服务',skills:'技能',releases:'历史版本'};
  for (const page of pages) {
    const group = page.id.includes('/') ? page.id.split('/')[0] : '';
    if (!groups.has(group)) {
      const box = document.createElement('div');
      if (group) { const h = document.createElement('h2'); h.textContent = names[group] || group; box.append(h); }
      nav.append(box); groups.set(group,box);
    }
    const a = document.createElement('a'); a.textContent = page.title; a.href = ref(page.id);
    a.addEventListener('click', ev => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault(); navigate(page.id);
      if (matchMedia('(max-width:810px)').matches) $('#toc').open = false;
    });
    groups.get(group).append(a); rows.set(page.id,a);
  }
  $('#filter').addEventListener('input', e => {
    const q = e.target.value.toLowerCase().trim();
    for (const [id,a] of rows) a.hidden = !(id + ' ' + a.textContent).toLowerCase().includes(q);
    for (const group of groups.values()) group.hidden = !group.querySelector('a:not([hidden])');
  });
}
function clean(html, page) {
  const dom = DOMPurify.sanitize(html,{RETURN_DOM_FRAGMENT:true,
    FORBID_TAGS:['style','script','iframe','form','input','button','video','audio','source','svg','math','template'],
    FORBID_ATTR:['style','srcset','id','name','class']});
  for (const a of dom.querySelectorAll('a[href]')) {
    try {
      const u = new URL(a.getAttribute('href'),live(page));
      if (!['http:','https:','mailto:'].includes(u.protocol)) { a.removeAttribute('href'); continue; }
      const id = u.pathname === '/' ? 'index' : u.pathname.slice(1).replace(/\.html?$/,'').replace(/\.md$/,'').replace(/\/$/,'');
      if (u.origin === origin && rows.has(id)) {
        a.href = ref(id,u.hash.slice(1)); a.dataset.doc = id; a.dataset.section = u.hash.slice(1);
      } else {a.href = u.href; a.target='_blank'; a.rel='noopener noreferrer';}
    } catch { a.removeAttribute('href'); }
  }
  for (const img of dom.querySelectorAll('img')) {
    const alt = img.getAttribute('alt');
    const label = document.createElement('span'); label.textContent = alt ? '[' + alt + ' · 原站插图]' : '[插图见原站]';
    img.replaceWith(label);
  }
  return dom;
}
function addPair(node) {
  const row = document.createElement('section'); row.className = 'pair';
  const cn = document.createElement('div'), en = document.createElement('div');
  cn.className = 'pane target'; cn.lang = 'zh-CN';
  en.className = 'pane source'; en.lang = 'en';
  const cnLabel = document.createElement('span'), enLabel = document.createElement('span');
  cnLabel.className = enLabel.className = 'label'; cnLabel.textContent = '中文 · 机器译文'; enLabel.textContent = 'English · 原文';
  const inner = document.createElement('div'), pending = document.createElement('p');
  pending.className='placeholder'; pending.textContent='等待本机翻译';
  cn.append(cnLabel,inner); inner.append(pending); en.append(enLabel,node); row.append(cn,en); body.append(row);
  if (/^H[1-6]$/.test(node.tagName)) {
    const slug = node.textContent.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu,'').replace(/\s+/g,'-');
    const base = 'sec-' + slug; let id = base, n = 1;
    while (document.getElementById(id)) id = base + '-' + n++;
    row.id = id;
  }
  pairs.push({node,inner});
}
function render(markdown,page) {
  const plain = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,'');
  const dom = clean(md.render(plain),page);
  for (const n of [...dom.childNodes]) {
    if (n.nodeType===1) addPair(n);
    else if (n.nodeType===3 && n.textContent.trim()) {
      const p=document.createElement('p'); p.textContent=n.textContent; addPair(p);
    }
  }
}
function scrollToSection(which) {
  let decoded=which;
  try { decoded=decodeURIComponent(which); } catch {}
  const el=decoded && document.getElementById('sec-'+decoded);
  if (el) el.scrollIntoView(); else window.scrollTo(0,0);
}
async function load(id, jump='') {
  const ticket = ++run;
  current=id; section=jump; pairs=[]; translated=false; busy=false;
  const page=pages.find(x=>x.id===id);
  $('#title').textContent=page.title;
  $('#upstream').href=live(id)+(jump?'#'+jump:'');
  for (const [key,a] of rows) {
    if (key===id) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  }
  body.replaceChildren(); updateButton(); notice('正在读取上游英文…');
  try {
    const response=await fetch(raw+id+'.md',{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok) throw Error('upstream unavailable');
    const markdown=await response.text(); if(ticket!==run)return;
    render(markdown,id); updateButton(); scrollToSection(jump);
    if (!pairs.length) {notice('没有可显示的正文，请打开原站。'); return;}
    if (availability === 'unavailable') fallback();
    else if (translator && body.dataset.mode !== 'en') await translatePage(ticket);
    else notice('已读取英文。点「开始本机翻译」生成中文，首次可能需要下载语言包。');
  } catch {if(ticket===run)notice('这页暂时未能从 GitHub 读取。请点「打开原站」，或刷新后重试。');}
}
function navigate(id,jump='') {
  history.pushState({},'',ref(id,jump));
  if (id===current && pairs.length) {section=jump; $('#upstream').href=live(id)+(jump?'#'+jump:'');scrollToSection(jump);}
  else load(id,jump);
}
function fromURL() {
  const q=new URLSearchParams(location.search); const id=q.get('doc');
  setMode(q.get('view') || 'both'); load(rows.has(id)?id:'harness',q.get('section') || '');
}
const skip = 'pre,code,kbd,samp,svg,[translate="no"],.placeholder';
async function translatePage(ticket) {
  busy=true; updateButton(); let done=0, failures=0;
  const localPairs=pairs;
  for (const {node,inner} of localPairs) {
    if (ticket!==run) return;
    const clone=node.cloneNode(true);
    const walker=document.createTreeWalker(clone,NodeFilter.SHOW_TEXT);
    const texts=[];
    while(walker.nextNode()) {
      const n=walker.currentNode;
      if (/[A-Za-z]/.test(n.data) && !n.parentElement.closest(skip)) texts.push(n);
    }
    for(const n of texts) {
      if (ticket!==run) return;
      const s=n.data.trim();
      if (/^(https?:\/\/|www\.)\S+$/.test(s)) continue;
      try {
        const t=await translator.translate(s);
        if (ticket!==run)return;
        n.data=n.data.replace(s,()=>t);
      } catch { failures++; }
    }
    if (ticket!==run)return;
    inner.replaceChildren(clone);
    done++;
    if (done===1 || done%4===0)notice('正在翻译：'+done+' / '+localPairs.length+' 段');
  }
  if (ticket!==run)return;
  busy=false; translated=failures===0; updateButton();
  notice(failures?'部分文字翻译失败，已保留英文。可以重试。':'中文已生成。命令、代码块不翻译；机器译文请与英文对照。');
}
start.addEventListener('click',async()=>{
  const ticket=run;
  if (!translator) {
    busy=true; updateButton(); notice('正在启动本机翻译，首次可能需要下载语言包…');
    try {
      translator=await Translator.create({...opts,monitor(m){m.addEventListener('downloadprogress',e=>{if(ticket===run)notice('正在下载语言包：'+Math.round(e.loaded*100)+'%');});}});
    } catch { if(ticket===run){busy=false; updateButton(); notice('未能启动翻译。请检查桌面浏览器是否允许下载语言包，然后重试。');} return; }
  }
  if (ticket!==run) {if(!busy && body.dataset.mode!=='en' && pairs.length) translatePage(run);return;}
  if (body.dataset.mode === 'en') { setMode('both'); history.replaceState({},'',ref(current,section)); }
  await translatePage(ticket);
});
for (const b of document.querySelectorAll('[data-mode][aria-pressed]')) b.addEventListener('click',()=>{
  setMode(b.dataset.mode); history.replaceState({},'',ref(current,section));
  if (translator && !busy && !translated && b.dataset.mode!=='en' && pairs.length) translatePage(run);
});
body.addEventListener('click',ev=>{
  const a=ev.target.closest('a[data-doc]'); if (!a||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey) return;
  ev.preventDefault(); navigate(a.dataset.doc,a.dataset.section);
});
window.addEventListener('popstate',fromURL);
const v=document.createElement('a'); v.href='https://github.com/JeffSteinbok/octo-docs/commit/'+sha; v.textContent=sha.slice(0,8);
$('#version').append('上游快照 ',v,' · 同一版本对照');
buildNav(); if(matchMedia('(max-width:810px)').matches)$('#toc').open=false; fromURL(); detect();
