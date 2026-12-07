const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
(async()=>{
  const base = process.argv[2] || 'http://localhost:48756/';
  const browser = await chromium.launch({executablePath:'/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',headless:true});
  try {
    const p = await browser.newPage({ viewport:{width:1380,height:900} });
    p.on('pageerror',e=>console.log('PAGE ERROR:',String(e)));
    await p.goto(base+'?doc=harness');
    await p.locator('.pair .target').first().waitFor();
    // 默认仅中文：英文原文隐藏
    await p.getByRole('button',{name:'仅中文'}).click();
    assert.equal(await p.locator('.pair .source').first().isVisible(), false);
    // 点击第一个段落展开英文原文（点段落左上角，避开正文链接）
    await p.locator('.pair').first().click({position:{x:6,y:6}});
    await p.locator('.pair').first().locator('.source').waitFor({state:'visible'});
    assert.equal(await p.locator('.pair').first().locator('.source').isVisible(), true);
    // 再次点击收起
    await p.locator('.pair').first().click({position:{x:6,y:6}});
    await p.locator('.pair').first().locator('.source').waitFor({state:'hidden'});
    assert.equal(await p.locator('.pair').first().locator('.source').isVisible(), false);
    // 中英对照：两列并列
    await p.getByRole('button',{name:'中英对照'}).click();
    await p.locator('.pair .source').first().waitFor({state:'visible'});
    assert.equal(await p.locator('.pair .target').first().isVisible(), true);
    assert.equal(await p.locator('.pair .source').first().isVisible(), true);
    // 仅英文：中文隐藏
    await p.getByRole('button',{name:'仅英文'}).click();
    await p.locator('.pair .target').first().waitFor({state:'hidden'});
    assert.equal(await p.locator('.pair .target').first().isVisible(), false);
    assert.equal(await p.locator('.pair .source').first().isVisible(), true);
    // 导航到另一页
    await p.getByRole('link',{name:'记忆',exact:true}).first().click();
    await p.locator('#title').filter({hasText:'记忆'}).waitFor();
    console.log('PASS static zh translation, click-to-expand EN, 3 modes, navigation');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
