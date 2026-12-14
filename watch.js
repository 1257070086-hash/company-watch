(() => {
  const switchURL=new URL(location.href),classic=switchURL.searchParams.get('classic')==='1';
  if(classic)switchURL.searchParams.delete('classic');else switchURL.searchParams.set('classic','1');
  const version=document.createElement('a');
  version.href=switchURL.href;version.className='quiet-button';version.textContent=classic?'返回新版':'切回原版';
  settingsBox.append(version);
  if(classic)return;
  document.body.classList.add('journal');
  window.watchEdition=true;
  const css=document.createElement('link');css.rel='stylesheet';css.href='watch.css?v=4';document.head.append(css);
  const W=WatchCore,$=id=>document.getElementById(id),h=safeText,companies=Object.keys(companyLogoFiles);
  const brief=$('panel-brief'),grid=$('brief-grid'),chart=$('panel-charts');
  const today=()=>W.day(new Date()),short=s=>s.slice(5).replace('-','.');
  const state={days:14,fold:false,focus:null,mode:'标准',year:today().slice(0,4),month:today().slice(5,7),topic:'全部',view:'按月',scope:'招聘号',account:'所有公众号'};
  const opt=(arr,v)=>arr.map(x=>`<option ${x===v?'selected':''}>${h(x)}</option>`).join('');
  const select=(k,a,v,label)=>`<select data-w-field="${k}" aria-label="${label}">${opt(a,v)}</select>`;
  const ranges=()=>select('days',['近 7 天','近 14 天','近 30 天'],`近 ${state.days} 天`,'观察周期');
  const btn=(k,label,attr='')=>`<button type="button" class="wa" data-w="${k}" ${attr}>${label}</button>`;
  const article=a=>articleLink(a,'wlink',h(a.title)+' ↗');
  const create=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
  const popup=create('dialog','wmodal'),rail=create('aside','wside'),frame=create('div','wframe');
  document.body.append(popup);grid.before(frame);frame.append(grid,rail);
  const cal=create('div','panel'),tab=create('button','topbar-tab');
  cal.id='panel-calendar';chart.after(cal);
  tab.dataset.view='calendar';tab.textContent='传播日历';tab.onclick=()=>switchView('calendar');
  document.querySelector('[data-view=archive]').before(tab);
  const narrow=matchMedia('(max-width:920px)');
  function show(title,body,cls=''){
    popup.className='wmodal '+cls;
    popup.innerHTML=`<header><b>${h(title)}</b>${btn('close','×','aria-label="关闭"')}</header>${body}`;
    if(!popup.open)popup.showModal();popup.scrollTop=0;
  }
  popup.onclick=e=>{if(e.target===popup)popup.close()};
  const density=$('density-select');density.innerHTML=opt(['标准','紧凑','视觉'],'标准');
  density.onchange=()=>{state.mode=density.value;if(curView==='brief')renderBrief()};
  $('search-input').placeholder='搜索标题、摘要或公众号';$('search-input').setAttribute('aria-label','搜索标题、摘要或公众号');
  $('type-select').innerHTML='<option value="all">所有选题</option>'+opt([...W.topics,'公司资讯']);
  $('period-select').add(new Option('近 14 天','14'));
  let daily=null,dataRef=null,cache=[],actions=[];
  async function update(url){
    try{
      const d=await readerJSON(url,{cache:'no-store'});
      if(d.version!==1||!d.companies||!Array.isArray(d.events)||!Number.isFinite(Date.parse(d.asOf)))return;
      if(!daily||Date.parse(d.asOf)>Date.parse(daily.asOf)){
        daily=d;dataRef=null;if(allArticles.length&&curView!=='archive')render();
      }
    }catch{/* Keep the last valid report, or show local counts. */}
  }
  const dailyURL=CLOUD_SNAPSHOT_BASE.replace(/data-snapshot$/,'watch/daily.json');
  mergeArticleHistory=(a,b)=>W.dedup([...a,...b]);
  function rows(){
    if(dataRef===allArticles)return cache;
    const events=new Map((daily?.events||[]).filter(e=>e?.id).map(e=>[e.id,e]));
    const merged=indexRows.length?W.dedup([...allArticles,...indexRows]).sort(sortDate):allArticles;
    cache=merged.map(a=>{
      const day=W.day(a.date),ids=a.ids||[a.id];
      const event=ids.map(id=>events.get(id)).find(e=>e&&e.company===a.company&&e.date===day);
      const topic=W.topics.includes(event?.topic)?event.topic:W.classify(a);
      return {...a,day,topic,event,ids,official:isOfficial(a),brands:relatedCompanies(a)};
    });
    dataRef=allArticles;return cache;
  }
  const names=()=>companies.includes(curCompany)?[curCompany]:companies;
  const official=()=>rows().filter(a=>a.official&&names().includes(a.company)&&a.day);
  const by=(list,t)=>list.filter(a=>a.topic===t);
  const groups=list=>W.topics.map(k=>[k,by(list,k)]).filter(([,a])=>a.length).sort((a,b)=>b[1].length-a[1].length);
  getFiltered=()=>{
    const period=workspace.period;
    const start=period==='week'?W.shift(today(),-((new Date(today()).getUTCDay()+6)%7)):W.shift(today(),1-(+period||1));
    return (state.focus?rows():rows().filter(a=>!a.indexOnly)).filter(a=>{
      if(state.focus)return a.ids.some(id=>state.focus.ids.has(id));
      if(curSourceId&&a.sourceId!==curSourceId)return false;
      if(curCompany==='行业资讯'){if(a.official)return false}
      else{
        if(curCompany!=='all'&&!a.brands.includes(curCompany))return false;
        if(!a.official&&!curSourceId&&(!a.brands.length||!W.relevant(a)))return false;
      }
      if(workspace.type!=='all'&&(workspace.type==='公司资讯'?a.official:a.topic!==workspace.type))return false;
      if(curSearch&&![a.title,a.summary,a.storedSummary,a.authorName].some(s=>s?.toLowerCase().includes(curSearch.toLowerCase())))return false;
      return period==='all'||a.day>=start&&a.day<=today();
    });
  };
  function clear(){
    curPage=1;curSourceId=null;curSearch='';$('search-input').value='';workspace.type='all';workspace.period='all';workspace.day=null;activeKws.clear();state.focus=null;
  }
  resetWorkspace=()=>{clear();curCompany='all';render()};
  switchCompany=c=>{clear();curCompany=c;state.account='所有公众号';state.fold=false;render();if(state.days===30)fillHistory()};
  for(const ev of ['input','change'])filterBar.addEventListener(ev,()=>state.focus=null,true);
  chips.addEventListener('click',()=>state.focus=null,true);
  function bind(label,list,caption=label,attr=''){
    const i=actions.push({label,list})-1;
    return list.length?btn('list',caption,`data-i="${i}" ${attr}`):'–';
  }
  function inspect({label,list}){
    if(curView==='brief'){
      if(popup.open)popup.close();
      clear();state.focus={label,ids:new Set(list.map(a=>a.id))};render();
      $('timeline-count').scrollIntoView({block:'start'});return;
    }
    show(`${label} · ${list.length} 篇`,list.map(a=>`<article><small>${a.day}　${h(a.authorName)} · ${a.topic}${a.event?.eventDate&&/^\d{4}-\d\d-\d\d$/.test(a.event.eventDate)?'　活动日 '+h(a.event.eventDate):''}</small>${article(a)}${articleSummary(a)}</article>`).join(''));
  }
  let imageRank=0;
  function cover(a){
    if(!a.image||!/^https:\/\//i.test(a.image))return '';
    const key=a.ids.map(id=>covers?.[id]).find(name=>/^[0-9a-f]{24}\.webp$/.test(name));
    const src=key?base+'/'+key:a.image;
    const priority=imageRank++<3?'loading="eager" fetchpriority="high"':'loading="lazy"';
    return `<button class="wpic" data-w="cover" aria-label="预览封面"><img ${priority} decoding="async" referrerpolicy="no-referrer" ${covers?`src="${h(src)}"`:`data-wait="${h(a.ids.join(','))}"`} data-original="${safeHref(a.image)}" alt="${h(a.title)}"></button>`;
  }
  document.addEventListener('error',e=>{
    const img=e.target;
    if(!img.matches?.('.wpic img,.lightbox img'))return;
    if(img.dataset.original&&img.src!==img.dataset.original){img.src=img.dataset.original;return}
    if(img.dataset.backup){img.src=img.dataset.backup;delete img.dataset.backup;return}
    if(img.closest('.wpic'))img.parentElement.remove();
  },true);
  timelineContent=a=>{
    const label=a.brands.join(' / ')||a.company,abstract=articleSummary(a);
    return `<article class="timeline-content"><div class="wrow"><div class="wtext"><div class="art-meta"><span class="company-identity">${h(label)}</span><span class="origin-badge ${a.official?'official':'media'}">${a.official?'公司账号':'外部报道'}</span><span class="art-kw">${a.topic}</span></div>
    ${articleLink(a,'timeline-title',h(a.title)+' ↗')}
    ${abstract&&state.mode==='标准'?btn('abstract',abstract,'aria-expanded="false" title="展开或收起摘要"'):''}
    <div class="timeline-source">${h(a.authorName)}</div></div>${state.mode==='紧凑'?'':cover(a)}</div>
    ${a.more?.length?`<details class="wmore"><summary>另有 ${a.more.length} 篇关联发布</summary>${a.more.map(b=>`<p>${h(b.authorName)} · ${b.day} ${article(b)}</p>`).join('')}</details>`:''}</article>`;
  };
  renderBrief=()=>{
    actions=[];
    const list=getFiltered(),grouped=state.focus?list:W.cluster(list);
    const company=companies.includes(curCompany),split=company&&!state.fold&&!narrow.matches;
    frame.classList.toggle('split',split);rail.hidden=!split;
    grid.classList.toggle('gallery',state.mode==='视觉');
    const size=timelinePageSize()*curPage;
    imageRank=0;
    grid.innerHTML=timelineHTML(grouped.slice(0,size));$('timeline-more').hidden=grouped.length<=size;
    const count=$('timeline-count');count.className='monitor-meta';
    count.innerHTML=`<strong>${grouped.length} 条动态${list.length!==grouped.length?` · ${list.length} 篇`:''}</strong>${state.focus?btn('clear',h(state.focus.label)+' ×'):''}<span>${readingLoadedAt?'更新于 '+rssTime(+readingLoadedAt/1000):'读取中…'}</span>${company&&!split?btn('side','公司观察 ↗'):''}`;
    if(split)rail.innerHTML=side();
    if(popup.open&&popup.classList.contains('sheet')&&company)popup.querySelector('.wside').innerHTML=side();
  };
  narrow.onchange=()=>{if(popup.open&&popup.classList.contains('sheet'))popup.close();if(curView==='brief')renderBrief()};
  // A flat title index makes months available without downloading full article bodies.
  const base=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'watch-cache':CLOUD_SNAPSHOT_BASE+'/watch-cache';
  let covers=null,indexRows=[],pendingIndex;
  const kind=name=>/招聘/.test(name)?'招聘号':/技术|Seed|tech/i.test(name)?'技术号':'文化号';
  const feeds=()=>sources.filter(s=>s.sourceKind==='official'&&names().includes(s.company)).sort((a,b)=>companies.indexOf(a.company)-companies.indexOf(b.company));
  const activeFeeds=()=>feeds().filter(s=>state.scope==='全部账号'||kind(s.name)===state.scope).filter(s=>state.account==='所有公众号'||state.account===s.name);
  const asOf=()=>state.days===14&&daily?.through>=W.shift(today(),-2)&&daily.through<=today()?daily.through:today();
  const bounds=(list,n=state.days)=>W.period(list,asOf(),n);
  const full=period=>!readerState.error&&(indexRows.length>0||!readerRemaining().some(c=>W.day(c.newest*1000)>=period.prev))&&rows().some(a=>a.day&&a.day<=period.prev);
  const small=s=>s.slice(5).replace('-','.');
  const linkRows=(items)=>items.map(a=>`<div class="entry"><time>${small(a.day)}</time><div>${article(a)}<small>${h(a.topic)}${a.event?.eventDate&&/^\d{4}-\d\d-\d\d$/.test(a.event.eventDate)?' · 活动日 '+a.event.eventDate:''}</small></div></div>`).join('');
  const reportLink=(t,list)=>list.length?bind(t,list,`${t} · ${list.length} 篇 ↗`):'';
  const sortDate=(a,b)=>b.date-a.date;
  function contrast(p){
    if(!full(p)||!p.before.length||!p.now.length)return '';
    const deltas=W.topics.map(t=>[t,by(p.now,t),by(p.before,t)]).filter(([,a,b])=>a.length!==b.length);
    deltas.sort((a,b)=>Math.abs(b[1].length-b[2].length)-Math.abs(a[1].length-a[2].length));
    const row=deltas[0];
    if(!row)return '';
    const [topic,now,before]=row;
    const sample=(now[0]||before[0]);
    return `<p>按标题归类，篇数变化最大的是「${topic}」，从 ${before.length} 篇到 ${now.length} 篇。${now.length?'本期':'上期'}可看《${h(sample.title)}》。</p>`;
  }
  function accountTools(){
    const options=feeds().filter(f=>state.scope==='全部账号'||kind(f.name)===state.scope);
    if(!options.some(f=>f.name===state.account))state.account='所有公众号';
    return `<div class="wtools"><div class="wtabs">${['招聘号','技术号','文化号','全部账号'].map(t=>btn('scope',t,`data-value="${t}" aria-pressed="${t===state.scope}"`)).join('')}</div>
    ${options.length>1?select('account',['所有公众号',...options.map(f=>f.name)],state.account,'选择公众号'):''}</div>`;
  }
  const metrics=(items,prev,p)=>`<div class="acct-count">${bind('本期发文',items,items.length+' 篇')} <small>${full(p)?'上期 '+prev.length+' 篇':'上期样本不全'}</small></div>`;
  const history=()=>readerState.error?h(readerState.error)+' '+btn('history','重试'):readerState.loading?'正在读取历史…':readerRemaining().length?btn('history','载入全部历史 →'):'已读取全部已收录记录';
  const notice=()=>indexRows.length?'按北京发文日统计 · 同号同日同标题去重 · 未收录不代表未发布':history();
  function logo(co){return `<img class="brand-mark" src="assets/company-logos/${companyLogoFiles[co]}.jpg" alt="">`}
  function side(){
    const scope=official(),rec=scope.filter(x=>kind(x.authorName)==='招聘号');
    const p=bounds(rec),d=daily?.companies?.[curCompany],end=asOf();
    const linked=new Set(d?.evidence||d?.ids||[]);
    const refs=scope.filter(a=>a.ids.some(id=>linked.has(id)));
    const use=d&&state.days===14&&refs.length&&end===daily.through;
    const split=groups(p.now);
    const counts=feeds().map(f=>{
      const q=bounds(scope.filter(a=>a.sourceId===f.id));
      return `<div class="frow"><span>${h(f.name)}</span>${bind(f.name+' · 本期',q.now,q.now.length+' 篇')}${full(p)?bind(f.name+' · 上期',q.before,q.before.length+' 篇'):'–'}</div>`
    }).join('');
    const examples=scope.filter(a=>a.day>=p.start&&a.day<=end&&a.event).slice(0,3);
    const pieces=split.map(([t,arr])=>t+' '+arr.length+' 篇').join('、');
    const prev=groups(p.before).map(([t,arr])=>t+' '+arr.length+' 篇').join('、');
    return `<header><h2>${logo(curCompany)}${h(curCompany)}观察</h2>${narrow.matches?'':btn('fold','收起 ›')}</header>
    <header>${ranges()}<small>${small(p.start)} — ${small(end)}</small></header>
    <div class="reading-note"><small>招聘号 · 本期 ${p.now.length} 篇 ${full(p)?' / 上期 '+p.before.length+' 篇':''}</small>
    ${use?`<h3>${h(d.summary)}</h3><p>${h(d.change||'')}</p>${d.takeaway?`<div class="idea"><b>快手可以试试</b><p>${h(d.takeaway)}</p></div>`:''}<header><small>解读截至 ${end}</small>${reportLink('查看依据',refs)}</header>`:
      `<p>本期${pieces||'未收录发文'}。${full(p)?'上期'+(prev||'未收录发文')+'。':'上期样本不全。'}</p>${contrast(p)}${reportLink('两期原文',[...p.now,...p.before])}`}</div>
    <h3>各账号发文</h3><div class="frow"><small>公众号</small><small>本期</small><small>上期</small></div>${counts}
    <p class="caption">上期 ${small(p.prev)} — ${small(W.shift(p.start,-1))} · 点击篇数查看</p>
    ${examples.length?'<h3>近期发布</h3>':''}${examples.map(a=>bind('近期发布',[a],`<small>${small(a.day)}</small> ${h(a.event.title)}`,'data-wide')).join('')}
    ${btn('calendar','查看逐月发文 →')}`;
  }
  function comparison(){
    actions=[];
    const controls=accountTools(),chosen=activeFeeds(),scope=official(),p=bounds(scope);
    const cards=chosen.map(f=>{
      const now=p.now.filter(a=>a.sourceId===f.id),prev=p.before.filter(a=>a.sourceId===f.id);
      const topics=groups([...now,...prev]).map(([t])=>{
        const a=by(now,t),b=by(prev,t);
        return `<div class="frow"><span>${t}</span>${bind(f.name+' · '+t,a,a.length+' 篇')}${full(p)?bind(f.name+' · 上期'+t,b,b.length+' 篇'):'–'}</div>`
      }).join('');
      const note=daily?.companies?.[f.company];
      const examples=now.length?now:prev;
      const angles=W.angles.map(([t,r])=>{const hits=now.filter(a=>r.test(a.title));return hits.length?bind(f.name+' · '+t,hits,t+' '+hits.length,'data-case'):''}).join('');
      return `<section class="acct"><header><h3>${logo(f.company)}${h(f.name)}</h3>${metrics(now,prev,p)}</header>
      ${kind(f.name)==='招聘号'&&state.days===14&&note&&daily.through===asOf()?`<p class="judgment">${h(note.summary)}</p><details><summary>展开两期对照与选题建议</summary><p>${h(note.change||'')}</p><p>${h(note.takeaway||'')}</p>${reportLink('对照原文',scope.filter(a=>a.ids.some(id=>(note.evidence||note.ids)?.includes(id))))}</details>`:''}
      ${kind(f.name)==='招聘号'&&state.days===14&&note&&daily.through===asOf()?'':contrast({...p,now,before:prev})}
      ${topics?`<div class="frow"><small>选题</small><small>本期</small><small>上期</small></div>${topics}`:'<p>这两期未收录该号发文。</p>'}
      ${angles?`<div class="angles"><small>标题切口</small>${angles}</div>`:''}
      ${examples.length?`<div class="sample"><small>${now.length?'本期选读':'上期回看'}</small>${linkRows(examples.slice(0,2))}</div>`:''}
      ${btn('account-calendar','查看该号发文记录 →',`data-source="${h(f.name)}"`)}</section>`
    }).join('');
    chart.innerHTML=`<div class="wboard"><header><h2>公众号内容对照</h2>${ranges()}</header>${controls}
      <p>本期 ${small(p.start)} — ${small(asOf())}　上期 ${small(p.prev)} — ${small(W.shift(p.start,-1))}　·　${chosen.length} 个账号</p>
      <div class="accounts">${cards||'<p>这家公司没有匹配的监测账号，可切换至全部账号。</p>'}</div><footer>${notice()}</footer></div>`;
  }
  function calendar(){
    actions=[];
    const controls=accountTools(),chosen=activeFeeds(),ids=new Set(chosen.map(f=>f.id));
    const all=official().filter(a=>ids.has(a.sourceId));
    const years=[...new Set([today().slice(0,4),...all.map(a=>a.day.slice(0,4))])].sort().reverse();
    const months=Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0'));
    const list=all.filter(a=>a.day.startsWith(state.year)&&(state.topic==='全部'||a.topic===state.topic));
    const monthly=m=>list.filter(a=>a.day.slice(5,7)===m);
    function blocks(items){
      return chosen.map(f=>{
        const articles=items.filter(a=>a.sourceId===f.id);
        if(!articles.length)return '';
        return `<section class="log"><header><h3>${logo(f.company)}${h(f.name)}</h3><small>${articles.length} 篇</small></header>${linkRows(articles)}</section>`
      }).join('');
    }
    let body='';
    if(state.view==='全年'){
      body=months.slice().reverse().map(m=>{
        const a=monthly(m);
        return !a.length?'':`<details class="wfold" ${state.month===m?'open':''}><summary>${Number(m)} 月　<small>${a.length} 篇 · ${new Set(a.map(x=>x.sourceId)).size} 个账号</small></summary>${blocks(a)}</details>`;
      }).join('');
    }else if(state.view==='按月'){
      const items=monthly(state.month);
      body=`<div class="months">${months.map(m=>btn('month',Number(m)+' 月 <small>'+monthly(m).length+' 篇</small>',`data-month="${m}" aria-pressed="${m===state.month}"`)).join('')}</div>
        <h3>${state.year} 年 ${Number(state.month)} 月 · ${items.length} 篇</h3>${blocks(items)||'<p>这个月未收录匹配内容，可选择其他月份或账号。</p>'}`;
    }else{
      body=W.projects.map(([name,r])=>{
        const items=list.filter(a=>r.test(a.title));
        return !items.length?'':`<details class="wfold"><summary>${h(name)}　<small>${items.length} 篇</small></summary>${blocks(items)}</details>`
      }).join('');
    }
    cal.innerHTML=`<div class="wboard"><header><h2>传播日历</h2><div class="wtabs">${['按月','全年','专题'].map(v=>btn('mode',v,`data-mode="${v}" aria-pressed="${v===state.view}"`)).join('')}</div></header>
      ${controls}<div class="wtools">${select('year',years,state.year,'年份')}${select('topic',['全部',...W.topics],state.topic,'选题')}<small>按公众号分列 · 点击标题阅读原文</small></div>
      ${body||'<p>暂无匹配记录，请切换账号或年份。</p>'}<footer>${notice()}</footer></div>`;
  }
  async function readIndex(){
    if(indexRows.length)return;
    if(!pendingIndex)pendingIndex=readerJSON(base+'/accounts.json').then(d=>{
      indexRows=W.dedup(d.rows.map(([sourceId,id,time,title,url])=>({
        id,sourceId,title,url,indexOnly:true,date:new Date(time),company:d.feeds[sourceId][0],authorName:d.feeds[sourceId][1],sourceKind:'official'
      })).filter(a=>W.day(a.date)));
      dataRef=null;
    }).catch(()=>{pendingIndex=null});
    await pendingIndex;
  }
  async function fillHistory(){
    if(!usingSnapshot)return;
    await ensureReaderStarted();
    await readIndex();if(indexRows.length){render();return}
    if(readerState.loading||!readerRemaining().length)return;
    if(curView!=='calendar'&&state.days!==30)return;
    const chunks=readerRemaining().filter(c=>curView==='calendar'||W.day(c.newest*1000)>=W.shift(today(),-59));
    if(!chunks.length)return;
    readerState.loading=true;
    try{await readPages(chunks,readerState.epoch)}
    catch{readerState.error='部分历史读取失败'}
    finally{readerState.loading=false;render()}
  }
  const oldRender=render,oldSwitch=switchView;
  render=()=>{
    const special=curView==='calendar'||curView==='charts';
    document.body.classList.toggle('wdash',special);
    if(special){syncWorkspace();if(curView==='calendar')calendar();else comparison()}
    else oldRender();
  };
  switchView=v=>{
    if(v==='brief'&&curView!=='brief'){state.focus=null;curPage=1}
    if(['charts','calendar'].includes(v)&&curCompany==='行业资讯')curCompany='all';
    if(v==='calendar'){
      workspace.scroll[curView]=window.scrollY;curView=v;
      document.body.classList.remove('weekly-view');
      document.querySelectorAll('.topbar-tab').forEach(t=>{t.classList.toggle('active',t===tab);t.setAttribute('aria-pressed',String(t===tab))});
      document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p===cal));
      render();window.scrollTo(0,0);fillHistory();
    }else{oldSwitch(v);if(v==='charts')fillHistory()}
  };
  document.addEventListener('change',e=>{
    const k=e.target.dataset.wField;if(!k)return;
    state[k]=k==='days'?Number(e.target.value.match(/\d+/)[0]):e.target.value;
    state.focus=null;render();if(k==='days')fillHistory();
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-w]');if(!b)return;
    switch(b.dataset.w){
      case 'close':popup.close();break;
      case 'abstract':b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'));break;
      case 'cover':{const img=b.querySelector('img');show(img.alt,`<img referrerpolicy="no-referrer" src="${safeHref(img.dataset.original||img.src)}" data-backup="${safeHref(img.src)}" alt="原图">`,'lightbox');break}
      case 'list':inspect(actions[b.dataset.i]);break;
      case 'clear':state.focus=null;curPage=1;render();break;
      case 'fold':state.fold=true;renderBrief();break;
      case 'side':state.fold=false;if(narrow.matches)show(curCompany,`<div class="wside">${side()}</div>`,'sheet');else renderBrief();break;
      case 'calendar':if(popup.open)popup.close();Object.assign(state,{scope:'招聘号',account:'所有公众号',topic:'全部',view:'按月',month:asOf().slice(5,7),year:asOf().slice(0,4)});switchView('calendar');break;
      case 'scope':state.scope=b.dataset.value;state.account='所有公众号';render();break;
      case 'account-calendar':{
        state.account=b.dataset.source;state.view='按月';state.topic='全部';
        const latest=official().filter(a=>a.authorName===state.account).sort(sortDate)[0]?.day||today();
        state.year=latest.slice(0,4);state.month=latest.slice(5,7);
        switchView('calendar');break;
      }
      case 'mode':state.view=b.dataset.mode;calendar();break;
      case 'month':state.view='按月';state.month=b.dataset.month;calendar();break;
      case 'history':loadReaderHistory(true).then(()=>render());break;
    }
  });
  // Do not start full-size downloads while the small mapping file is in flight.
  function resolveCovers(map){
    covers=map||{};
    for(const img of document.querySelectorAll('.wpic img[data-wait]')){
      const key=img.dataset.wait.split(',').map(id=>covers[id]).find(name=>/^[0-9a-f]{24}\.webp$/.test(name));
      img.src=key?base+'/'+key:img.dataset.original;
      delete img.dataset.wait;
    }
  }
  const fallback=setTimeout(()=>resolveCovers({}),1200);
  readerJSON(base+'/covers.json').then(resolveCovers,()=>resolveCovers({})).finally(()=>clearTimeout(fallback));
  update('watch-seed.json');update(dailyURL);
  setInterval(()=>{if(!document.hidden)update(dailyURL)},600000);
})();
