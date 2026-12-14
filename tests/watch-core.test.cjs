const test=require('node:test');
const assert=require('node:assert/strict');
const w=require('../watch-core.js');
const seed=require('../watch-seed.json');
const a={id:'1',sourceId:'a',date:new Date('2026-12-03T16:10:00Z'),title:'投身 AGI 浪潮，字节跳动的探索与思考',brands:['字节跳动'],official:true};
test('Beijing midnight and adjacent windows',()=>{
  assert.equal(w.day(a.date),'2026-12-04');
  const p=w.period(['2026-11-16','2026-11-17','2026-11-30','2026-12-01','2026-12-14','2026-12-15'].map(day=>({day})),'2026-12-14',14);
  assert.deepEqual(p.now.map(x=>x.day),['2026-12-01','2026-12-14']);
  assert.deepEqual(p.before.map(x=>x.day),['2026-11-17','2026-11-30']);
});
test('source aliases retained and cross-account stories clustered without deleting posts',()=>{
  const d=w.dedup([a,{...a,id:'2',image:'cover'},{...a,id:'3',sourceId:'b'}]);
  assert.deepEqual(d[0].ids,['1','2']);assert.equal(d[0].image,'cover');assert.equal(d.length,2);
  assert.equal(w.cluster(d)[0].more.length,1);
  assert.equal(w.cluster([a,{...a,date:new Date('2026-11-30')}]).length,2);
});
test('recruiting content separated from employee stories',()=>{
  assert.equal(w.classify({title:'从造机器人的少年说起，这群年轻人为什么选择 Accio？'}),'员工故事');
  assert.equal(w.classify({title:'盒马星管培生招聘正式启动！'}),'招聘招募');
  assert.equal(w.relevant({title:'字节腾讯都在抢的百亿美元生意'}),false);
  assert.equal(w.relevant({title:'字节AI办公新政落地'}),true);
});
test('every calendar event points to an observation source',()=>{
  for(const e of seed.events)assert(seed.companies[e.company].ids.includes(e.id));
});

test('recruiting accounts publish events, guidance and technical stories separately',()=>{
 for(const [title,t] of [['AI产品同学看过来！字节校园开放麦报名启动','校园活动'],['一篇笔记读懂字节跳动采购岗！','求职指导'],[a.title,'技术品牌'],['校招岗位热招','招聘招募']]){
   assert.equal(w.classify({authorName:'字节跳动招聘',title}),t);
 }
});
