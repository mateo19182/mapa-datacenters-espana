import {test} from 'node:test';
import assert from 'node:assert/strict';
import { fetchGridText, gridFreshness, loadGridSnapshot, localMinute, madridDay, madridTimestamp, parseGeneration, parseOmie, parseRedataDemand, parseVisiona } from '../src/lib/grid-live-ree.js';
import { serveGridLive } from '../functions/api/grid-live-ree.js';

const now=Date.parse('2026-12-28T09:32:00Z');
const day='2026-12-28';
const genRow={ts:'2026-12-28 10:25',dem:35671,eol:9460,nuc:6795,car:0,cc:2064,hid:-1204,
  sol:15672,solFot:18360,solTer:23,bio:446,cogenResto:1157,aut:1900,
  expAnd:0,expMar:-649,expPor:-2879,expFra:0,expTot:-3528,
  impFra:1401,impPor:0,impMar:0,impAnd:58,impTot:1459,inter:-2186,
  conb:-2381,turb:1,gnhd:1178,bat:5,consBat:-12,dif:-7};
const generation='null('+JSON.stringify({valoresHorariosGeneracion:[genRow,{...genRow,ts:'2026-12-28 10:45',dem:99999}]})+');';
const demand=JSON.stringify({data:{id:'dem15'},included:[{id:'2037',type:'Real',attributes:{values:[
  {value:35672,datetime:'2026-12-28T10:20:00+01:00'},
  {value:99999,datetime:'2026-12-28T11:00:00+01:00'},
]}}]});
const market=(date=day,count=96)=>['MARGINALPDBC;',...Array.from({length:count},(_,i)=>
  date.replaceAll('-',';')+';'+(i+1)+';'+(i+10)+';'+(i-70)+';'),'*'].join('\r\n')+'\r\n';
const read=(kind)=>Promise.resolve({generation,demand,price:market()}[kind]);

