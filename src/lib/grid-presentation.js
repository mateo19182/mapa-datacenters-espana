// Presentation helpers shared by the map and the electrical-network explorer.
// A missing coefficient cannot be interpreted as zero, nor can node MW be summed.
export const GRID_URL = Object.freeze({
  cnmc: '/datos/grid-access-cnmc.json',
  planning: '/datos/grid-planning-h2030.json',
  live: '/datos/grid-live-ree.json',
  access: '/datos/capacidad-procedencia.json',
})
export const ACCESS_SOURCE = 'https://www.ree.es/es/clientes/consumidor/acceso-conexion/conoce-la-capacidad-de-acceso'
export const PLAN_SOURCE = 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24895'
export const CNMC_SOURCE = 'https://www.cnmc.es/ambitos-de-actuacion/energia/electricidad'
export const numberEs = (v, digits = 2) => typeof v === 'number' && Number.isFinite(v) ? v.toLocaleString('es-ES', { maximumFractionDigits: digits }) : null
export const mwEs = (v) => numberEs(v, 3) == null ? 'No publicado' : `${numberEs(v, 3)} MW`
export const fechaEs = (v) => {
  if (!v) return 'Sin fecha publicada'
  if (/^\d{4}-\d{2}$/.test(v)) return new Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(`${v}-01T00:00:00Z`))
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return new Intl.DateTimeFormat('es-ES',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(`${v}T00:00:00Z`))
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? String(v) : new Intl.DateTimeFormat('es-ES',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Madrid'}).format(d) + ' (Madrid)'
}
export const normalizar = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es')
export const escapeGrid = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
export function safeSource(value, fallback = '#') {
  try { const u = new URL(value); return ['https:', 'http:'].includes(u.protocol) ? u.href : fallback } catch { return fallback }
}
export function accessStatus(meta) {
  const time = meta?.fecha_publicacion_dato ? `Edición ${fechaEs(meta.fecha_publicacion_dato)}` : 'Edición no publicada'
  const v = meta?.vigencia
  if (v?.estado === 'sin_vigencia') return { severity:'historic', text: `${time} · Sin vigencia desde ${fechaEs(v.desde)}${v.reanudacion_prevista ? `. Reanudación del análisis prevista: ${fechaEs(v.reanudacion_prevista)}` : ''}.` }
  return { severity: meta?.fecha_publicacion_dato ? 'reported' : 'unknown', text: `${time}. Comprueba la vigencia en REE.` }
}
export function capacityBand(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'unknown'
  return value > 0 ? 'positive' : value === 0 ? 'zero' : 'negative'
}
export const accessBand = (nudos) => {
  const values = nudos.flatMap(n => Object.values(n.disponible_criterio_general_demanda_mw ?? {})).filter(v => typeof v === 'number' && Number.isFinite(v))
  return values.length ? capacityBand(Math.max(...values)) : 'unknown'
}
export function isCoordinate(lon,lat) {
  return typeof lon === 'number' && typeof lat === 'number' && Number.isFinite(lon) && Number.isFinite(lat) && Math.abs(lon) <= 180 && Math.abs(lat) <= 90 && !(lon === 0 && lat === 0)
}
export const points = (records) => ({type:'FeatureCollection',features:records.filter(r=>isCoordinate(r.lon,r.lat)).map(r=>({type:'Feature',geometry:{type:'Point',coordinates:[r.lon,r.lat]},properties:{id:r.id,band:r.band ?? 'unknown'}}))})
export const PLAN_STAGES = Object.freeze({ aprobada:'Nueva H2030 · planificada', red_partida:'Red de partida · situación actual no acreditada', pes_reportada:'Puesta en servicio declarada por el plan', posterior_2030:'Posterior a 2030 · no vinculante' })
export const NETWORK_LABEL = Object.freeze({distribution:'Distribución',transmission:'Transporte'})
export async function fetchGrid(url, options = {}) {
  const response = await fetch(url, { cache: 'no-cache', signal: options.signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

// A fresh HTTP response is not a fresh measurement. Each series has its own date.
export function liveSeriesStatus(row, now = Date.now(), price = false) {
  if (!row || row.status === 'unavailable') return 'unavailable'
  const start = Date.parse(row.timestamp ?? '')
  if (!Number.isFinite(start) || start > now + 60_000) return 'unavailable'
  const end = price ? Date.parse(row.endTimestamp ?? '') : start + 20*60_000
  if (!Number.isFinite(end) || now >= end || row.status === 'stale') return 'stale'
  return row.status === 'partial' ? 'partial' : 'fresh'
}

/** Coincident published points may contain several bars. Group only an exact
 * coordinate pair: neither a name nor proximity warrants a physical match. */
export function groupCnmcBars(records) {
  const groups = new Map()
  for(const record of records) {
    if (!isCoordinate(record.lon,record.lat) || record.geometryStatus==='unusable') continue
    const key=`${record.lon}|${record.lat}`
    if (!groups.has(key)) groups.set(key,{id:`cnmc-point:${key}`,lon:record.lon,lat:record.lat,records:[]})
    groups.get(key).records.push(record)
  }
  return [...groups.values()].map(group=>{
    const bands=new Set(group.records.map(r=>capacityBand(r.capacityAvailableMw)))
    const values=group.records.map(r=>r.capacityAvailableMw).filter(v=>typeof v==='number'&&Number.isFinite(v))
    return {...group,band:bands.size>1?'mixed':[...bands][0],maxAvailableMw:values.length?Math.max(...values):null}
  })
}
