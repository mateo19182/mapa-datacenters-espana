// Public, national system context only. No site or transmission-line inference.
const REE = 'https://demanda.ree.es/WSvisionaMovilesPeninsulaRest/resources/';
export const REE_SOURCE = 'https://www.ree.es/es/operacion/sistema-electrico/demanda-y-produccion-en-tiempo-real';
export const OMIE_SOURCE = 'https://www.omie.es/es/market-results/daily/daily-market/day-ahead-price';
const REDATA = 'https://apidatos.ree.es/es/datos/demanda/demanda-tiempo-real?';
export const REDATA_SOURCE = 'https://www.ree.es/es/datos/apidatos';
const OMIE = 'https://www.omie.es/es/file-download?parents=marginalpdbc&filename=marginalpdbc_';
const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Madrid', calendar:'gregory', numberingSystem:'latn', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
export const GRID_FRESH_MS = 20 * 60_000;
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const maxBytes = 512 * 1024;
const iso = ms => new Date(ms).toISOString();
export function localMinute(ms,format=formatter) {
  const values=Object.fromEntries(format.formatToParts(new Date(ms)).map(part=>[part.type,part.value]));
  return `${values.year}-${values.month}-${values.day} ${values.hour}:${values.minute}`;
}
export const madridDay = ms => localMinute(ms).slice(0, 10);

// Visiona wall-clock time has no offset. Skip repeated autumn DST hour rather
// than assign an unproven offset; OMIE period indexes are unambiguous separately.
export function madridTimestamp(text) {
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(text)) return null;
  const wall = Date.parse(text.replace(' ', 'T') + ':00Z');
  if (!Number.isFinite(wall)) return null;
  const candidates = [wall - 60 * MINUTE, wall - 120 * MINUTE]
    .filter(ms => localMinute(ms) === text);
  return candidates.length === 1 ? candidates[0] : null;
}

function number(value) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !/^-?\d+(?:\.\d+)?$/.test(value.trim()))) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
function power(value) {
  const n = number(value);
  return n !== null && n >= 0 ? n : null;
}
function compareTime(a, b) { return Date.parse(a.timestamp) - Date.parse(b.timestamp); }

// Official public chart currently wraps JSON in null(...);. Accept only the
// exact inert envelope, never evaluate it or execute script.
export function parseVisiona(text) {
  const clean = text.trim();
  const wrapped = /^null\(([\s\S]*)\);$/.exec(clean);
  const object = JSON.parse(wrapped ? wrapped[1] : clean);
  if (!object || typeof object !== 'object' || Array.isArray(object)) throw new Error('Invalid REE object');
  return object;
}

const technologyFields = [
  ['eol', 'Eólica', true], ['nuc', 'Nuclear', false],
  ['gf', 'Fuel/gas', false], ['car', 'Carbón', false], ['cc', 'Ciclo combinado', false],
  ['gnhd', 'Hidráulica', true], ['turb', 'Turbinación de bombeo', null],
  ['solFot', 'Solar fotovoltaica', true], ['solTer', 'Solar térmica', true],
  ['bio', 'Biocombustible', true], ['cogenResto', 'Cogeneración y residuos', null],
  ['bat', 'Descarga de baterías', null], ['vap', 'Turbina de vapor', false],
  ['die', 'Motores diésel', false], ['gas', 'Turbina de gas', false],
  ['genAux', 'Generación auxiliar', false],
];
const borders = [['Fra', 'Francia'], ['Por', 'Portugal'], ['Mar', 'Marruecos'], ['And', 'Andorra']];
const validTime = (ms, now) => ms !== null && ms <= now && ms >= now - 2 * DAY;

