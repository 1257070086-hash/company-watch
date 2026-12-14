// Data rules. Dates always refer to Beijing, regardless of browser time zone.
const WatchCore = (() => {
  const day = d=>d&&Number.isFinite(+d)?new Date(+d+28800000).toISOString().slice(0,10):'';
  const shift=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
  const rules=[
    ['求职指导',/面试攻略|求职|简历|岗位解读|[读看]懂.{1,15}岗|笔试指南/],
    ['员工故事',/校招生的「作品」|05后同事|工位|这群年轻人|同学.{0,10}选择|为什么选择|那年今日|收到.{1,12}offer|实习日记|的一天|专访|入职.{0,6}年|成长故事|工作日常/i],
    ['校园活动',/青草计划|快闪|校园招聘宣讲|格造社|校企|高校|大学生|校园开放麦|校园大使|挑战赛|创造力大赛|训练营|实战营|奖学金|校园行|开放日|宣讲|共育|夏令营|冬令营|黑客松/],
    ['组织动态',/晋升|组织调整|任命|调薪|管理层|职级|福利政策|办公新政/],
    ['招聘招募',/热招|校招|招聘|春招|秋招|实习|社招|应届|内推|招募|管培生|加入我们|加入.{1,10}团队|offer/i],
    ['企业文化',/周年|创业|员工|职场|工牌|同事|年会|公益|团建|志愿者/],
    ['技术品牌',/论文|技术|工程|开源|算法|研发|代码|云原生|数据|编程|模型|AI|智能|AGI|架构|Agent/i]
  ];
  const topics=rules.map(r=>r[0]).concat('其他');
  const relevant=a=>/招聘|人才|校招|校园|实习|高管|离职|团队|员工|人事|研发|程序员|年终奖|工程师|部门|组织|薪酬|职级|面试|裁员|科学家|升职|任命|新政|开源|福利|涨薪|挑战赛|年会|办公|架构调整|奖学金|入职/.test(a.title);
  function classify(a){
    const name=a.authorName||'';
    return rules.find(([,r])=>r.test(a.title))?.[0] ||
      (/技术|Seed|Tech/i.test(name)?'技术品牌':/文化|范儿|小红书人/.test(name)?'企业文化':'其他');
  }
  function dedup(items){
    const seen=new Map();
    for(const a of items){
      const k=[a.sourceId,day(a.date),a.title.trim().toLowerCase().replace(/\s+/g,' ')].join('|');
      const b=seen.get(k);
      if(!b){seen.set(k,{...a,ids:[...(a.ids||[a.id])]});continue}
      b.ids=[...new Set([...b.ids,...(a.ids||[a.id])])];
      if(!b.image)b.image=a.image;
      if(!b.summary&&a.summary){b.summary=a.summary;b.summaryMeta=a.summaryMeta}
    }
    return [...seen.values()];
  }
  const norm=s=>s.toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'');
  const pairs=s=>new Set(Array.from({length:s.length-1},(_,i)=>s.slice(i,i+2)));
  function similar(a,b){
    const x=norm(a.title),y=norm(b.title);
    if(x===y)return x.length>3;
    if((a.official&&b.official)||Math.min(x.length,y.length)<12||String(x.match(/\d+/g))!==String(y.match(/\d+/g)))return false;
    const X=pairs(x),Y=pairs(y);
    return 2*[...X].filter(s=>Y.has(s)).length/(X.size+Y.size)>.78;
  }
  function cluster(items){
    const groups=[],buckets=new Map();
    for(const a of items){
      const key=a.brands.join('/');
      const arr=(buckets.get(key)||[]).filter(b=>Math.abs(+b.date-a.date)<259200000);
      const match=key&&arr.find(b=>similar(a,b));
      if(match)match.more.push(a);
      else{const group={...a,more:[]};groups.push(group);arr.push(group)}
      if(key)buckets.set(key,arr);
    }
    return groups;
  }
  function period(items,end,n){
    const start=shift(end,1-n),prev=shift(start,-n);
    return {start,prev,now:items.filter(a=>a.day>=start&&a.day<=end),before:items.filter(a=>a.day>=prev&&a.day<start)};
  }
  const angles=[['人物与经历',/同学|实习生|年轻人|我的|的一天|工程师|专访|员工|同事|少年/],['岗位揭秘',/看懂|读懂|岗位|探访|工位|揭秘/],['疑问式标题',/[？?]/],['数字切入',/\d+\s*(万|个|亿|位|次|人|天|倍|%)/],['互动征集',/征集|投票|猜猜|评论区|来测|来晒/]];
  const projects=[['TRAE 创造力大赛',/TRAE.*(大赛|比赛|挑战赛)/i],['青草计划',/青草计划/],['格造社',/格造社/],['字节跳动奖学金',/字节.*奖学金/],['星跃实战营',/星跃实战营/],['盒马星',/盒马星/],['胖鹅来',/胖鹅来/],['Keeta',/Keeta/i],['春招',/春招|春季校园招聘/],['秋招',/秋招|秋季校园招聘/],['暑期实习',/暑期实习/],['年度回顾',/年度回顾|年度总结|年终盘点|年度报告/]];
  return {day,shift,period,topics,classify,relevant,cluster,dedup,angles,projects};
})();
if(typeof module!=='undefined')module.exports=WatchCore;
