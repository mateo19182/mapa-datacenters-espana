import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { normalizeFeature, parsePeriod, loadDistribution, buildSnapshot, LAYERS } from './import-cnmc-grid.mjs'

// A real representative source row from Nov 2026. Other cases mutate it to
// exercise null/zero/invalid data handling; fixtures are not published as data.
const example = {
  attributes:{OBJECTID:1,GESTOR_RED:'R1-001',DESCRIPCION:'i-DE REDES ELÉCTRICAS INTELIGENTES, S.A.U',
    PROVINCIA:'Badajoz',MUNICIPIO:'Valdecaballeros',COORDENADA_UTM_X:310421.35,COORDENADA_UTM_Y:4351144.73,
    SUBESTACION:'STR VALDEFUENTES',NIVEL_TENSION:45,CAP_DISPONIBLE:0,CAP_COMPROMETIDA:0,CAP_OCUPADA:0,
    CAP_ADMITIDA_NO_EVALUADA:0,NUDO_0:0},
  geometry:{x:-5.198199225358723,y:39.28893899176489}
}
const period = '2026-11'
const normalize = f=>normalizeFeature(f,'distribution',period)
const editAt=1796812847870

test('periodo de origen y coherencia de mes/año',()=>{
  assert.equal(parsePeriod({PERIODO:'112026',MES:'Noviembre',ANIO:2026}),period)
  assert.throws(()=>parsePeriod({PERIODO:'112026',MES:'Octubre',ANIO:2026}))
  assert.throws(()=>parsePeriod({PERIODO:'132026',MES:'Noviembre',ANIO:2026}))
})
test('conserva cero literal, null, indicadores y geometría original',()=>{
  const a=normalize(example)
  assert.equal(a.capacityAvailableMw,0)
  assert.equal(a.capacityOccupiedMw,0)
  assert.equal(a.capacityPendingMw,0)
  assert.equal(a.capacityCepCad1Mw,null)
  assert.equal(a.zeroNode,false)
  assert.equal(a.reserved,false)
  assert.equal(a.lon,example.geometry.x)
  assert.equal(a.lat,example.geometry.y)
  assert.equal(a.id,'cnmc:distribution:2026-11:1')
  const b=normalize({...example,attributes:{...example.attributes,CAP_DISPONIBLE:null,CAP_COMPROMETIDA:null,NUDO_0:1}})
  assert.equal(b.capacityAvailableMw,null)
  assert.equal(b.reserved,null)
  assert.equal(b.zeroNode,true)
})
test('punto inválido queda fuera del mapa sin corregirse; fuente conservada',()=>{
  const g={x:-3.039687,y:33.874235}
  const a=normalize({...example,geometry:g})
  assert.equal(a.geometryStatus,'unusable')
  assert.equal(a.lon,null)
  assert.equal(a.lat,null)
  assert.deepEqual(a.sourceGeometry,g)
  const b=normalize({...example,geometry:null})
  assert.equal(b.geometryStatus,'unusable')
  assert.equal(b.lat,null)
})
test('atributos ausentes, indicadores extraños y tipos inesperados fallan',()=>{
  const a=structuredClone(example)
  delete a.attributes.CAP_DISPONIBLE
  assert.throws(()=>normalize(a),/Campo CNMC ausente/)
  assert.throws(()=>normalize({...example,attributes:{...example.attributes,NUDO_0:2}}),/Indicador/)
  assert.throws(()=>normalize({...example,attributes:{...example.attributes,CAP_DISPONIBLE:'0'}}),/Número/)
})
const layerMeta={geometryType:'esriGeometryPoint',objectIdField:'OBJECTID',maxRecordCount:1,
  editingInfo:{dataLastEditDate:editAt},fields:Object.keys(example.attributes).map(name=>({name}))}