export function parseGeneration(text, now) {
  const rows = parseVisiona(text).valoresHorariosGeneracion;
  if (!Array.isArray(rows) || rows.length > 700) throw new Error('Invalid REE series');
  const times = rows.map(row => ({row, ms:madridTimestamp(row?.ts)}))
    .filter(({ms}) => validTime(ms, now)).sort((a,b) => b.ms - a.ms);
  const found = times.find(({row}) => power(row.dem) !== null);
  if (!found) throw new Error('REE actual data unavailable');
  const {row, ms} = found;
  const base = {timestamp:iso(ms), source:REE_SOURCE,scope:'national',retrievedAt:iso(now)};
  const demand = {...base, actualMW:power(row.dem), scheduledMW:null, forecastMW:null};
  // Use modern disaggregated fields, never sum parents sol/aut or aggregate
  // hid (includes consumption and pumping) together with gnhd/turb.
  const technologies = technologyFields.flatMap(([id,label,renewable]) => {
    const mw = power(row[id]);
    return mw === null ? [] : [{id,label,mw,renewable}];
  });
  const generation = technologies.length ? {...base, technologies,
    pumpingConsumptionMW:number(row.conb) === null ? null : power(-number(row.conb)),
    batteryConsumptionMW:number(row.consBat) === null ? null : power(-number(row.consBat)),
    note:'Tecnologías publicadas por REE; no sumar almacenamiento a generación primaria. La serie fotovoltaica puede incorporar estimaciones. No se publica un mix por centro.'} : null;
  // Imports and exports are the official gross cross-border totals. The REE
  // row also includes a net internal Balearic link; never add that to borders.
  const importsMW = power(row.impTot), exportSigned = number(row.expTot);
  const exchanges = importsMW !== null && exportSigned !== null && exportSigned <= 0 ? {
    ...base, scope:'international', importsMW, exportsMW:Math.abs(exportSigned), netImportsMW:importsMW + exportSigned,
    series:borders.flatMap(([id,country]) => {
      const importsMW = power(row['imp'+id]), signed = number(row['exp'+id]);
      return importsMW === null || signed === null || signed > 0 ? [] :
        [{country,importsMW,exportsMW:Math.abs(signed),netImportsMW:importsMW+signed}];
    }),
    note:'Importación/exportación agregada con Francia, Portugal, Marruecos y Andorra; no identifica flujos físicos por línea. Exportación mostrada como magnitud positiva.',
  } : null;
  return {demand,generation,exchanges};
}

export function parseRedataDemand(text,now) {
  const json=JSON.parse(text);
  if (json?.data?.id !== 'dem15' || !Array.isArray(json?.included)) throw new Error('Invalid REData national demand');
  const series=json.included.find(row=> row.id==='2037' && row.type==='Real')?.attributes?.values;
  if (!Array.isArray(series) || series.length>700) throw new Error('Invalid REData actual series');
  const latest=series.map(row=>({ms:Date.parse(row.datetime),mw:power(row.value)}))
    .filter(row=>Number.isFinite(row.ms)&&validTime(row.ms,now)&&row.mw!==null)
    .sort((a,b)=>b.ms-a.ms)[0];
  if (!latest) throw new Error('REData actual data unavailable');
  return {timestamp:iso(latest.ms),actualMW:latest.mw,scheduledMW:null,forecastMW:null,
    source:REDATA_SOURCE,scope:'national',retrievedAt:iso(now)};
}

function nextCalendarDay(day) {
  return iso(Date.parse(day+'T00:00:00Z')+DAY).slice(0,10);
}
export function parseOmie(text, day, now) {
  const start = madridTimestamp(day+' 00:00'), end = madridTimestamp(nextCalendarDay(day)+' 00:00');
  if (start === null || end === null || now < start || now >= end) throw new Error('Invalid market day');
  const periodCount = (end-start)/(15*MINUTE);
  const lines = text.trim().split(/\r?\n/);
  if (lines.shift() !== 'MARGINALPDBC;' || lines.pop() !== '*' || lines.length !== periodCount) {
    throw new Error('Unexpected OMIE structure/period count');
  }
  const prices = lines.map((line,i) => {
    const fields = line.split(';');
    if (fields.length !== 7 || fields[6] !== '' ||
      [fields[0],fields[1].padStart(2,'0'),fields[2].padStart(2,'0')].join('-') !== day || Number(fields[3]) !== i+1) throw new Error('Unexpected OMIE date or index');
    // OMIE format v1.37 p13: MarginalPT then MarginalES.
    const portugalEurMWh = number(fields[4]), spainEurMWh = number(fields[5]);
    if (spainEurMWh === null || portugalEurMWh === null) throw new Error('Missing OMIE price');
    return {spainEurMWh,portugalEurMWh};
  });
  const index = Math.floor((now-start)/(15*MINUTE));
  const timestamp = iso(start+index*15*MINUTE);
  return {...prices[index],timestamp,endTimestamp:iso(start+(index+1)*15*MINUTE),
    period:index+1,source:OMIE_SOURCE,scope:'spain-portugal-market',retrievedAt:iso(now),
    note:'Precio marginal de casación del mercado diario, no precio final de suministro ni PVPC.'};
}

