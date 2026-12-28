import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'

const n = s => String(s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/\s+/g,' ').trim()
const unique = xs => [...new Set(xs)]
const key = (name,kv) => n(name) + '|' + kv
const canonicalRegion = v => ({'principado de asturias':'asturias','comunidad foral de navarra':'navarra','illes balears':'baleares','islas baleares':'baleares','islas canarias':'canarias'})[n(v)]??n(v)
const kvPattern = /\b(\d+(?:\/\d+)*)\s*kV\b/i
const region = Object.freeze({AND:'Andalucía',ARA:'Aragón',AST:'Asturias',CAN:'Cantabria',CAT:'Cataluña',CLM:'Castilla-La Mancha',CVA:'Comunidad Valenciana',CYL:'Castilla y León',EXT:'Extremadura',GAL:'Galicia',IBA:'Baleares',ICA:'Canarias',MAD:'Comunidad de Madrid',MUR:'Región de Murcia',NAV:'Navarra',PVA:'País Vasco',RIO:'La Rioja'})
const groupRegion = id => (/(?:ApD_CONSUM|RdT)-/.test(id) ? region[id.match(/-(\w+)$/)?.[1]] : null) ?? (id.includes('_ICA_') ? 'Canarias' : null)

const SITE_LINKS = [
  ['aws-villanueva-de-gallego-vdg2','Villanueva de Gállego',220,'Villanueva de Gállego 220 kV','suministro documentado en proyecto'],
  ['tillion-villamayor-de-gallego','Peñaflor',400,'Peñaflor 400 kV','suministro documentado en proyecto'],
  ['merlin-edged-valdecaballeros','Valdecaballeros',400,'Valdecaballeros 400 kV','nudo indicado en ficha'],
  ['forestalia-alfamen-dcm-blue','Los Vientos',220,'Los Vientos 220 kV','nudo indicado en ficha'],
  ['repsol-escatron-campus-ia','Escatrón',400,'Escatrón 400','acceso en autoconsumo concedido; no suministro acreditado'],
  ['forestalia-magallon-dcm-data','Magallón',220,'Magallón 220 kV','nudo indicado en ficha'],
  ['forestalia-botorrita-dcm-dedalo','María',220,'María 220 kV','nudo indicado en ficha'],
  ['qts-calatorao-rhodes','Calatorao',220,'Calatorao 220 kV','suministro previsto'],
  ['box2bit-epila-epilon','Calatorao',220,'Calatorao 220 kV','suministro previsto'],
  ['aws-huesca-walqa-wqa','Esquedas',220,'Esquedas 220 kV','suministro declarado desde Esquedas'],
  ['cpd4green-peralta-funes','Castejón',400,'Castejón 400 kV','solicitud original cancelada y alternativa suspendida; no acceso concedido'],
  ['merlin-edged-navalmoral-de-la-mata','Arañuelo',400,'Arañuelo 400 kV','nudo indicado en ficha'],
  ['meta-talavera-de-la-reina-torrehierro','Calera y Chozas',220,'Calera y Chozas 220 kV','suministro documentado en proyecto'],
  ['aws-el-burgo-de-ebro-bde','Espartal',220,'El Espartal 220 kV','suministro documentado en proyecto; variante nominal de SE El Espartal'],
  ['microsoft-alcala-de-henares-campus','Nueva Meco',220,'Nuevo Meco 220 kV','nudo indicado en ficha; variante nominal Nueva Meco'],
  ['ignis-san-sebastian-de-los-reyes-data-beta-i','Arroyo de la Vega',220,'Arroyo de la Vega 220 kV','acceso indicado en documento de planeamiento; no energización'],
  ['ignis-villalbilla-data-beta-ii','Ardoz',220,'Ardoz 220 kV','acceso indicado en documento de planeamiento; no energización'],
  ['ignis-torrejon-de-velasco-data-delta-i','Torrejón de Velasco',400,'Torrejón de Velasco 400 kV','acceso indicado en documento de planeamiento; no energización'],
  ['merlin-botorrita-zaragoza-wind','María',220,'María 220 kV','nudo de demanda concedida; no energización'],
  ['merlin-botorrita-zaragoza-wind','Los Vientos',220,'Los Vientos 220 kV','nudo de demanda concedida; no energización'],
  ['stoneshield-pielagos-altamira','Penagos',220,'SE Penagos','nudo indicado en ficha a 220 kV'],
  ['macro-cpd-catadau-conexion-denegada','Catadau',400,'Nudo de Catadau','solicitud denegada; no acceso concedido'],
  ['panattoni-cerdanyola-parc-alba','Codonyers',220,'Codonyers (220/25 kV)','alimentación de distribución desde esta subestación; no acceso directo RdT'],
]

