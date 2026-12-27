const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
function setup(){
  const select={value:'52',addEventListener(){}};
  const content={innerHTML:'',setAttribute(){},removeAttribute(){}};
  const shadow={innerHTML:'',querySelector:s=>s==='select'?select:content,addEventListener(){}};
  const context={URL,window:{},document:{getElementById(){return null}},HTMLElement:class{attachShadow(){this.shadowRoot=shadow;}},customElements:{define(_,C){this.C=C}}};
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(root,'weekly-report/embedded.js'),'utf8'),context);
  const element=new context.customElements.C();
  return {element,content,select,context};
}
const data=JSON.parse(fs.readFileSync(path.join(root,'weekly-report/data-W42.json'),'utf8'));
test('W42 renders all sections and traceable sources on one issue',()=>{
 const {element}=setup();const html=element.issueMarkup(data,true);
 for(const name of ['10月12日','10月18日','可借鉴点','编辑观察'])assert(html.includes(name));
 const ids=[...html.matchAll(/data-section="([^"]+)"/g)].map(m=>m[1]);
 for(const id of ids)assert(html.includes(`id="${id}"`));
 assert.equal((html.match(/class="weekly-issue"/g)||[]).length,1);
 assert(!html.includes('数据覆盖说明'));assert(!html.includes('数据口径与缺口'));assert(!html.includes('周内未命中条目'));assert(html.includes('查看来源'));assert(!html.includes('来源待核实'));
 assert(html.includes('2026-10-16'));assert(html.includes('rel="noopener noreferrer"'));
});
test('untrusted text and non-HTTP source URLs cannot execute markup',()=>{
 const {element}=setup();const bad={...data,headlines:[{title:'<img src=x onerror=alert(1)>',summary:'<script>alert(1)</script><strong>safe</strong>',url:'javascript:alert(1)'}]};
 const html=element.issueMarkup(bad,true);assert(!html.includes('<img'));assert(!html.includes('<script>'));assert(!html.includes('href="javascript:'));assert(html.includes('<strong>safe</strong>'));
});
test('rapid switches only render the last selection, without older autoload',async()=>{
 const {element,content,select}=setup();const pending={};const calls=[];
 element.issueData=w=>{calls.push(w);return new Promise(r=>pending[w]=r)};
 select.value='42';const first=element.load();select.value='41';const second=element.load();
 pending['41']({...data,week:'2026 W41'});await second;pending['42'](data);await first;
 assert(content.innerHTML.includes('data-week="41"'));assert(!content.innerHTML.includes('data-week="42"'));assert.deepEqual(calls,['42','41']);
 assert(content.innerHTML.includes('data-week-target="42"'));assert(content.innerHTML.includes('data-week-target="40"'));
});
test('failed load is retryable and latest issue has no newer link',async()=>{
 const {element,content}=setup();element.issueData=async()=>{throw new Error('offline')};await element.load();assert(content.innerHTML.includes('data-retry'));assert.equal(element.loaded,null);
 element.issueData=async()=>({...data,week:'2026 W52',range:'12.21 — 12.27'});await element.load();assert(content.innerHTML.includes('已是最新一期'));assert(content.innerHTML.includes('data-week-target="51"'));assert(!content.innerHTML.includes('data-week-target="53"'));
});
test('primary text colors exceed 4.5:1 on their reading backgrounds',()=>{
 const luminance=hex=>{const rgb=hex.match(/\w\w/g).map(h=>parseInt(h,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb.reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)};
 for(const [text,bg] of [['243247','ffffff'],['17263c','ffffff'],['526177','ffffff'],['2155a3','edf3fc'],['645025','fff8e9'],['3b4b60','f4f7fc']])assert((luminance(bg)+.05)/(luminance(text)+.05)>=4.5,`${text}/${bg}`);
});

test('W43 matches JSON and keeps its evidence gaps in the archive',()=>{
 const d=JSON.parse(fs.readFileSync(path.join(root,'weekly-report/data-W43.json'),'utf8'));
 const {element,context}=setup();
 vm.runInContext(fs.readFileSync(path.join(root,'weekly-report/data-W43.js'),'utf8'),context);
 assert.equal(JSON.stringify(context.window.REPORT_DATA),JSON.stringify(d));
 assert(element.issues.some(([week]) => week === '43'));
 const html=element.issueMarkup(d,true);
 for(const t of ['10月19日','10月25日','2026/10/26','素材覆盖与证据边界','无正文','对快手雇主品牌的建议'])assert(html.includes(t),t);
 assert(!html.includes('来源待核实'));
});

test('W44 stays archived and all source dates and URLs trace to its fixed audit',async()=>{
 const d=JSON.parse(fs.readFileSync(path.join(root,'weekly-report/data-W44.json'),'utf8'));
 const audit=JSON.parse(fs.readFileSync(path.join(root,'weekly-report/audit-W44/articles.json'),'utf8'));
 const {element,context,content,select}=setup();
 vm.runInContext(fs.readFileSync(path.join(root,'weekly-report/data-W44.js'),'utf8'),context);
 assert.equal(JSON.stringify(context.window.REPORT_DATA),JSON.stringify(d));
 assert(element.issues.some(([week]) => week === '44'));
 const html=element.issueMarkup(d,true);
 for(const t of ['10月26日','11月1日','2026/11/02','PGM人才计划2.0','快照无正文','组织支持','上线','四个大体积媒体快照读取失败'])assert(html.includes(t),t);
 const byURL=new Map(audit.articles.map(a=>[a.url,a]));
 const refs=[...d.headlines.map(h=>({url:h.url,published_at:h.published_at})),...Object.values(d.industry.sections).flatMap(s=>s.sources),...d.companies.flatMap(c=>Object.values(c.sections).flatMap(s=>s.sources))];
 for(const ref of refs){
   const a=byURL.get(ref.url);assert(a,ref.url);assert(a.included);
   assert.equal(ref.published_at,a.published_at);
   assert(new Date(a.published_at)>=new Date(d.provenance.periodStart));
   assert(new Date(a.published_at)<new Date(d.provenance.periodEndExclusive));
   const u=new URL(ref.url);assert.equal(u.hostname,'mp.weixin.qq.com');
   for(const k of ['__biz','mid','idx','sn'])assert(u.searchParams.get(k),k);
 }
 assert.equal(audit.articles.length,65);
 assert.equal(new Set(audit.articles.map(a=>a.canonical_identity)).size,65);
 assert.equal(audit.articles.filter(a=>a.evidence_level==='title_only').length,10);
 assert.equal(audit.unread_sources.length,4);
 element.issueData=async w=>w==='44'?d:JSON.parse(fs.readFileSync(path.join(root,'weekly-report/data-W43.json'),'utf8'));
 select.value='44';await element.load();assert(content.innerHTML.includes('data-week="44"'));assert(content.innerHTML.includes('data-week-target="43"'));assert(content.innerHTML.includes('data-week-target="45"'));
 select.value='43';await element.load();assert(content.innerHTML.includes('data-week-target="44"'));assert(content.innerHTML.includes('data-week-target="42"'));
});

test('W45 stays archived between W46 and W44 and traces every reference to the fixed snapshot',async()=>{
 const d=JSON.parse(fs.readFileSync(path.join(root,'weekly-report/data-W45.json'),'utf8'));
 const audit=JSON.parse(fs.readFileSync(path.join(root,'weekly-report/audit-W45/articles.json'),'utf8'));
 const coverage=JSON.parse(fs.readFileSync(path.join(root,'weekly-report/audit-W45/coverage.json'),'utf8'));
 const {element,context,content,select}=setup();
 vm.runInContext(fs.readFileSync(path.join(root,'weekly-report/data-W45.js'),'utf8'),context);
 assert.equal(JSON.stringify(context.window.REPORT_DATA),JSON.stringify(d));
 assert(element.issues.some(([week]) => week === '45'));
 const byURL=new Map(audit.articles.map(a=>[a.url,a]));
 const refs=[...d.headlines,...Object.values(d.industry.sections).flatMap(s=>s.sources),...d.companies.flatMap(c=>Object.values(c.sections).flatMap(s=>s.sources))];
 for(const ref of refs){
  const a=byURL.get(ref.url);assert(a?.included,ref.url);assert.equal(ref.published_at,a.published_at);
  assert(new Date(a.published_at)>=new Date(d.provenance.periodStart));
  assert(new Date(a.published_at)<new Date(d.provenance.periodEndExclusive));
  const u=new URL(ref.url);assert.equal(u.hostname,'mp.weixin.qq.com');
  for(const k of ['__biz','mid','idx','sn'])assert(u.searchParams.get(k),k);
 }
 assert.equal(audit.articles.length,277);assert.equal(coverage.length,24);
 assert.equal(coverage.reduce((n,s)=>n+s.periodCount,0),277);
 assert.equal(audit.articles.filter(a=>a.official).length,38);
 assert.equal(audit.articles.filter(a=>a.evidence_level==='title_only').length,10);
 assert.equal(new Set(audit.articles.map(a=>a.canonical_identity)).size,277);
 assert.equal(audit.articles.filter(a=>a.theme_group==='navalia'&&a.included).length,1);
 assert.equal(audit.articles.find(a=>a.title.startsWith('Qoder')).evidence_level,'contact_only');
 const html=element.issueMarkup(d,true);
 for(const text of ['11月2日','11月8日','2026/11/11','277条','10条没有正文','Qoder','SDBP','素材覆盖与证据边界'])assert(html.includes(text),text);
 for(const id of [...html.matchAll(/data-section="([^"]+)"/g)].map(m=>m[1]))assert(html.includes(`id="${id}"`));
 assert(!html.includes('来源待核实'));
 element.issueData=async w=>w==='45'?d:JSON.parse(fs.readFileSync(path.join(root,'weekly-report/data-W44.json'),'utf8'));
 select.value='45';await element.load();assert(content.innerHTML.includes('data-week="45"'));assert(content.innerHTML.includes('data-week-target="46"'));assert(content.innerHTML.includes('data-week-target="44"'));
 select.value='44';await element.load();assert(content.innerHTML.includes('data-week-target="45"'));assert(content.innerHTML.includes('data-week-target="43"'));
 assert(fs.readFileSync(path.join(root,'weekly-report/index.html'),'utf8').includes('../index.html?view=weekly'));
});

test('W52 opens by default and W46 links to both neighboring issues', async () => {
  const {element, context, content, select} = setup();
  const weeks = ['52', '51', '50', '49', '48', '47', '46', '45'];
  const reports = new Map(weeks.map(week => [
    week, JSON.parse(fs.readFileSync(path.join(root, `weekly-report/data-W${week}.json`), 'utf8'))
  ]));
  assert.deepEqual(Array.from(element.issues.slice(0, weeks.length), ([week]) => week), weeks);
  element.issueData = async week => reports.get(week);
  for (const [week, previous, next] of [['52', '51', null], ['51', '50', '52'], ['50', '49', '51'], ['49', '48', '50'], ['48', '47', '49'], ['47', '46', '48'], ['46', '45', '47'], ['45', '44', '46']]) {
    select.value = week;
    await element.load();
    assert(content.innerHTML.includes(`data-week="${week}"`));
    assert(content.innerHTML.includes(`data-week-target="${previous}"`));
    assert(content.innerHTML.includes(next ? `data-week-target="${next}"` : '已是最新一期'));
  }

  for (const week of ['46', '47', '48']) {
    const report = reports.get(week);
    const dir = path.join(root, 'weekly-report');
    vm.runInContext(fs.readFileSync(path.join(dir, `data-W${week}.js`), 'utf8'), context);
    assert.equal(JSON.stringify(context.window.REPORT_DATA), JSON.stringify(report));
    const audit = JSON.parse(fs.readFileSync(path.join(dir, `audit-W${week}/articles.json`), 'utf8'));
    const coverage = JSON.parse(fs.readFileSync(path.join(dir, `audit-W${week}/coverage.json`), 'utf8'));
    const markdown = fs.readFileSync(path.join(dir, `2026-W${week}.md`), 'utf8');
    const originals = audit.articles.filter(article => article.decision !== 'mirror');
    assert.equal(audit.articles.length, report.provenance.rawArticleCount);
    assert.equal(originals.length, report.provenance.articleCount);
    assert.equal(originals.filter(article => article.official).length, report.provenance.officialArticleCount);
    assert.equal(originals.filter(article => article.evidence_level === 'title_only').length, report.provenance.titleOnlyCount);
    assert.equal(coverage.length, report.provenance.readSourceCount);
    assert.equal(coverage.reduce((sum, feed) => sum + feed.uniqueCount, 0), originals.length);
    for (const mirror of audit.articles.filter(article => article.decision === 'mirror')) {
      const original = audit.articles[mirror.original_index];
      assert.equal(mirror.title, original.title);
      assert.equal(mirror.sourceId, original.sourceId);
      assert(original.url.startsWith('https://mp.weixin.qq.com/'));
    }
    const byUrl = new Map(originals.map(article => [article.url, article]));
    const refs = [
      ...report.headlines,
      ...Object.values(report.industry.sections).flatMap(section => section.sources),
      ...report.companies.flatMap(company => Object.values(company.sections).flatMap(section => section.sources))
    ];
    for (const ref of refs) {
      const article = byUrl.get(ref.url);
      assert(article?.included, ref.url);
      assert.equal(ref.published_at, article.published_at);
      assert(new Date(ref.published_at) >= new Date(report.provenance.periodStart));
      assert(new Date(ref.published_at) < new Date(report.provenance.periodEndExclusive));
      assert(markdown.includes(`(${ref.url})`));
    }
  }
});

test('W49 preserves historical capture provenance and citations', () => {
  const dir = path.join(root, 'weekly-report');
  const json = file => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  const report = json('data-W49.json');
  const audit = json('audit-W49/articles.json');
  const coverage = json('audit-W49/coverage.json');
  const {element, context} = setup();
  assert(element.issues.some(([week]) => week === '49'));
  const html = element.issueMarkup(report, true);
  for (const label of ['11月30日','12月6日','跨端移植','对快手雇主品牌的建议']) assert(html.includes(label), label);
  vm.runInContext(fs.readFileSync(path.join(dir, 'data-W49.js'), 'utf8'), context);
  assert.equal(JSON.stringify(context.window.REPORT_DATA), JSON.stringify(report));
  assert.equal(report.provenance.periodStart, '2026-11-30T00:00:00+08:00');
  assert.equal(report.provenance.periodEndExclusive, '2026-12-06T20:00:00+08:00');
  assert(new Date(report.provenance.snapshotGeneratedAt) <= new Date(report.provenance.periodEndExclusive));
  assert.equal(audit.articles.length, report.provenance.rawArticleCount);
  assert.equal(new Set(audit.articles.map(a=>a.capture_id)).size, report.provenance.captureIdCount);
  assert.equal(new Set(audit.articles.filter(a=>a.summary_basis==='full_body').map(a=>a.capture_id)).size, report.provenance.fullBodySummaryIdCount);
  const originals = audit.articles.filter(a => a.decision !== 'mirror');
  assert.equal(originals.length, report.provenance.articleCount);
  assert.equal(new Set(originals.map(a=>a.canonical_identity)).size, originals.length);
  assert.equal(coverage.reduce((n,f)=>n+f.periodCount,0), audit.articles.length);
  assert.equal(coverage.reduce((n,f)=>n+f.uniqueCount,0), originals.length);
  for (const a of audit.articles) {
    assert(Date.parse(a.published_at) >= Date.parse(report.provenance.periodStart));
    assert(Date.parse(a.published_at) < Date.parse(report.provenance.periodEndExclusive));
    if (a.decision === 'mirror') {
      const original = audit.articles[a.original_index];
      assert.equal(a.canonical_identity, original.canonical_identity);
      assert.notEqual(original.decision, 'mirror');
    }
  }
  const refs = [...report.headlines, ...Object.values(report.industry.sections).flatMap(s=>s.sources),
    ...report.companies.flatMap(c=>Object.values(c.sections).flatMap(s=>s.sources))];
  const markdown = fs.readFileSync(path.join(dir, '2026-W49.md'), 'utf8');
  const byUrl = new Map(audit.citations.map(c=>[c.url,c]));
  for (const ref of refs) {
    assert.equal(new URL(ref.url).protocol,'https:');
    assert(markdown.includes(`(${ref.url})`), ref.url);
    const refAudit = byUrl.get(ref.url);
    assert(refAudit?.basis, ref.url);
    if (refAudit.capture_id) assert(audit.articles.some(a=>a.capture_id===refAudit.capture_id));
  }
});

test('W50 renders the five-company issue and audit traces every cited URL', () => {
  const dir = path.join(root, 'weekly-report');
  const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const data = JSON.parse(read('data-W50.json'));
  const audit = JSON.parse(read('audit-W50/articles.json'));
  const cov = JSON.parse(read('audit-W50/coverage.json'));
  const {element, context} = setup();
  assert.deepEqual(Array.from(element.issues.slice(0,2), ([week]) => week), ['52','51']);
  vm.runInContext(read('data-W50.js'),context);
  assert.deepEqual(JSON.parse(JSON.stringify(context.window.REPORT_DATA)),data);
  assert.equal(data.companies.length,5);
  assert.equal(audit.articles.length, data.provenance.rawArticleCount);
  assert.equal(new Set(audit.articles.map(a=>a.capture_id)).size, data.provenance.captureIdCount);
  const originals = audit.articles.filter(a => a.decision !== 'mirror');
  assert.equal(originals.length, data.provenance.articleCount);
  assert.equal(new Set(originals.map(a=>a.canonical_identity)).size, originals.length);
  assert.equal(originals.filter(a=>a.official).length, data.provenance.officialArticleCount);
  assert.equal(cov.reduce((sum,f)=>sum+f.uniqueCount,0),originals.length);
  assert.equal(cov.reduce((sum,f)=>sum+f.periodCount,0),audit.articles.length);
  assert.equal(cov.filter(f=>!f.archived).length, data.provenance.activeSourceCount);
  assert.equal(audit.probableDuplicateGroups, audit.deduplication.probable_groups.length);
  for (const a of audit.articles) {
    assert(Date.parse(a.published_at)>=Date.parse(data.provenance.periodStart));
    assert(Date.parse(a.published_at)<Date.parse(data.provenance.periodEndExclusive));
    if(a.decision==='mirror'){
      const original=audit.articles[a.original_index];
      assert.equal(a.canonical_identity,original.canonical_identity);
      assert.notEqual(original.decision,'mirror');
    }
  }
  const refs = [...data.headlines,...Object.values(data.industry.sections).flatMap(s=>s.sources),
    ...data.companies.flatMap(c=>Object.values(c.sections).flatMap(s=>s.sources))];
  const md=read('2026-W50.md');
  for(const ref of refs){
    assert.equal(new URL(ref.url).protocol,'https:');
    assert(md.includes('('+ref.url+')'),ref.url);
    const c=audit.citations.find(c=>c.url===ref.url);
    assert(c?.basis,ref.url);
    if(c.capture_id) assert(originals.some(a=>a.included&&a.capture_id===c.capture_id),ref.url);
  }
  const html=element.issueMarkup(data,true);
  for(const label of ['12月7日','12月13日','素材覆盖与证据边界','对快手雇主品牌的建议','Keeta'])
    assert(html.includes(label),label);
  assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('weekly-report/embedded.js?v=20261227-w52'));
  assert(read('embedded.js').includes('?v=20261227-w52'));
});

test('W51 renders the five-company issue and audit traces every cited URL', () => {
  const dir = path.join(root, 'weekly-report');
  const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const data = JSON.parse(read('data-W51.json'));
  const audit = JSON.parse(read('audit-W51/articles.json'));
  const cov = JSON.parse(read('audit-W51/coverage.json'));
  const {element, context} = setup();
  assert.deepEqual(Array.from(element.issues.slice(0,2), ([week]) => week), ['52','51']);
  vm.runInContext(read('data-W51.js'),context);
  assert.deepEqual(JSON.parse(JSON.stringify(context.window.REPORT_DATA)),data);
  assert.equal(data.companies.length,5);
  assert.equal(audit.articles.length, data.provenance.rawArticleCount);
  assert.equal(new Set(audit.articles.map(a=>a.capture_id)).size, data.provenance.captureIdCount);
  const originals = audit.articles.filter(a => a.decision !== 'mirror');
  assert.equal(originals.length, data.provenance.articleCount);
  assert.equal(new Set(originals.map(a=>a.canonical_identity)).size, originals.length);
  assert.equal(originals.filter(a=>a.official).length, data.provenance.officialArticleCount);
  assert.equal(cov.reduce((sum,f)=>sum+f.uniqueCount,0),originals.length);
  assert.equal(cov.reduce((sum,f)=>sum+f.periodCount,0),audit.articles.length);
  assert.equal(cov.filter(f=>!f.archived).length, data.provenance.activeSourceCount);
  assert.equal(audit.probableDuplicateGroups, audit.deduplication.probable_groups.length);
  for (const a of audit.articles) {
    assert(Date.parse(a.published_at)>=Date.parse(data.provenance.periodStart));
    assert(Date.parse(a.published_at)<Date.parse(data.provenance.periodEndExclusive));
    if(a.decision==='mirror'){
      const original=audit.articles[a.original_index];
      assert.equal(a.canonical_identity,original.canonical_identity);
      assert.notEqual(original.decision,'mirror');
    }
  }
  const refs = [...data.headlines,...Object.values(data.industry.sections).flatMap(s=>s.sources),
    ...data.companies.flatMap(c=>Object.values(c.sections).flatMap(s=>s.sources))];
  const md=read('2026-W51.md');
  for(const ref of refs){
    assert.equal(new URL(ref.url).protocol,'https:');
    assert(md.includes('('+ref.url+')'),ref.url);
    const c=audit.citations.find(c=>c.url===ref.url);
    assert(c?.basis,ref.url);
    if(c.capture_id) assert(originals.some(a=>a.included&&a.capture_id===c.capture_id),ref.url);
  }
  const html=element.issueMarkup(data,true);
  for(const label of ['12月14日','12月20日','素材覆盖与证据边界','对快手雇主品牌的建议','WBench-Long'])
    assert(html.includes(label),label);
  assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('weekly-report/embedded.js?v=20261227-w52'));
  assert(read('embedded.js').includes('?v=20261227-w52'));
});

