import { fetchGridText, gridFreshness, loadGridSnapshot, madridDay, parseOmie } from '../../src/lib/grid-live-ree.js';

const TTL_MS=120_000;
const PRICE_TTL_MS=60*60_000;
// Fixed cache keys, same origin. No arbitrary request URL, user data or secrets.
const CACHE_ORIGIN='https://datacenters.m19182.dev';
const SNAPSHOT_KEY=CACHE_ORIGIN+'/api/grid-live-ree/_cache/v1';
let inFlight=null;

function output(snapshot) {
  return Response.json(snapshot,{
    headers:{'Cache-Control':'public, max-age=60, must-revalidate','X-Content-Type-Options':'nosniff'},
  });
}
async function cached(cache,key) {
  try {return await cache?.match(key);} catch {return undefined;}
}
async function save(cache,key,response) {
  try {await cache?.put(key,response);} catch {/* cache is optional */}
}
async function priorAsset(env) {
  try {
    const response=await env?.ASSETS?.fetch(CACHE_ORIGIN+'/datos/grid-live-ree.json');
    if (response?.ok) return await response.json();
  } catch {/* optional fallback */}
  return null;
}
async function readSource(cache,kind,day) {
  if (kind!=='price') return fetchGridText(kind,day);
  const key=CACHE_ORIGIN+'/api/grid-live-ree/_cache/price/'+day;
  const hit=await cached(cache,key);
  const stamp=Number(hit?.headers.get('x-grid-retrieved'));
  if (hit && Number.isFinite(stamp) && Date.now()-stamp<PRICE_TTL_MS) return {text:await hit.text(),retrievedAt:new Date(stamp).toISOString()};
  const raw=await fetchGridText(kind,day);
  // Don't prolong upstream HTML/error bodies; parser validates before cache.
  const now=Date.now();
  if (madridDay(now)===day) {
    parseOmie(raw,day,now);
    await save(cache,key,new Response(raw,{headers:{'Cache-Control':'public, max-age=3600','x-grid-retrieved':String(now)}}));
  }
  return {text:raw,retrievedAt:new Date(now).toISOString()};
}
export async function serveGridLive(request,env,cache=globalThis.caches?.default) {
  const url=new URL(request.url);
  if (request.method!=='GET') return new Response('Method not allowed',{status:405,headers:{Allow:'GET'}});
  if (url.search) return new Response('Query parameters not supported',{status:400});
  const now=Date.now();
  let previous=null;
  try {const hit=await cached(cache,SNAPSHOT_KEY); if(hit) previous=await hit.json();} catch {/* invalid cache */}
  const age=now-Date.parse(previous?.retrievedAt);
  if(previous?.schemaVersion===1 && previous?.scope==='national' && age>=0 && age<TTL_MS) {
    const fresh=gridFreshness(previous,now);
    // Quarter-hour price expiry triggers re-selection via the cached daily file.
    if (Math.floor(now/900_000)===Math.floor(Date.parse(previous.retrievedAt)/900_000) || fresh.price?.status==='fresh') return output(fresh);
  }
  if(!inFlight) {
    inFlight=(async()=>{
      const snapshot=await loadGridSnapshot({now,read:(kind,day)=>readSource(cache,kind,day),
        previous:previous??await priorAsset(env)});
      // Cache last known data for bounded stale fallback; freshness is always
      // recomputed from measurement or clearing-period timestamp.
      await save(cache,SNAPSHOT_KEY,Response.json(snapshot,{headers:{'Cache-Control':'public, max-age=86400'}}));
      return snapshot;
    })().finally(()=>{inFlight=null;});
  }
  return output(gridFreshness(await inFlight,Date.now()));
}
export const onRequest = ({request,env}) => serveGridLive(request,env);
