import test from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {buildH2030,namedNodes} from './h2030.mjs'
import YAML from 'yaml'

const root=fileURLToPath(new URL('../',import.meta.url))
const parse=p=>YAML.parse(readFileSync(join(root,p),'utf8'))
const red=parse('data/red/subestaciones.yaml').subestaciones
const actuaciones=parse('data/red/actuaciones.yaml').actuaciones
const sitios=readdirSync(join(root,'data/sites')).filter(x=>x.endsWith('.yaml')).map(x=>parse('data/sites/'+x))
const data=buildH2030({root,red,sitios,actuaciones})

test('104 official fichas, 3196 exact annex rows with coherent stages and page citations',()=>{
  assert.equal(data.summary.groups,104)
  assert.equal(data.summary.records,3196)
  assert.deepEqual(data.summary.by_stage,{pes_reportada:520,red_partida:983,aprobada:1668,posterior_2030:25})
  assert.equal(data.source.pdf_sha256,'c4b7cc743016c9e45c8f5bd18c05e116d53c19109b6fe3b6826c16698a766096')
  assert.equal(new Set(data.records.map(r=>r.id)).size,3196)
  for(const r of data.records) {
    assert.ok(r.url.endsWith('#page='+r.page))
    const g=data.groups.find(g=>g.id===r.group_id)
    assert.ok(g.pages[0]<=r.page&&r.page<=g.pages[1])
    assert.equal(r.stage==='pes_reportada',r.forecast_raw==='PES')
    if(r.stage==='pes_reportada'||r.stage==='posterior_2030')assert.equal(r.estimated_year,null)
  }
  assert.equal(data.groups.find(g=>g.id==='H2030_ApD_CONSUM-AND').pages[1],308)
  assert.equal(data.groups.find(g=>g.id==='RdP_INT-AND').ccaa,null)
})

test('blank capacity retained and printed unusual cells not inferred',()=>{
  const r=data.records.find(r=>r.page===124&&r.name==='Los Barrios - Los Barrios 220 kV 7')
  assert.equal(r.fields.mva_inv,null)
  assert.equal(r.fields.mva_ver,null)
  assert.equal(r.fields.km,'0,5')
  const s=data.records.find(r=>r.page===463&&r.name==='Escobar 220/66 kV, TF1')
  assert.equal(s.fields.mva,'125')
  assert.deepEqual(s.fields.unlabelled_values,['125','125'])
  const t=data.records.find(r=>r.page===479&&r.name.startsWith('La Pobla de Segur - Pujalt'))
  assert.equal(t.fields.km,'84')
  assert.deepEqual(t.fields.unlabelled_values,['480','400'])
  const f=data.records.find(r=>r.page===373&&r.name==='Cantabria Central 220 kV'&&r.forecast_raw==='2030')
  assert.equal(f.fields.motivation,'ApD-AP-AEF')
})

test('only exact name + voltage observations, never a speculative line route',()=>{
  const nodes=namedNodes({name:'E/S en Ardoz, de Nueva Meco - Daganzo 220 kV, cto 1 6',category:'Nuevas líneas/cables'})
  assert.deepEqual(nodes.map(x=>[x.name,x.kv]),[['Ardoz',220],['Nueva Meco',220],['Daganzo',220]])
  assert.equal(namedNodes({name:'un sitio lejano 220 kV',category:'Nuevas líneas/cables'}).length,0)
  assert.ok(data.features.features.length>50)
  for(const f of data.features.features) {
    const se=red.find(x=>x.id===f.properties.substation_id)
    assert.equal(se.estado,'existente')
    assert.equal(f.geometry.type,'Point')
    assert.deepEqual(f.geometry.coordinates,[se.lon,se.lat])
    assert.equal(f.properties.geometry_precision,'proxy_nudo_existente')
    assert.equal(f.properties.record_count,f.properties.record_ids.length)
    for(const id of f.properties.record_ids)assert.ok(data.records.find(r=>r.id===id).substation_ids.includes(se.id))
  }
  assert.ok(data.records.some(r=>r.stage==='aprobada'&&!r.substation_ids.length)) // unlocated rows retained
})

test('curated 43 selected fichas not added to denominator; exact documented CPD node links only',()=>{
  assert.equal(actuaciones.length,43)
  assert.ok(data.summary.curated_ids>=30)
  assert.ok(data.summary.linked_sites>=20)
  for(const r of data.records) {
    for(const id of r.curated_ids)assert.ok(actuaciones.some(a=>a.id===id))
    for(const link of r.site_links) {
      const site=sitios.find(x=>x.id===link.site_id)
      assert.ok(site?.conexion_electrica)
      assert.ok(link.source_ids.every(id=>site.conexion_electrica.fuentes.includes(id)))
    }
  }
  const catadau=data.records.flatMap(r=>r.site_links).find(l=>l.site_id==='macro-cpd-catadau-conexion-denegada')
  assert.match(catadau.scope,/denegada/)
  assert.ok(!data.records.some(r=>r.site_ids.includes('ignis-loeches-henares-digital-campus-f2')))
})
