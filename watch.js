(() => {
  const switchURL=new URL(location.href),classic=switchURL.searchParams.get('classic')==='1';
  if(classic)switchURL.searchParams.delete('classic');else switchURL.searchParams.set('classic','1');
  const version=document.createElement('a');
  version.href=switchURL.href;version.className='quiet-button';version.textContent=classic?'返回新版':'切回原版';
  settingsBox.append(version);
  if(classic)return;
  window.watchEdition=true;
  const css=document.createElement('link');css.rel='stylesheet';css.href='watch.css';document.head.append(css);
  const W=WatchCore,$=id=>document.getElementById(id),h=safeText,companies=Object.keys(companyLogoFiles);
  const brief=$('panel-brief'),grid=$('brief-grid'),chart=$('panel-charts');
  const today=()=>W.day(new Date()),short=s=>s.slice(5).replace('-','.');
  const state={days:14,fold:false,focus:null,mode:'标准',year:today().slice(0,4),month:today().slice(5,7),topic:'全部',view:'年度'};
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
    cache=allArticles.map(a=>{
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
  const compare=()=>W.period(official(),today(),state.days);
  const complete=p=>!readerState.error&&!readerRemaining().some(c=>W.day(c.newest*1000)>=p.prev)&&rows().some(a=>a.day&&a.day<=p.prev);
  const groups=list=>W.topics.map(k=>[k,by(list,k)]).filter(([,a])=>a.length).sort((a,b)=>b[1].length-a[1].length);
  getFiltered=()=>{
    const period=workspace.period;
    const start=period==='week'?W.shift(today(),-((new Date(today()).getUTCDay()+6)%7)):W.shift(today(),1-(+period||1));
    return rows().filter(a=>{
      if(state.focus)return state.focus.ids.has(a.id);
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
  switchCompany=c=>{clear();curCompany=c;state.fold=false;render()};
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
  const cover=a=>a.image&&/^https:\/\//i.test(a.image)?`<button class="wpic" data-w="cover" aria-label="预览封面"><img loading="lazy" referrerpolicy="no-referrer" src="${safeHref(a.image)}" alt="${h(a.title)}"></button>`:'';
  document.addEventListener('error',e=>{if(e.target.matches?.('.wpic img'))e.target.parentElement.remove()},true);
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
    grid.innerHTML=timelineHTML(grouped.slice(0,size));$('timeline-more').hidden=grouped.length<=size;
    const count=$('timeline-count');count.className='monitor-meta';
    count.innerHTML=`<strong>${grouped.length} 条动态${list.length!==grouped.length?` · ${list.length} 篇`:''}</strong>${state.focus?btn('clear',h(state.focus.label)+' ×'):''}<span>${readingLoadedAt?'更新于 '+rssTime(+readingLoadedAt/1000):'读取中…'}</span>${company&&!split?btn('side','公司观察 ↗'):''}`;
    if(split)rail.innerHTML=side();
    if(popup.open&&popup.classList.contains('sheet')&&company)popup.querySelector('.wside').innerHTML=side();
  };
  narrow.onchange=()=>{if(popup.open&&popup.classList.contains('sheet'))popup.close();if(curView==='brief')renderBrief()};
  function side(){
    const p=compare(),list=p.now,counts=groups(list),delta=list.length-p.before.length;
    const d=daily?.companies?.[curCompany],end=daily?.through||daily?.asOf?.slice(0,10);
    const refs=Array.isArray(d?.ids)?official().filter(a=>a.ids.some(id=>d.ids.includes(id))):[];
    const use=d&&state.days===14&&refs.length&&end>=W.shift(today(),-2)&&end<=today();
    const multi=W.cluster(list).filter(a=>a.more.length);
    const sources=[...new Set(list.map(a=>a.authorName))];
    const events=list.filter(a=>a.event||a.topic!=='技术品牌'&&a.topic!=='其他').slice(0,3);
    return `<header><h2>${h(curCompany)}观察</h2>${narrow.matches?'':btn('fold','收起 ›')}</header>
    <header>${ranges()}<small>${short(p.start)} — ${short(today())}</small></header>
    <header>${bind('官方发文',list,`<strong>${list.length}</strong> 篇官方发文`)}<small>${complete(p)?'较前期 '+(delta>0?'+':'')+delta+' 篇':'前期样本不全'}</small></header>
    ${use?`<p>${h(d.summary)} ${h(d.change||'')}</p><header><small>解读截至 ${h(end)}</small>${bind('解读依据',refs,'查看依据 ↗')}</header>`:`<p>${list.length?'收录 '+sources.length+' 个账号的发布，'+counts.slice(0,3).map(([t,a])=>t+' '+a.length+' 篇').join('、')+'。':'所选时段暂无官方发文。'}</p>`}
    ${multi.map(a=>bind('跨账号联动',[a,...a.more],`<b>${1+a.more.length} 个账号联动</b>　${h(a.title)} ↗`,'data-feature')).join('')}
    <h3>传播重点</h3>${counts.map(([k,a])=>bind(k,a,`<span>${k}</span><i style="--amount:${a.length/list.length*100}%"></i><b>${a.length}</b>`,'data-bar')).join('')}
    <details><summary>账号分布 · ${sources.length}</summary>${sources.map(n=>{const items=list.filter(a=>a.authorName===n);return bind(n,items,h(n)+' · '+items.length,'data-wide')}).join('')}</details>
    <h3>近期发布</h3>${events.map(a=>bind('近期发布',[a],`<small>${short(a.day)}</small> ${h(a.event?.title||a.title)}`,'data-wide')).join('')}
    ${btn('calendar','查看传播日历 →')}`;
  }
  const history=()=>readerState.error?h(readerState.error)+' '+btn('history','重试'):readerState.loading?'正在读取历史…':readerRemaining().length?btn('history','载入全部历史 →'):'已读取全部已收录记录';
  function comparison(){
    actions=[];
    const p=compare(),now=p.now,prev=p.before,ok=complete(p);
    const matrix=names().map(co=>{
      const items=now.filter(a=>a.company===co);
      return `<tr><th>${co}</th>${W.topics.map(t=>{
        const ls=by(items,t),ratio=items.length?Math.round(100*ls.length/items.length):0;
        return `<td style="--heat:${ratio/115}">${bind(co+' · '+t,ls,`${ls.length} <small>${ratio}%</small>`)}</td>`
      }).join('')}<td>${bind(co,items,items.length)}</td></tr>`
    }).join('');
    const changes=names().map(co=>{
      const a=now.filter(x=>x.company===co),b=prev.filter(x=>x.company===co);
      const ranked=W.topics.map(t=>({t,d:by(a,t).length-by(b,t).length})).sort((x,y)=>Math.abs(y.d)-Math.abs(x.d));
      const {t,d}=ranked[0];
      return `<div><b>${co}</b><p>${ok?`${bind(co+' · 前期',b,b.length+' 篇')} → ${bind(co+' · 本期',a,a.length+' 篇')}`:a.length+' 篇'}</p><small>${!ok?'前期覆盖不全':Math.min(a.length,b.length)<5?'样本较少，仅列数量':Math.abs(d)<2?'各类变化不足 2 篇':bind(co+' · '+t+' · 两期',by([...a,...b],t),t+' '+(d>0?'+':'')+d+' 篇')} </small></div>`
    }).join('');
    const cases=rules=>rules.map(([label,r])=>{
      const a=now.filter(x=>r.test(x.title));return a.length?bind(label,a,h(label)+' · '+a.length+' ↗','data-case'):'';
    }).join('')||'<small>这段时间未识别到相关发布</small>';
    const multi=W.cluster(now).filter(g=>g.more.length);
    chart.innerHTML=`<div class="wboard"><header><h2>各家在讲什么</h2>${ranges()}</header>
      <p>${p.start} 至 ${today()}　·　${now.length} 篇官方发文　·　按主要选题归类，点击数字看原文</p>
      <div class="wscroll"><table><thead><tr><th>公司</th>${W.topics.map(t=>'<th>'+t+'</th>').join('')}<th>合计</th></tr></thead><tbody>${matrix}</tbody></table></div>
      <h3>与前 ${state.days} 天相比</h3><div class="wchanges">${changes}</div>
      <div class="whalves"><section><h3>标题切口</h3><p>按标题识别，同一篇可命中多种写法。</p>${cases(W.angles)}</section>
      <section><h3>项目追踪</h3><p>点击项目，按发布时间回看相关内容。</p>${cases(W.projects)}</section></div>
      ${multi.length?'<h3>跨账号联动</h3>'+multi.map(a=>bind(a.company+' · 联动',[a,...a.more],h(a.title)+' · '+(1+a.more.length)+' 篇 ↗','data-wide')).join(''):''}
      <footer>${history()}</footer></div>`;
  }
  function calendar(){
    actions=[];
    const all=official(),years=[...new Set([today().slice(0,4),...all.map(a=>a.day.slice(0,4))])].sort().reverse();
    const months=Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0'));
    const list=all.filter(a=>a.day.startsWith(state.year)&&(state.topic==='全部'||a.topic===state.topic));
    let body='';
    if(state.view==='年度'){
      const table=names().map(c=>{
        const items=list.filter(a=>a.company===c);
        const cells=months.map(m=>{
          const arr=items.filter(a=>a.day.slice(5,7)===m);
          const main=arr.find(a=>a.event)?.event?.title||groups(arr)[0]?.[0];
          return `<td style="--heat:${Math.min(arr.length/60,.55)}">${bind(c+' · '+Number(m)+' 月',arr,`<b>${arr.length} 篇</b><small>${h(main)}</small>`)}</td>`
        });
        return `<tr><th>${c}</th>${cells.join('')}</tr>`;
      });
      body=`<div class="wscroll" id="wyear"><table><thead><tr><th>公司</th>${months.map(m=>'<th>'+btn('month',Number(m)+' 月',`data-month="${m}"`)+'</th>').join('')}</tr></thead><tbody>${table.join('')}</tbody></table></div>`;
    }else if(state.view==='月度'){
      const start=state.year+'-'+state.month+'-01',first=(new Date(start).getUTCDay()+6)%7;
      const days=new Date(Date.UTC(+state.year,+state.month,0)).getUTCDate();
      body=`<div class="wscroll"><div class="wmonth">${[...'一二三四五六日'].map(x=>'<b>周'+x+'</b>').join('')}${'<div></div>'.repeat(first)}${Array.from({length:days},(_,i)=>{
        const d=W.shift(start,i),items=list.filter(a=>a.day===d);
        return `<div class="${today()===d?'current':''}"><small>${i+1}</small>${items.slice(0,2).map(a=>bind(d,[a],h(a.company+' · '+(a.event?.title||a.title)),'data-event')).join('')}${items.length>2?bind(d,items,'全部 '+items.length+' 篇'):''}</div>`
      }).join('')}</div></div>`;
    }else{
      body=W.projects.map(([name,r])=>{
        const items=list.filter(a=>r.test(a.title));
        if(!items.length)return '';
        return `<section><h3>${h(name)}</h3>${names().map(c=>{
          const a=items.filter(x=>x.company===c);
          return a.length?bind(c+' · '+name,a,`<b>${c}</b>　${short(a.at(-1).day)} 至 ${short(a[0].day)}　·　${a.length} 篇 ↗`,'data-wide'):'';
        }).join('')}</section>`;
      }).join('')||'<p>当前范围暂未识别到项目。</p>';
    }
    cal.innerHTML=`<div class="wboard"><header><h2>传播日历</h2><div class="wtabs">${['年度','月度','专题'].map(v=>btn('mode',v,`data-mode="${v}" aria-pressed="${v===state.view}"`)).join('')}</div></header>
      <div class="wtools">${select('year',years,state.year,'年份')}${state.view==='月度'?select('month',months,state.month,'月份'):''}${select('topic',['全部',...W.topics],state.topic,'选题')}<small>按发文日排列 · ${list.length} 篇年度记录 · 空白表示暂无收录</small></div>
      ${body}<footer>${history()}　·　活动日期仅在有明确来源时单列</footer></div>`;
    const scroll=$('wyear');if(scroll)scroll.scrollLeft=scroll.scrollWidth;
  }
  async function fillHistory(){
    if(!usingSnapshot)return;
    await ensureReaderStarted();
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
      case 'cover':{const img=b.querySelector('img');show(img.alt,`<img referrerpolicy="no-referrer" src="${safeHref(img.src)}" alt="原图">`,'lightbox');break}
      case 'list':inspect(actions[b.dataset.i]);break;
      case 'clear':state.focus=null;curPage=1;render();break;
      case 'fold':state.fold=true;renderBrief();break;
      case 'side':state.fold=false;if(narrow.matches)show(curCompany,`<div class="wside">${side()}</div>`,'sheet');else renderBrief();break;
      case 'calendar':if(popup.open)popup.close();switchView('calendar');break;
      case 'mode':state.view=b.dataset.mode;calendar();break;
      case 'month':state.view='月度';state.month=b.dataset.month;calendar();break;
      case 'history':loadReaderHistory(true).then(()=>render());break;
    }
  });
  update('watch-seed.json');update(dailyURL);
  setInterval(()=>{if(!document.hidden)update(dailyURL)},600000);
})();
