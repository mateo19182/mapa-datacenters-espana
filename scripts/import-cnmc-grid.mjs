// Instantánea de las barras de demanda CNMC. No se calcula capacidad agregada.
// Uso: node scripts/import-cnmc-grid.mjs [--aplicar]
import { readFileSync, writeFileSync, renameSync, unlinkSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { gzipSync, gunzipSync } from 'node:zlib'

const BASE = 'https://services9.arcgis.com/F9FmuOlj5xjEjPRZ/arcgis/rest/services'
export const SOURCE = {
  name: 'Comisión Nacional de los Mercados y la Competencia (CNMC)',
  url: 'https://www.cnmc.es/sectores-que-regulamos/energia/supervision-del-mercado-electrico/informe-acceso-y-conexion-redes',
  viewerUrl: 'https://experience.arcgis.com/experience/c7dc433cb2e44d53a908a8a467523f5a',
  termsUrl: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-9913',
  license: null,
  licenseNote: 'No consta licencia específica en los metadatos de estas capas públicas. No se atribuye automáticamente la licencia de CNMC|Data.',
  attribution: 'Fuente: CNMC; normalización independiente de los datos publicados por los gestores de red.',
}
export const LAYERS = {
  distribution: { endpoint: BASE + '/Demanda_en_Distribucion/FeatureServer/4', itemId: 'ef5235f1bc5143ce97e972e1fac8ab01' },
  transmission: { endpoint: BASE + '/Demanda_en_Transporte_v2/FeatureServer/11', itemId: 'c2bc37fd854a420f923450ebc7bd39d2' },
  period: { endpoint: BASE + '/Capacidad_Periodo/FeatureServer/10', itemId: '8c00701bbec84281bdb3ff1044e92693' },
}
const COMMON = ['OBJECTID', 'GESTOR_RED', 'DESCRIPCION', 'PROVINCIA', 'MUNICIPIO', 'SUBESTACION', 'NIVEL_TENSION', 'CAP_OCUPADA', 'CAP_ADMITIDA_NO_EVALUADA', 'CAP_COMPROMETIDA']
const DISTRIBUTION = [...COMMON, 'CAP_DISPONIBLE', 'NUDO_0', 'COORDENADA_UTM_X', 'COORDENADA_UTM_Y']
const TRANSMISSION = [...COMMON, 'CAP_DEMANDA_CEP_CAD1', 'CAP_DEMANDA_CEP_CAD2', 'CAP_DEMANDA_NOCEP', 'CAP_ALM_CEP', 'CAP_ALM_NOCEP', 'CAP_ALM_OCUPADA', 'CAP_ALM_ADMITIDA_NO_EVALUADA', 'POSICIONES_OCUPADAS', 'POSICIONES_LIBRES']
const MONTHS = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']

export function parsePeriod(attributes) {
  const match = /^(0[1-9]|1[0-2])(\d{4})$/.exec(attributes?.PERIODO)
  if (!match || Number(match[2]) !== attributes.ANIO || MONTHS[Number(match[1]) - 1] !== attributes.MES?.toLowerCase()) {
    throw new Error('Periodo CNMC ausente o contradictorio')
  }
  return match[2] + '-' + match[1]
}
const literal = (x) => {
  if (x === null) return null
  if (typeof x !== 'string') throw new Error('Texto CNMC inválido: ' + JSON.stringify(x))
  return x
}
const number = (x) => {
  if (x === null) return null
  if (typeof x !== 'number' || !Number.isFinite(x)) throw new Error('Número CNMC inválido: ' + JSON.stringify(x))
  return x
}
const flag = (x) => {
  if (![0, 1, null].includes(x)) throw new Error('Indicador CNMC desconocido: ' + JSON.stringify(x))
  return x === null ? null : Boolean(x)
}
const requiredFields = (a, fields) => {
  for (const f of fields) if (!Object.hasOwn(a, f)) throw new Error('Campo CNMC ausente: ' + f)
}
const inSpainBounds = (lon, lat) =>
  // Rectángulos amplios; no implican validación catastral ni verificación municipal.
  (lon >= -10 && lon <= 5 && lat >= 35 && lat <= 44) ||
  (lon >= -19 && lon <= -12 && lat >= 27 && lat <= 30)
export function normalizeFeature(feature, network, period) {
  if (!['distribution','transmission'].includes(network)) throw new Error('Red desconocida')
  const a = feature.attributes
  requiredFields(a, network === 'distribution' ? DISTRIBUTION : TRANSMISSION)
  if (!Number.isSafeInteger(a.OBJECTID) || a.OBJECTID < 1) throw new Error('OBJECTID inválido')
  const g = feature.geometry
  const validPoint = g && Number.isFinite(g.x) && Number.isFinite(g.y) && inSpainBounds(g.x, g.y)
  const distribution = network === 'distribution'
  const d = (f) => distribution ? number(a[f]) : null
  const t = (f) => distribution ? null : number(a[f])
  // OBJECTID es exclusivo en una edición, no un código REE ni identidad persistente.
  const sourceObjectId = a.OBJECTID
  const capacityAvailableMw = d('CAP_DISPONIBLE')
  const capacityOccupiedMw = number(a.CAP_OCUPADA)
  const capacityPendingMw = number(a.CAP_ADMITIDA_NO_EVALUADA)
  const record = {
    id: 'cnmc:' + network + ':' + period + ':' + sourceObjectId,
    sourceObjectId,
    name: literal(a.SUBESTACION),
    province: literal(a.PROVINCIA),
    municipality: literal(a.MUNICIPIO),
    operator: literal(a.DESCRIPCION),
    operatorCode: literal(a.GESTOR_RED),
    voltageKv: number(a.NIVEL_TENSION),
    lat: validPoint ? g.y : null,
    lon: validPoint ? g.x : null,
    geometryStatus: validPoint ? 'source' : 'unusable',
    utmX: d('COORDENADA_UTM_X'),
    utmY: d('COORDENADA_UTM_Y'),
    capacityAvailableMw,
    capacityOccupiedMw,
    capacityPendingMw,
    reserved: flag(a.CAP_COMPROMETIDA),
    zeroNode: distribution ? flag(a.NUDO_0) : null,
    capacityCepCad1Mw: t('CAP_DEMANDA_CEP_CAD1'),
    capacityCepCad2Mw: t('CAP_DEMANDA_CEP_CAD2'),
    capacityNoCepMw: t('CAP_DEMANDA_NOCEP'),
    storageCepMw: t('CAP_ALM_CEP'),
    storageNoCepMw: t('CAP_ALM_NOCEP'),
    storageOccupiedMw: t('CAP_ALM_OCUPADA'),
    storagePendingMw: t('CAP_ALM_ADMITIDA_NO_EVALUADA'),
    positionsOccupied: t('POSICIONES_OCUPADAS'),
    positionsFree: t('POSICIONES_LIBRES'),
  }
  if (!validPoint && g) record.sourceGeometry = { x: number(g.x), y: number(g.y) }
  return record
}

export async function requestJson(url, params, fetchFn = fetch) {
  const u = new URL(url)
  for (const [k,v] of Object.entries({f:'json', ...params})) u.searchParams.set(k, String(v))
  let err
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetchFn(u, {signal: AbortSignal.timeout(60000)})
      if (!r.ok) throw new Error('HTTP ' + r.status)
      const data = await r.json()
      if (data.error) throw new Error('ArcGIS: ' + JSON.stringify(data.error))
      return data
    } catch (e) {
      err = e
      if (attempt < 2) await new Promise(resolve => setTimeout(resolve, (attempt+1)*1000))
    }
  }
  throw new Error('Error consultando ' + url + ': ' + err?.message, {cause:err})
}
const query = (layer, params, get) => get(layer.endpoint+'/query', {where:'1=1', ...params})
const metadata = (layer, get) => get(layer.endpoint, {})
const editTime = (meta) => {
  const t = meta.editingInfo?.dataLastEditDate
  if (!Number.isFinite(t)) throw new Error('No consta fecha de edición CNMC')
  return new Date(t).toISOString()
}
async function periodInfo(get) {
  const meta = await metadata(LAYERS.period,get)
  const response = await query(LAYERS.period,{outFields:'PERIODO,MES,ANIO',returnGeometry:false},get)
  if (response.features?.length !== 1 || response.exceededTransferLimit) throw new Error('Tabla de periodo CNMC incompleta')
  const a = response.features[0].attributes
  return {period:parsePeriod(a), original:a.PERIODO, editAt:editTime(meta), sourceUrl:LAYERS.period.endpoint}
}
export async function loadDistribution(period, get) {
  const layer = LAYERS.distribution
  const meta = await metadata(layer,get)
  const dataLastEditAt = editTime(meta)
  if (meta.geometryType !== 'esriGeometryPoint' || meta.objectIdField !== 'OBJECTID') throw new Error('Esquema distribución CNMC cambió')
  const fieldNames = new Set((meta.fields ?? []).map(f=>f.name))
  if (!DISTRIBUTION.every(f=>fieldNames.has(f))) throw new Error('Esquema de atributos CNMC cambió')
  const total = (await query(layer,{returnCountOnly:true},get)).count
  const ids = (await query(layer,{returnIdsOnly:true},get)).objectIds
  if (!Number.isSafeInteger(total) || total < 1 || !Array.isArray(ids) || ids.length !== total ||
      new Set(ids).size !== total || ids.some(id=>!Number.isSafeInteger(id) || id<1)) {
    throw new Error('Conteo o identificadores CNMC incompletos')
  }
  const records = []
  const ordered = [...ids].sort((a,b)=>a-b)
  const batchSize = Math.min(meta.maxRecordCount || 100, 500)
  if (!Number.isSafeInteger(batchSize) || batchSize < 1) throw new Error('Límite de página CNMC inválido')
  for (let offset=0;offset<total;offset+=batchSize) {
    const batch = ordered.slice(offset,offset+batchSize)
    const result = await query(layer,{
      where:'OBJECTID >= '+batch[0]+' AND OBJECTID <= '+batch.at(-1),outFields:DISTRIBUTION.join(','),returnGeometry:true,outSR:4326,
    },get)
    if (result.exceededTransferLimit || result.features?.length !== batch.length ||
        (result.spatialReference?.latestWkid ?? result.spatialReference?.wkid) !== 4326) {
      throw new Error('Página de distribución incompleta o CRS inesperado')
    }
    const seen = new Set(result.features.map(f=>f.attributes?.OBJECTID))
    if (seen.size !== batch.length || batch.some(id=>!seen.has(id))) throw new Error('Identificadores de página incorrectos')
    records.push(...result.features.map(f=>normalizeFeature(f,'distribution',period)))
  }
  const finalMeta = await metadata(layer,get)
  const finalCount = (await query(layer,{returnCountOnly:true},get)).count
  if (dataLastEditAt !== editTime(finalMeta) || finalCount !== total) throw new Error('La edición cambió durante la descarga')
  records.sort((a,b)=>a.sourceObjectId-b.sourceObjectId)
  return {
    network:'distribution',period,status:'available',sourceUrl:layer.endpoint,sourceItemId:layer.itemId,
    dataLastEditAt,sourceCount:total,mappedCount:records.filter(r=>r.geometryStatus==='source').length,
    records,
  }
}
async function loadTransmissionStatus(period,get) {
  // El visor oficial deshabilita la exportación de transporte. No descargamos filas ni
  // sorteamos esa restricción; comprobamos únicamente metadatos y recuento público.
  const layer=LAYERS.transmission
  const meta=await metadata(layer,get)
  const count=(await query(layer,{returnCountOnly:true},get)).count
  if (!Number.isSafeInteger(count) || count<0) throw new Error('Recuento de transporte CNMC inválido')
  return {
    network:'transmission',period,status:'unavailable',sourceUrl:layer.endpoint,sourceItemId:layer.itemId,
    dataLastEditAt:editTime(meta),sourceCount:count,mappedCount:0,records:[],
    reason:count===0?'empty_source':'viewer_export_disabled',
    note:'No se publica una capacidad CNMC de transporte en esta instantánea. Consultar por separado la edición REE y su vigencia.',
  }
}
export async function buildSnapshot(get=requestJson) {
  const start = await periodInfo(get)
  const [distribution,transmission] = await Promise.all([loadDistribution(start.period,get),loadTransmissionStatus(start.period,get)])
  const end = await periodInfo(get)
  if (JSON.stringify(start)!==JSON.stringify(end)) throw new Error('El periodo CNMC cambió durante la descarga')
  const {period,original,editAt,sourceUrl}=start
  const layers=[distribution,transmission]
  return {
    schemaVersion:1,
    source:{...SOURCE,retrievedAt:new Date().toISOString(),period,periodOriginal:original,periodDataLastEditAt:editAt,periodSourceUrl:sourceUrl},
    limitations:[
      'Las capacidades por barra no son sumables: los nudos se afectan entre sí. No equivalen a MW IT, conexión concedida, potencia contratada ni consumo observado.',
      'Un valor null no es cero. El cero es únicamente el valor declarado por el gestor; nudo reservado y nudo 0 son indicadores de publicación.',
      'Las coordenadas se obtienen directamente de ArcGIS en EPSG:4326. Puntos fuera de los límites geográficos amplios quedan sin marcador; no se geocodifican ni se asignan centros de datos.',
      'OBJECTID identifica una fila de la edición, no una identidad persistente de subestación ni un código REE.',
    ],
    layers,
    recordsSha256:createHash('sha256').update(JSON.stringify(layers.map(l=>l.records))).digest('hex'),
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args=process.argv.slice(2)
  if (args.some(x=>x!=='--aplicar')) throw new Error('Uso: node scripts/import-cnmc-grid.mjs [--aplicar]')
  const path=fileURLToPath(new URL('../data/red/grid-access-cnmc.json.gz',import.meta.url))
  const result=await buildSnapshot()
  console.log(JSON.stringify({period:result.source.period,counts:result.layers.map(({network,status,sourceCount,mappedCount,reason})=>({network,status,sourceCount,mappedCount,reason})),sha256:result.recordsSha256},null,2))
  if (args.includes('--aplicar')) {
    let previous
    try { previous=JSON.parse(gunzipSync(readFileSync(path)).toString('utf8')) } catch(e) { if(e.code!=='ENOENT') throw e }
    if (previous?.source?.period > result.source.period) throw new Error('No se sustituye una edición por otra anterior')
    const old=previous?.layers?.find(l=>l.network==='distribution')
    const current=result.layers[0]
    if(old?.period===current.period && current.dataLastEditAt < old.dataLastEditAt) throw new Error('No se sustituye una edición por datos anteriores')
    const tmp=path+'.tmp-'+process.pid
    try {
      writeFileSync(tmp,gzipSync(JSON.stringify(result)+'\n',{level:9}),{flag:'wx'})
      renameSync(tmp,path)
    } catch(e) {try{unlinkSync(tmp)}catch{};throw e}
  }
}