const makeMock=({partial=false,change=false,zero=false}={})=>{
  let metadataCalls=0
  return async (url,p)=>{
    if(url===LAYERS.distribution.endpoint){
      metadataCalls++
      return {...layerMeta,editingInfo:{dataLastEditDate:editAt+(change && metadataCalls>1 ? 1:0)}}
    }
    if(url===LAYERS.distribution.endpoint+'/query'){
      if(p.returnCountOnly) return {count:2}
      if(p.returnIdsOnly) return {objectIds:[2,1]}
      if(partial) return {spatialReference:{wkid:4326},features:[]}
      return {spatialReference:{wkid:4326},features:[{...example,attributes:{...example.attributes,OBJECTID:Number(p.where.match(/>= (\d+)/)[1])}}]}
    }
    if(url===LAYERS.period.endpoint) return {editingInfo:{dataLastEditDate:editAt}}
    if(url===LAYERS.period.endpoint+'/query') return {features:[{attributes:{PERIODO:'112026',ANIO:2026,MES:'Noviembre'}}]}
    if(url===LAYERS.transmission.endpoint) return {editingInfo:{dataLastEditDate:editAt}}
    if(url===LAYERS.transmission.endpoint+'/query' && p.returnCountOnly) return {count:zero?0:937}
    throw new Error('Consulta inesperada: '+url)
  }
}
test('conserva dos barras coincidentes con OBJECTID diferentes; paginación exacta',async()=>{
  const result=await loadDistribution(period,makeMock())
  assert.equal(result.sourceCount,2)
  assert.equal(result.records.length,2)
  assert.equal(result.records[0].name,result.records[1].name)
  assert.equal(result.records[0].lon,result.records[1].lon)
  assert.notEqual(result.records[0].id,result.records[1].id)
  assert.deepEqual(result.records.map(x=>x.sourceObjectId),[1,2])
})
test('rechaza páginas parciales y ediciones cambiadas',async()=>{
  await assert.rejects(loadDistribution(period,makeMock({partial:true})),/incompleta/)
  await assert.rejects(loadDistribution(period,makeMock({change:true})),/edición cambió/)
})
test('transporte vacío no se presenta como cero MW; nunca se exporta la capa deshabilitada',async()=>{
  const empty=await buildSnapshot(makeMock({zero:true}))
  assert.equal(empty.layers[1].status,'unavailable')
  assert.equal(empty.layers[1].reason,'empty_source')
  assert.equal(empty.layers[1].sourceCount,0)
  assert.deepEqual(empty.layers[1].records,[])
  const nonempty=await buildSnapshot(makeMock())
  assert.equal(nonempty.layers[1].reason,'viewer_export_disabled')
  assert.equal(nonempty.layers[1].sourceCount,937)
  assert.deepEqual(nonempty.layers[1].records,[])
})
test('instantánea real: coherencia recuentos, ids, geometrías, huella y segregación de red',()=>{
  const data=JSON.parse(gunzipSync(readFileSync(new URL('../data/red/grid-access-cnmc.json.gz',import.meta.url))))
  const [distribution,transmission]=data.layers
  assert.equal(data.schemaVersion,1)
  assert.equal(distribution.network,'distribution')
  assert.equal(distribution.status,'available')
  assert.equal(distribution.sourceCount,distribution.records.length)
  assert.ok(distribution.sourceCount>0)
  assert.equal(distribution.period,data.source.period)
  assert.equal(transmission.period,data.source.period)
  assert.equal(distribution.mappedCount,distribution.records.filter(r=>r.geometryStatus==='source').length)
  assert.equal(new Set(distribution.records.map(r=>r.id)).size,distribution.records.length)
  for(const r of distribution.records){
    assert.ok(r.id.startsWith('cnmc:distribution:'+data.source.period+':'))
    assert.equal(r.capacityCepCad1Mw,null)
    if(r.geometryStatus==='unusable') assert.deepEqual([r.lat,r.lon],[null,null])
    else assert.ok(Number.isFinite(r.lat)&&Number.isFinite(r.lon))
  }
  assert.equal(transmission.status,'unavailable')
  assert.deepEqual(transmission.records,[])
  assert.equal(data.recordsSha256,createHash('sha256').update(JSON.stringify(data.layers.map(l=>l.records))).digest('hex'))
})