const upstream = {
  demand:day => REDATA+'start_date='+day+'T00%3A00&end_date='+day+'T23%3A59&time_trunc=hour',
  generation:day => REE+'demandaGeneracionPeninsula?fecha='+day+'&curva=NACIONALAU',
  price:day => OMIE+day.replaceAll('-','')+'.1',
};
// Explicitly fixed HTTPS URLs, no caller-supplied path, redirects or credentials.
const sourceErrors=new Set(['redirect','http','timeout','network','oversized','invalid']);
function sourceError(code) {const error=new Error(code);error.gridCode=code;return error;}
function cancelBody(response) { // Do not wait on a remote redirect/error body.
  if(response.body) void response.body.cancel().catch(()=>{});
}
export async function fetchGridText(kind, day, fetcher = fetch) {
  if (!Object.hasOwn(upstream,kind) || !/^\d{4}-\d{2}-\d{2}$/.test(day)) throw sourceError('invalid');
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8000);
  try {
    // Older Cloudflare Pages compatibility dates reject redirect:"error"
    // before contacting an origin. Manual is widely supported; reject all
    // redirects, including opaque browser-style redirects, without following.
    const response = await fetcher(upstream[kind](day), {
      signal:controller.signal, redirect:'manual', headers:{Accept:kind==='price'?'text/plain,application/octet-stream':'application/json'},
    });
    if (response.type==='opaqueredirect' || (response.status>=300 && response.status<400)) {
      cancelBody(response);throw sourceError('redirect');
    }
    if (!response.ok || response.status===204 || !response.body) {
      cancelBody(response);throw sourceError('http');
    }
    const announced = Number(response.headers.get('content-length'));
    if (announced > maxBytes) {cancelBody(response);throw sourceError('oversized');}
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let total=0, text='';
    try {
      for (;;) {
        const {value,done} = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {void reader.cancel().catch(()=>{});throw sourceError('oversized');}
        text += decoder.decode(value,{stream:true});
      }
      text += decoder.decode();
    } finally { reader.releaseLock(); }
    return text;
  } catch(error) {
    if(sourceErrors.has(error?.gridCode)) throw error;
    throw sourceError(controller.signal.aborted?'timeout':'network');
  } finally { clearTimeout(timer); }
}

export function gridFreshness(snapshot, now = Date.now()) {
  const result = {...snapshot};
  for (const key of ['demand','generation','exchanges','price']) {
    const section = snapshot?.[key];
    if (!section) {result[key]=null; continue;}
    const ts=Date.parse(section.timestamp);
    const fresh=Number.isFinite(ts) && ts<=now && (key==='price'
      ? now<Date.parse(section.endTimestamp)
      : now-ts<=GRID_FRESH_MS);
    result[key]={...section,status:fresh?'fresh':'stale'};
  }
  const statuses=['demand','generation','exchanges','price'].map(key=>result[key]?.status);
  result.status=statuses.every(s=>s==='fresh')?'fresh':statuses.some(s=>s==='fresh')?'partial':
    statuses.some(s=>s==='stale')?'stale':'unavailable';
  return result;
}

export async function loadGridSnapshot({now=Date.now(),read=fetchGridText,previous=null}={}) {
  const day=madridDay(now);
  const textOf=raw=>typeof raw==='string'?raw:raw.text;
  const settled=await Promise.allSettled([
    Promise.resolve().then(()=>read('generation',day)).then(raw=>parseGeneration(textOf(raw),now)),
    Promise.resolve().then(()=>read('demand',day)).then(raw=>parseRedataDemand(textOf(raw),now)),
    Promise.resolve().then(()=>read('price',day)).then(raw=>({
      ...parseOmie(textOf(raw),day,now),
      retrievedAt:typeof raw==='string'?iso(now):raw.retrievedAt,
    })),
  ]);
  const [g,d,p]=settled.map(r=>r.status==='fulfilled'?r.value:null);
  const sourceHealth=Object.fromEntries(['generation','demand','price'].map((key,i)=>{
    const state=settled[i];
    const code=state.status==='fulfilled'?'ok':state.reason?.gridCode;
    return [key,code==='ok'||sourceErrors.has(code)?code:'invalid'];
  }));
  // One snapshot's demand is co-timed with generation; if REData is newer,
  // use the most recent actual reading. Never use a peninsular instant reading.
  let demand=g?.demand ?? null;
  if (d && (!demand || compareTime(d,demand)>0)) demand=d;
  const result={schemaVersion:1,scope:'national',retrievedAt:iso(now),source:REE_SOURCE,sourceHealth,
    demand,generation:g?.generation??null,exchanges:g?.exchanges??null,price:p??null,
    methodology:'REE publica potencia nacional en MW (telemedida y con estimaciones según serie). OMIE publica el precio marginal español/portugués en €/MWh por cuarto de hora. Horarios Europe/Madrid convertidos a UTC; no son medidas por línea ni por CPD.',
  };
  if (previous?.schemaVersion===1 && previous?.scope==='national') {
    for (const key of ['demand','generation','exchanges','price']) {
      const old=previous[key];
      if (old && (!result[key] || compareTime(old,result[key])>0)) result[key]=old;
    }
  }
  return gridFreshness(result,now);
}