// A line's named endpoints are documentary associations, never a route or proposed geometry.
export function namedNodes(record) {
  const match=record.name.match(kvPattern)
  if (!match) return []
  const before=record.name.slice(0,match.index).trim()
  const isLine=/líneas|cables|conductor|eliminación de T|topológicos|cambios de tensión|ratios dinámicos/i.test(record.category)
  let names
  if (isLine) {
    const es=before.match(/^E\/S en (.+?), de (.+)$/i)
    names=es ? [es[1],...es[2].split(/\s+-\s+/)] : before.replace(/^(?:DC|SC)\s+/i,'').split(/\s+-\s+/)
    if(names.length===1) return [] // don't infer endpoints from an ambiguous line title
  } else names=[before]
  return unique(names.map(x=>x.trim()).filter(Boolean)).flatMap(name=>match[1].split('/').map(kv=>({name,kv:Number(kv),kind:isLine?'extremo_nombrado':'nudo_nombrado'})))
}
function sourceName(s) {
  return n(s).replace(/(\bkv|, cto \d+|, (?:tf|rea|cs|mcsr|statcom)\d+)(?: \d+)+$/i,'$1')
}
function rawParts(record) {
  const order=['mva_inv','mva_ver','mva','mvar','mw','km','units','ohm','meur','type','motivation']
  return [sourceName(record.name),...order.map(k=>record.fields[k]).filter(x=>x!=null).map(n),n(record.forecast_raw)]
}
function allCitations(h) {
  if(!h || h.resultado==='no_localizada')return []
  const own=Array.isArray(h.cita)?h.cita:[h.cita]
  const nested=Object.values(h).filter(Array.isArray).flat().filter(x=>typeof x==='object'&&x?.resultado?.startsWith('localizada')).flatMap(x=>Array.isArray(x.cita)?x.cita:[x.cita])
  return [...own,...nested].filter(x=>typeof x==='string'&&x.includes('|')).flatMap(x=>x.split(';')).map(x=>x.trim())
}
function matchCurated(a,record) {
  const h=a.h2030
  if(!h || h.resultado==='no_localizada') return false
  // Existing ficha scope must name the exact H2030 group, or the row prefix must.
  for (const cite of allCitations(h)) {
    const p=cite.split('|').map(x=>x.trim())
    const hasGroup=(h.ficha??'').includes(record.group_id)||p[0].includes(record.group_id)
    if(!hasGroup)continue
    let name=p[0].split(':').at(-1).trim()
    const forecast=p.at(-1).replace(/\s+\(.*$/,'')
    const parts=[sourceName(name),...p.slice(1,-1).map(n),n(forecast)]
    if(JSON.stringify(parts)===JSON.stringify(rawParts(record))) return true
  }
  return false
}
function validate(data) {
  if(data.schema_version!==1 || data.source?.approved!=='2026-11-20' || data.groups.length!==104 || data.records.length!==3196) throw Error('H2030 snapshot version/count mismatch')
  const groups=new Map(data.groups.map(g=>[g.id,g]))
  if(groups.size!==data.groups.length)throw Error('Repeated H2030 group')
  const ids=new Set()
  for(const r of data.records) {
    if(ids.has(r.id))throw Error('Repeated H2030 record ID')
    ids.add(r.id)
    const group=groups.get(r.group_id)
    if(!group||r.page<group.pages[0]||r.page>group.pages[1])throw Error('H2030 invalid source page')
    if(!['aprobada','red_partida','posterior_2030','pes_reportada'].includes(r.stage))throw Error('H2030 invalid stage')
    if(!r.name||!r.category||!r.forecast_raw||!r.fields)throw Error('H2030 incomplete row')
    if((r.stage==='pes_reportada') !== (r.forecast_raw==='PES'))throw Error('H2030 PES mismatch')
  }
}
export function buildH2030({root,red=[],sitios=[],actuaciones=[]}) {
  const data=JSON.parse(gunzipSync(readFileSync(join(root,'data/red/h2030-plan.json.gz'))))
  validate(data)
  const groups=new Map(data.groups.map(g=>[g.id,{...g,ccaa:groupRegion(g.id),url:data.source.url+'#page='+g.pages[0]}]))
  // Registry node aliases come from its named REE nodes. Multiple matches are
  // deliberately ambiguous and are never assigned geometry or a project.
  const nodes=new Map()
  for(const se of red)for(const item of se.nudos_ree??[]) {
    const m=String(item).match(/^(.*?)\s+(\d+)$/)
    if(!m)continue
    const k=key(m[1],Number(m[2]))
    if(!nodes.has(k))nodes.set(k,[])
    if(!nodes.get(k).some(x=>x.id===se.id))nodes.get(k).push(se)
  }
  const sites=new Map(sitios.map(s=>[s.id,s]))
  const links=new Map()
  for(const [id,name,kv,phrase,scope] of SITE_LINKS) {
    const site=sites.get(id),c=site?.conexion_electrica
    if(!c||!n(c.subestacion).includes(n(phrase))||!(c.fuentes??[]).length) continue
    // Where a voltage is supplied separately (rather than in the name),
    // require equality, except an explicitly documented distribution transformer.
    if(!/\d/.test(phrase) && c.tension_kv!==kv) continue
    const k=key(name,kv)
    if(!links.has(k))links.set(k,[])
    links.get(k).push({site_id:id,nudo:name,tension_kv:kv,scope,source_ids:c.fuentes,source_text:c.subestacion})
  }
  const geos=new Map(), substationIndex=new Map(red.map(se=>[se.id,se]))
  const records=data.records.map(r=>{
    const g=groups.get(r.group_id)
    const substationMatches=[],siteLinks=[]
    for(const node of namedNodes(r)) {
      const k=key(node.name,node.kv)
      const candidates=nodes.get(k)??[]
      const eligible=g.ccaa?candidates.filter(se=>canonicalRegion(se.ccaa)===canonicalRegion(g.ccaa)):candidates
      if(eligible.length===1)substationMatches.push({id:eligible[0].id,nudo:node.name,tension_kv:node.kv,kind:node.kind})
      for(const match of links.get(k)??[]) {
        // An explicitly regional group must match the CPD region as well.
        if(g.ccaa && canonicalRegion(sites.get(match.site_id)?.ubicacion?.ccaa)!==canonicalRegion(g.ccaa))continue
        siteLinks.push({...match,kind:node.kind})
      }
    }
    const substation_ids=unique(substationMatches.map(m=>m.id))
    const site_ids=unique(siteLinks.map(m=>m.site_id))
    for(const id of substation_ids) {
      const se=substationIndex.get(id)
      if(se.estado!=='existente'||!Number.isFinite(se.lat)||!Number.isFinite(se.lon)||!['aproximada','exacta'].includes(se.precision))continue
      if(!geos.has(id))geos.set(id,{type:'Feature',geometry:{type:'Point',coordinates:[se.lon,se.lat]},properties:{substation_id:id,name:se.nombre,ccaa:se.ccaa,geometry_precision:'proxy_nudo_existente',geometry_source:se.osm_id?'https://www.openstreetmap.org/'+se.osm_id:'registro_de_subestaciones',record_ids:[],site_ids:[],stages:{}}})
      const prop=geos.get(id).properties
      prop.record_ids.push(r.id)
      const localKeys=new Set(substationMatches.filter(m=>m.id===id).map(m=>key(m.nudo,m.tension_kv)))
      prop.site_ids=unique([...prop.site_ids,...siteLinks.filter(m=>localKeys.has(key(m.nudo,m.tension_kv))).map(m=>m.site_id)])
      prop.stages[r.stage]=(prop.stages[r.stage]??0)+1
    }
    return {...r,ccaa:g.ccaa,url:data.source.url+'#page='+r.page,substation_ids,substation_matches:substationMatches,site_ids,site_links:siteLinks,curated_ids:actuaciones.filter(a=>matchCurated(a,r)).map(a=>a.id)}
  })
  const features=[...geos.values()]
  for(const f of features)f.properties.record_count=f.properties.record_ids.length
  const by_stage={}
  for(const r of records)by_stage[r.stage]=(by_stage[r.stage]??0)+1
  const summary={groups:groups.size,records:records.length,by_stage,known_node_records:records.filter(r=>r.substation_ids.length).length,known_node_proxies:features.length,linked_site_records:records.filter(r=>r.site_ids.length).length,linked_sites:unique(records.flatMap(r=>r.site_ids)).length,curated_records:records.filter(r=>r.curated_ids.length).length,curated_ids:unique(records.flatMap(r=>r.curated_ids)).length}
  return {schema_version:1,source:{...data.source,overview:'https://www.planificacionelectrica.es/planificacion-horizonte-2030',official_overview:{new_lines_km:6707,increased_line_capacity_km:8164,new_substation_parks:193,extensions:791,new_demand_gw_approx:47}},summary,groups:[...groups.values()],records,features:{type:'FeatureCollection',features},disclaimer:'Inventario documental del plan aprobado, no inventario operativo ni de permisos de acceso. PES refleja lo que el plan declara, no verificación en tiempo real; los demás años son estimaciones, no compromisos. Un nudo compartido no demuestra que la actuación esté destinada a un CPD. Los puntos son centros aproximados de subestaciones existentes identificadas: no representan trazados de obras nuevas ni emplazamientos futuros. MW/MVA/kV/km y posiciones no se convierten ni se suman como capacidad de demanda. Las 43 fichas existentes son otra vista de actuaciones seleccionadas, no proyectos adicionales.'}
}