test('national actual data uses disaggregated generation, no parent or future double count',()=>{
  const parsed=parseGeneration(generation,now);
  assert.equal(parsed.demand.actualMW,35671);
  assert.equal(parsed.demand.scope,'national');
  assert.equal(parsed.demand.timestamp,'2026-12-28T09:25:00.000Z');
  assert(!parsed.generation.technologies.some(t=>['sol','aut','hid','dif','inter','impTot','expTot'].includes(t.id)));
  assert.equal(parsed.generation.pumpingConsumptionMW,2381);
  assert.equal(parsed.generation.batteryConsumptionMW,12);
  assert.equal(parsed.exchanges.netImportsMW,-2069);
  assert.equal(parsed.exchanges.exportsMW,3528);
  assert.equal(parsed.exchanges.series.find(x=>x.country==='Portugal').netImportsMW,-2879);
  assert.equal(parsed.generation.technologies.find(x=>x.id==='cogenResto').renewable,null);
  assert.equal(parseGeneration(JSON.stringify({valoresHorariosGeneracion:[{ts:genRow.ts,dem:0,eol:0}]}),now).generation.pumpingConsumptionMW,null);
});
test('JSONP not executed, wrong national identifier rejected, actual future values ignored',()=>{
  assert.throws(()=>parseVisiona('alert({});'));
  assert.throws(()=>parseVisiona('null({}); evil()'));
  assert.throws(()=>parseGeneration('{"valoresHorariosGeneracion":[]}',now));
  assert.throws(()=>parseRedataDemand(demand.replace('dem15','dem16'),now));
  assert.equal(parseRedataDemand(demand,now).actualMW,35672);
});
test('OMIE file is PT then ES, accepts legitimate negative prices, no partial sheet',()=>{
  const price=parseOmie(market(),day,now);
  assert.equal(price.period,43);
  assert.equal(price.portugalEurMWh,52);
  assert.equal(price.spainEurMWh,-28);
  assert.equal(price.timestamp,'2026-12-28T09:30:00.000Z');
  assert.equal(price.endTimestamp,'2026-12-28T09:45:00.000Z');
  assert.throws(()=>parseOmie(market(day,95),day,now));
  assert.throws(()=>parseOmie(market().replace('2026;12;28;3;','2026;12;29;3;'),day,now));
  assert.throws(()=>parseOmie('<html>error</html>',day,now));
});
test('explicit local timestamp ignores punctuation and locale ordering',()=>{
  const mocked={formatToParts:()=>[
    {type:'day',value:'28'},{type:'literal',value:'/'},{type:'month',value:'12'},
    {type:'literal',value:'/'},{type:'year',value:'2026'},{type:'literal',value:', at '},
    {type:'hour',value:'10'},{type:'literal',value:'.'},{type:'minute',value:'25'},
  ]};
  assert.equal(localMinute(now,mocked),'2026-12-28 10:25');
});
test('market DST: 92/100 sequential quarter periods; ambiguous REE wall time skipped',()=>{
  assert.equal(madridTimestamp('2026-03-29 02:15'),null);
  assert.equal(madridTimestamp('2026-10-25 02:15'),null);
  assert.equal(madridDay(Date.parse('2026-06-01T22:15:00Z')),'2026-06-02');
  const spring=parseOmie(market('2026-03-29',92),'2026-03-29',Date.parse('2026-03-29T01:02Z'));
  assert.equal(spring.period,9);
  const a=parseOmie(market('2026-10-25',100),'2026-10-25',Date.parse('2026-10-25T00:02Z'));
  const b=parseOmie(market('2026-10-25',100),'2026-10-25',Date.parse('2026-10-25T01:02Z'));
  assert.equal(a.period,9);assert.equal(b.period,13);
});
test('snapshot partial/stale/offline and no false freshness after cached data',async()=>{
  const fresh=await loadGridSnapshot({now,read});
  assert.equal(fresh.status,'fresh');
  assert.deepEqual(fresh.sourceHealth,{generation:'ok',demand:'ok',price:'ok'});
  assert.equal(fresh.demand.actualMW,35671);
  assert.equal(gridFreshness(fresh,now+15*60_000).price.status,'stale');
  const offline=async()=>{throw Error('offline')};
  assert.equal((await loadGridSnapshot({now,read:offline})).status,'unavailable');
  const old=await loadGridSnapshot({now:now+60*60_000,read:offline,previous:fresh});
  assert.equal(old.status,'stale');
  assert.deepEqual(old.sourceHealth,{generation:'invalid',demand:'invalid',price:'invalid'});
  assert.equal(old.demand.retrievedAt,fresh.demand.retrievedAt);
  const partial=await loadGridSnapshot({now,read:async kind=>kind==='generation'?Promise.reject(Error('offline')):read(kind)});
  assert.equal(partial.status,'partial');assert.equal(partial.demand.actualMW,35672);
  assert.equal(partial.generation,null);
});
test('fixed source URLs, request size/time limit and unsupported input',async()=>{
  let url,opts;
  const fetcher=async(u,o)=>{url=u;opts=o;return new Response('ok');};
  assert.equal(await fetchGridText('generation',day,fetcher),'ok');
  // Simulate older Cloudflare compatibility dates, where redirect:error
  // rejects before sending a request. Manual still rejects all redirects.
  let attempts=0;
  await assert.rejects(fetchGridText('price',day,async(u,o)=>{
    attempts++;assert.equal(o.redirect,'manual');
    return Response.redirect('https://untrusted.invalid',302);
  }),/redirect/);
  assert.equal(attempts,1);
  assert.match(url,/^https:\/\/demanda\.ree\.es\/.*curva=NACIONALAU$/);
  assert.equal(opts.redirect,'manual');assert(opts.signal instanceof AbortSignal);
  await assert.rejects(fetchGridText('https://untrusted.invalid',day,fetcher));
  await assert.rejects(fetchGridText('price','2026-12-28&x=y',fetcher));
  await assert.rejects(fetchGridText('price',day,async()=>new Response('x'.repeat(513*1024))));
  await assert.rejects(fetchGridText('price',day,async()=>new Response('x',{status:503})));
});
test('Pages request rejects mutating methods/query and serves same-origin cached JSON',async()=>{
  const endpoint='https://datacenters.m19182.dev/api/grid-live-ree';
  const base=await loadGridSnapshot({now,read});
  const fixture={...base,retrievedAt:new Date().toISOString()};
  const cache={match:async()=>Response.json(fixture)};
  assert.equal((await serveGridLive(new Request(endpoint,{method:'POST'}),{},cache)).status,405);
  assert.equal((await serveGridLive(new Request(endpoint+'?url=https://bad.invalid'),{},cache)).status,400);
  const response=await serveGridLive(new Request(endpoint),{},cache);
  assert.equal(response.status,200);
  assert.equal((await response.json()).scope,'national');
});
