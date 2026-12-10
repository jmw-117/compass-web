const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function checkDanish({app, call, js, until, click, profile, saved, key, questions}) {
  const catalog = JSON.parse(await fs.readFile('src/i18n/da.json','utf8'));
  async function capture(name) {
    if (!process.env.COMPASS_PDF_PROOF) return;
    await js("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
    const frame = await call('Page.captureScreenshot',{format:'png'});
    await fs.writeFile(path.join(process.env.COMPASS_PDF_PROOF,name+'.png'),Buffer.from(frame.data,'base64'));
  }
  async function size(width,height) {
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width < 600});
  }
  await size(1280,980);
  await call('Page.navigate',{url:app.href});
  await until(()=>js("document.querySelector('#take-assessment')?.disabled===false"),'Landing unavailable');
  await new Promise(resolve=>setTimeout(resolve,1250));
  await capture('Compass-01-Landing');
  async function switchTo(locale) {
    const link = '.language-picker a[hreflang="'+(locale==='da'?'da':'en-GB')+'"]';
    await js(`(() => {
      window.blankLanguageFrame = false;
      const title = document.querySelector('#hero-title');
      const logo = document.querySelector('.wordmark-logo');
      const button = document.querySelector('#take-assessment');
      const check = () => {
        for (const element of [title, logo, button]) {
          if (!element.checkVisibility({opacityProperty:true,visibilityProperty:true}) ||
              !element.getBoundingClientRect().height) window.blankLanguageFrame = true;
        }
        if (!title.textContent.trim() || button.disabled) window.blankLanguageFrame = true;
        if (document.documentElement.lang !== ${JSON.stringify(locale)}) requestAnimationFrame(check);
      };
      document.querySelector(${JSON.stringify(link)}).click();
      check();
    })()`);
    await until(()=>js("document.documentElement.lang==="+JSON.stringify(locale)+" && document.querySelector('#take-assessment').disabled===false"),'Language switch failed');
    assert.ok(await js("window.originalLaunch === document.querySelector('#take-assessment')"),'Language selection reloaded the document or replaced its controls');
    assert.equal(await js("new Promise(resolve=>requestAnimationFrame(()=>resolve(window.blankLanguageFrame)))"),false,'Landing content disappeared during translation');
    assert.equal(await js('document.querySelector('+JSON.stringify(link)+').getAttribute("aria-current")'),'page');
    assert.equal(await js("document.querySelector('#hero-title').textContent"),locale==='da'?catalog['Understand your AI readiness']:'Understand your AI readiness');
    assert.equal(await js('location.pathname'),new URL(locale==='da'?'da.html':'./',app).pathname);
    assert.equal(await js("new URL(document.querySelector('link[rel=canonical]').href).pathname"),new URL(locale==='da'?'da.html':'./',app).pathname);
  }
  await js("window.originalLaunch=document.querySelector('#take-assessment');document.querySelector('#scoring-method').open=true");
  await switchTo('da');
  await switchTo('en');
  assert.ok(await js("document.querySelector('#scoring-method').open"));
  const da = new URL('da.html',app);
  await call('Page.navigate',{url:da.href});
  await until(()=>js("document.documentElement.lang==='da' && document.querySelector('#take-assessment')?.disabled===false"),'Danish landing failed');
  await js("window.originalLaunch=document.querySelector('#take-assessment')");
  await switchTo('en');
  await switchTo('da');
  assert.equal(await js("document.querySelector('#hero-title').textContent"),catalog['Understand your AI readiness']);
  await click('.landing-guide details:first-child summary');
  await click('.method-link');
  await until(()=>js("document.querySelector('#scoring-method').open"),'Methodology note failed');
  assert.deepEqual(await js("[...document.querySelectorAll('#scoring-method .score-weights strong')].map(e=>e.textContent)"),['15%','15%','15%','15%','15%','15%','10%']);
  assert.ok(await js("document.querySelector('#scoring-method').innerText.includes('11,25')"));
  assert.equal(await js("document.querySelector('.consultant-link').textContent.trim()"),'Tal med en rådgiver');
  await size(390,844);
  await js("sessionStorage.removeItem("+JSON.stringify(key)+")");
  await click('#take-assessment');
  await until(()=>js("!!document.querySelector('#profile-goal')"),'Danish profile failed');
  await js("document.querySelectorAll('.profile-form select').forEach(s=>{s.selectedIndex=1;s.dispatchEvent(new Event('change',{bubbles:true}));})");
  await click('.profile-form [type=submit]');
  for (const [field,value] of [['current_ai_use','none'],['planned_ai_use','no']]) {
    await click('input[name="'+field+'"][value="'+value+'"]');
    await click('.question-panel .button-primary');
  }
  for (const [i,q] of questions.entries()) {
    await until(()=>js("document.querySelector('#question-panel-title')?.textContent==="+JSON.stringify(catalog[q.prompt])),'Danish prompt '+i);
    if (i===0) { await js("document.querySelector('.assessment-shell').scrollIntoView({behavior:'instant'})"); assert.ok(await js("[...document.querySelectorAll('.wizard-steps li')].every(el=>el.scrollWidth<=el.clientWidth+1)"),'Mobile step label overlaps its column'); await capture('Compass-02-Question'); }
    assert.deepEqual(await js("Array.from(document.querySelectorAll('.option-card span'),s=>s.textContent)"),q.options.map(o=>catalog[o.label]));
    await click('input[id="'+q.options[2].id+'"]');
    await click('.question-panel .button-primary');
    if (i===4) {await until(()=>js("!!document.querySelector('#preview-summary-title')"),'Danish preview missing');await click('.assessment-panel .button-primary');}
  }
  await click('.wizard-forward .button-secondary');
  await until(()=>js("document.querySelector('#optional-context-title')?.textContent==='Arbejdsgang'"),'Danish optional workflow missing');
  await click('.wizard-forward .button-primary');
  await until(()=>js("document.querySelector('#optional-context-title')?.textContent==='Kapacitet, tid og budget'"),'Danish optional capacity missing');
  await click('.wizard-forward button:first-child');
  await until(()=>js("document.querySelector('#results-title')?.textContent==='Din organisations AI-parathed'"),'Danish results missing');
  assert.equal(await js("document.querySelectorAll('.readiness-map svg text').length"),7);
  await size(1280,980);
  await js("document.documentElement.style.scrollBehavior='auto';document.querySelector('.area-chart').scrollIntoView({behavior:'instant'});");
  await until(()=>js("Math.abs(document.querySelector('.area-chart').getBoundingClientRect().top)<40"),'Chart did not enter the viewport');
  await capture('Compass-03-Readiness');
  await click('.team-comparison summary');
  assert.equal(await js("document.querySelector('.team-comparison h4').textContent"),'Opret din sammenligningsfil');
  await click('.consultation-brief summary');
  assert.equal(await js("document.querySelector('.consultation-brief summary').textContent"),'Tal med en rådgiver');
  assert.equal(await js("document.querySelector('.action-facts dt').textContent"),'Tag udgangspunkt i jeres hverdag');
  await click('.report-actions [aria-controls]');
  await until(()=>js("document.querySelector('#compass-share-text')?.value.includes('Næste skridt:')"),'Danish sharing summary missing');
  const preview=await js("fetch(document.querySelector('.report-actions a').href).then(r=>r.text())");
  assert.ok(preview.includes('lang="da-DK"') && preview.includes('Ledelsens beslutningsgrundlag') && preview.includes(catalog[questions[13].prompt]));
  await call('Page.setDownloadBehavior',{behavior:'allow',downloadPath:profile});
  await click('.report-actions .button-primary');
  const pdf=await until(async()=>{const n=(await fs.readdir(profile)).find(n=>/^Silverspark_Compass_AI-parathed_.*\.pdf$/.test(n));return n && fs.readFile(path.join(profile,n));},'Danish export failed',20000);
  assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
  if(process.env.COMPASS_PDF_PROOF) await fs.writeFile(path.join(process.env.COMPASS_PDF_PROOF,'danish-report.pdf'),pdf);
  await size(320,780);
  await js("sessionStorage.setItem("+JSON.stringify(key)+","+JSON.stringify(JSON.stringify(saved))+")");
};
