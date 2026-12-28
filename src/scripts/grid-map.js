import { GRID_URL, ACCESS_SOURCE, PLAN_SOURCE, CNMC_SOURCE, accessBand, accessStatus, capacityBand, escapeGrid as e, fechaEs, fetchGrid, groupCnmcBars, isCoordinate, mwEs, normalizar, NETWORK_LABEL, PLAN_STAGES, points, safeSource } from '../lib/grid-presentation.js'

const color = { positive: '#008b82', zero: '#8b9098', negative: '#ad6548', unknown: '#818a93', mixed:'#b17f24' }
const hex = (name) => color[name] ?? color.unknown
const link = (url, label) => `<a href="${e(safeSource(url))}" target="_blank" rel="noopener noreferrer">${e(label)}</a>`
const cell = (value) => e(value ?? 'No publicado')
const flag = (value) => value === true ? 'Sí' : value === false ? 'No' : 'No publicado'
const sourceText = (url, label) => `<p class="pequeno silencio">${link(url,label)}</p>`
const ccs = {positive:'Mayor que cero',zero:'Cero publicado',negative:'Valor negativo publicado',unknown:'Sin dato publicado'}

// Each layer derives display points from a documented association or the source's
// own coordinates. No proximity matching, no generated route geometry.
export function crearCapasElectricas({getMap, openPanel, handlers, remove, isDark}) {
  const all = new Map()
  const status = new Map()
  const dark = () => isDark() ? '#15171a' : '#f8f6f0'
  const ring = () => isDark() ? '#f5f3ed' : '#2d333b'
  const statusEl = name => document.querySelector(`[data-grid-layer-status="${name}"]`)
  const setStatus = (name, value) => {
    status.set(name,value)
    const el = statusEl(name)
    if (el) el.textContent = value
  }
  const access = async () => {
    const [nodes, substations, meta] = await Promise.all([fetchGrid('/datos/capacidad.json'),fetchGrid('/datos/red.json'),fetchGrid(GRID_URL.access)])
    const byId = new Map(substations.map(r=>[r.id,r]))
    const grouped = new Map()
    for (const n of nodes) {
      const s = byId.get(n.subestacion_id)
      if (!s || !isCoordinate(s.lon,s.lat)) continue
      if (!grouped.has(s.id)) grouped.set(s.id,{id:s.id,lat:s.lat,lon:s.lon,name:s.nombre ?? s.id,records:[]})
      grouped.get(s.id).records.push(n)
    }
    const value = accessStatus(meta)
    const rows = [...grouped.values()].map(s=>({...s,band:accessBand(s.records)}))
    return {rows,meta,summary:`${value.text} ${rows.length} subestaciones vinculadas · ${nodes.length} nudos en tabla.`}
  }
  const cnmc = async () => {
    const json = await fetchGrid(GRID_URL.cnmc)
    if (json.schemaVersion !== 1 || !Array.isArray(json.layers)) throw new Error('Formato CNMC no reconocido')
    const dist = json.layers.find(l=>l.network==='distribution')
    const tx = json.layers.find(l=>l.network==='transmission')
    const rows = groupCnmcBars(dist?.records ?? [])
    const positioned = rows.reduce((count,row)=>count+row.records.length,0)
    return {rows,dist,tx,meta:json.source,summary:`Distribución: ${dist?.period ? fechaEs(dist.period) : 'período no publicado'} · ${positioned} barras situadas en ${rows.length} puntos de coordenadas coincidentes. Transporte CNMC: ${tx?.status==='available' ? `${tx.records.length} registros` : 'sin datos publicados (no equivale a cero MW)'}.`}
  }
  const plan = async () => {
    const json = await fetchGrid(GRID_URL.planning)
    if (json.schema_version !== 1 || !Array.isArray(json.records) || json.features?.type !== 'FeatureCollection') throw new Error('Formato H2030 no reconocido')
    const byId = new Map(json.records.map(r=>[r.id,r]))
    const rows = (json.features.features ?? []).filter(f=>f.geometry?.type==='Point' && f.properties?.geometry_precision==='proxy_nudo_existente' && isCoordinate(...f.geometry.coordinates)).map(f=>({
      id:f.properties.substation_id,lon:f.geometry.coordinates[0],lat:f.geometry.coordinates[1],name:f.properties.name ?? f.properties.substation_id,
      records:(f.properties.record_ids ?? []).map(id=>byId.get(id)).filter(Boolean),siteIds:new Set(f.properties.site_ids ?? []),
    }))
    return {rows,meta:json.source,groups:json.groups,summary:`Plan aprobado ${fechaEs(json.source?.approved)} · ${rows.length} subestaciones vinculadas. No se dibujan trazados futuros ni localizaciones inferidas.`}
  }
  const loaders = { acceso:access,cnmc,plan }
  function open(name,id) {
    const data = all.get(name)
    const row = data?.rows.find(r=>String(r.id)===String(id))
    if (!row) return
    if (name==='acceso') {
      const visible = accessStatus(data.meta)
      const rows = row.records.map(n=>`<tr><td><a href="/red-electrica/#nudo-${encodeURIComponent(n.id)}">${cell(n.nudo)} · ${cell(n.tension_kv)} kV</a></td><td>${e(mwEs(n.disponible_criterio_general_demanda_mw?.cep_ch))}</td><td>${e(mwEs(n.disponible_criterio_general_demanda_mw?.cep_sh))}</td><td>${e(mwEs(n.disponible_criterio_general_demanda_mw?.no_cep))}</td><td>${e(mwEs(n.otorgada_demanda_rdt_mw))}</td><td>${e(mwEs(n.solicitada_en_curso_demanda_rdt_mw))}</td></tr>`).join('')
      openPanel(`<span class="etiqueta">REE · Demanda de transporte</span><h2>${cell(row.name)}</h2><p class="nota pequeno">${e(visible.text)}</p><div class="tabla-mini"><table><thead><tr><th>A cada nudo</th><th>CEP CH</th><th>CEP SH</th><th>No CEP</th><th>Otorgada</th><th>En curso</th></tr></thead><tbody>${rows}</tbody></table></div><p class="pequeno silencio">MW de acceso, no de IT. Los tres criterios son alternativas técnicas; los márgenes de nudos no se suman.</p>${sourceText(ACCESS_SOURCE,'Fuente REE y aviso de vigencia')}<p><a href="/red-electrica/#nudos">Explorar todos los nudos</a></p>`)
    } else if (name==='cnmc') {
      const records = row.records.map(r=>`<div class="detalle-gpu"><h3>${cell(r.name)}</h3><p class="pequeno silencio">${cell(r.municipality)} · ${cell(r.province)} · ${cell(r.id)}</p><dl class="detalle"><dt>Distribuidora</dt><dd>${cell(r.operator)}</dd><dt>Tensión</dt><dd>${r.voltageKv == null ? 'No publicada' : `${cell(r.voltageKv)} kV`}</dd><dt>Capacidad disponible</dt><dd>${e(mwEs(r.capacityAvailableMw))}</dd><dt>Capacidad ocupada</dt><dd>${e(mwEs(r.capacityOccupiedMw))}</dd><dt>Admitida no evaluada</dt><dd>${e(mwEs(r.capacityPendingMw))}</dd><dt>Reserva</dt><dd>${flag(r.reserved)}</dd><dt>Nudo cero</dt><dd>${flag(r.zeroNode)}</dd></dl></div>`).join('')
      const nombre = row.records.length === 1 ? row.records[0].name : `${row.records.length} barras con las mismas coordenadas`
      openPanel(`<span class="etiqueta">CNMC · Distribución</span><h2>${cell(nombre)}</h2><p class="pequeno silencio">Período ${e(fechaEs(data.dist?.period))} · ${row.records.length} barras · mayor margen publicado: <strong>${e(mwEs(row.maxAvailableMw))}</strong> (máximo individual, no suma).</p><p class="nota pequeno">${row.band==='mixed'?'Los valores de estas barras tienen estados distintos. ':''}La coincidencia exacta de las coordenadas de la fuente no identifica por sí sola el mismo nudo físico.</p>${records}<p class="pequeno silencio">Capacidad declarada a CNMC por la distribuidora, no MW IT ni permiso individual. No acredita capacidad firme para un CPD ni puede agregarse con otros nudos.</p>${sourceText(data.dist?.sourceUrl ?? data.meta?.url ?? CNMC_SOURCE,'Datos originales de distribución')}<p><a href="/red-electrica/#cnmc-acceso">Abrir el explorador CNMC</a></p>`)

    } else if (name==='plan') {
      const records = row.records.map(r=>{const localNodes=(r.substation_matches??[]).filter(m=>m.id===row.id);const localLinks=(r.site_links??[]).filter(l=>row.siteIds.has(l.site_id)&&localNodes.some(m=>normalizar(m.nudo)===normalizar(l.nudo)&&m.tension_kv===l.tension_kv));return `<li><strong>${cell(r.name)}</strong><small>${cell(PLAN_STAGES[r.stage] ?? r.stage)} · ${cell(r.forecast_raw || r.estimated_year)} · ${e((r.voltage_kv ?? []).join(' / '))} kV · pág. ${cell(r.page)}</small>${link(r.url ?? data.meta?.url ?? PLAN_SOURCE,'Documento original')}${localLinks.length?`<small>${localLinks.map(l=>`<a href="/proyecto/${encodeURIComponent(l.site_id)}/#conexion-electrica">Nudo compartido con ${cell(l.site_id)}</a>: ${cell(l.scope)}; no asignación de obra acreditada.`).join('<br>')}</small>`:''}</li>`}).join('')
      openPanel(`<span class="etiqueta">H2030 · Actuaciones documentadas</span><h2>${cell(row.name)}</h2><p class="nota pequeno">El punto es un proxy de una subestación existente vinculada, no necesariamente el lugar de obra ni un futuro trazado. El nudo compartido tampoco asigna la actuación a un CPD. Planificación no es ejecución.</p><div class="detalle-gpu"><ul>${records}</ul></div>${sourceText(data.meta?.url??PLAN_SOURCE,'Plan H2030 aprobado')}<p><a href="/red-electrica/#plan-h2030">Explorar actuaciones</a></p>`)
    }
  }
  async function load(name) {
    setStatus(name,'Cargando fuente…')
    // Reuse fetched data after a style change but rebuild layers.
    let data = all.get(name)
    if (!data) { data = await loaders[name](); all.set(name,data) }
    const map = getMap()
    const layer = `grid-${name}-point`
    const source = `grid-${name}`
    remove([layer],[source])
    map.addSource(source,{type:'geojson',data:points(data.rows)})
    // Fixed-size diamonds/crosses unlike CPD capacity circles. Status governs
    // fill, not radius; a distinct ring separates it from underlying markers.
    const pixels = 28
    const canvas = document.createElement('canvas');canvas.width=canvas.height=pixels
    const ctx = canvas.getContext('2d')
    for (const band of ['positive','zero','negative','unknown','mixed']) {
      const image = `grid-${name}-${band}`
      if(map.hasImage(image)) continue
      ctx.clearRect(0,0,pixels,pixels)
      ctx.beginPath()
      if(name==='plan') { ctx.moveTo(14,3);ctx.lineTo(25,14);ctx.lineTo(14,25);ctx.lineTo(3,14);ctx.closePath() }
      else if(name==='cnmc') { ctx.rect(5,5,18,18) }
      else { ctx.beginPath();ctx.arc(14,14,10,0,Math.PI*2) }
      ctx.fillStyle = name==='plan' ? (isDark()?'#9b93e1':'#6752ae') : band==='unknown' ? dark() : hex(band)
      ctx.fill();ctx.strokeStyle=ring();ctx.lineWidth=2;ctx.stroke()
      if(name==='acceso') {ctx.beginPath();ctx.moveTo(8,14);ctx.lineTo(20,14);ctx.strokeStyle=band==='unknown'?ring():'#fff';ctx.lineWidth=2;ctx.stroke()}
      if(name==='plan') {ctx.beginPath();ctx.moveTo(8,14);ctx.lineTo(20,14);ctx.moveTo(14,8);ctx.lineTo(14,20);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}
      map.addImage(image,ctx.getImageData(0,0,pixels,pixels),{pixelRatio:2})
    }
    map.addLayer({id:layer,type:'symbol',source,layout:{'icon-image':['concat',`grid-${name}-`,['get','band']],'icon-size':name==='cnmc'?['interpolate',['linear'],['zoom'],4,.40,7,.6,11,1.05]:['interpolate',['linear'],['zoom'],4,.66,9,1.05],'icon-allow-overlap':false,'icon-ignore-placement':true},...(name==='cnmc'?{paint:{'icon-opacity':['interpolate',['linear'],['zoom'],4,.53,8,.85,11,1]}}:{})},'sitios-borde')
    // Distribution bars remain recessive at Spanish scale; other official
    // layers and CPD circles retain visual priority even if toggled earlier.
    if(map.getLayer('grid-cnmc-point'))map.moveLayer('grid-cnmc-point',map.getLayer('grid-acceso-point')?'grid-acceso-point':map.getLayer('grid-plan-point')?'grid-plan-point':'sitios-borde')
    handlers(layer,id=>open(name,id))
    setStatus(name,data.summary)
  }
  return {load, status, setStatus}
}