test('W52 renders the five-company issue and audit traces every cited URL', () => {
  const dir = path.join(root, 'weekly-report');
  const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const data = JSON.parse(read('data-W52.json'));
  const audit = JSON.parse(read('audit-W52/articles.json'));
  const cov = JSON.parse(read('audit-W52/coverage.json'));
  const {element, context} = setup();
  assert.deepEqual(Array.from(element.issues.slice(0,2), ([week]) => week), ['52','51']);
  vm.runInContext(read('data-W52.js'),context);
  assert.deepEqual(JSON.parse(JSON.stringify(context.window.REPORT_DATA)),data);
  assert.equal(data.companies.length,5);
  assert.equal(data.provenance.periodStart,'2026-12-21T00:00:00+08:00');
  assert.equal(data.provenance.periodEndExclusive,'2026-12-27T20:00:00+08:00');
  assert(new Date(data.provenance.snapshotGeneratedAt)<new Date(data.provenance.periodEndExclusive));
  assert.equal(new Set(audit.articles.filter(a=>a.summary_basis==='full_body').map(a=>a.capture_id)).size,data.provenance.fullBodySummaryIdCount);
  assert.equal(audit.articles.length, data.provenance.rawArticleCount);
  assert.equal(new Set(audit.articles.map(a=>a.capture_id)).size, data.provenance.captureIdCount);
  const originals = audit.articles.filter(a => a.decision !== 'mirror');
  assert.equal(originals.length, data.provenance.articleCount);
  assert.equal(new Set(originals.map(a=>a.canonical_identity)).size, originals.length);
  assert.equal(originals.filter(a=>a.official).length, data.provenance.officialArticleCount);
  assert.equal(cov.reduce((sum,f)=>sum+f.uniqueCount,0),originals.length);
  assert.equal(cov.reduce((sum,f)=>sum+f.periodCount,0),audit.articles.length);
  assert.equal(cov.filter(f=>!f.archived).length, data.provenance.activeSourceCount);
  assert.equal(audit.probableDuplicateGroups, audit.deduplication.probable_groups.length);
  for (const a of audit.articles) {
    assert(Date.parse(a.published_at)>=Date.parse(data.provenance.periodStart));
    assert(Date.parse(a.published_at)<Date.parse(data.provenance.periodEndExclusive));
    if(a.decision==='mirror'){
      const original=audit.articles[a.original_index];
      assert.equal(a.canonical_identity,original.canonical_identity);
      assert.notEqual(original.decision,'mirror');
    }
  }
  const refs = [...data.headlines,...Object.values(data.industry.sections).flatMap(s=>s.sources),
    ...data.companies.flatMap(c=>Object.values(c.sections).flatMap(s=>s.sources))];
  const md=read('2026-W52.md');
  for(const ref of refs){
    assert.equal(new URL(ref.url).protocol,'https:');
    assert(md.includes('('+ref.url+')'),ref.url);
    const c=audit.citations.find(c=>c.url===ref.url);
    assert(c?.basis,ref.url);
    if(c.capture_id) assert(originals.some(a=>a.included&&a.capture_id===c.capture_id),ref.url);
  }
  const html=element.issueMarkup(data,true);
  for(const label of ['12月21日','12月27日','素材覆盖与证据边界','对快手雇主品牌的建议','潮汐计算'])
    assert(html.includes(label),label);
  assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('weekly-report/embedded.js?v=20261227-w52'));
  assert(read('embedded.js').includes('?v=20261227-w52'));
});
