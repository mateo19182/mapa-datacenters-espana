import { GRID_URL, ACCESS_SOURCE, PLAN_SOURCE, CNMC_SOURCE, capacityBand, escapeGrid as e, fechaEs, fetchGrid, liveSeriesStatus, mwEs, normalizar, numberEs, PLAN_STAGES, NETWORK_LABEL, safeSource } from '../lib/grid-presentation.js'

const $ = (root,sel) => root.querySelector(sel)
const statusLabels = {fresh:'Actualizado',partial:'Parcial',stale:'Histórico · no actualizado',unavailable:'No disponible'}
const statusText = (root, text, state) => {const el=$(root,'[data-grid-status]');el.textContent=text;el.dataset.status=state ?? ''}
const link = (url,text) => `<a href="${e(safeSource(typeof url==='string'?url:url?.url))}" target="_blank" rel="noopener noreferrer">${e(text)}</a>`
const cell = value => e(value ?? 'No publicado')
const unit = (value,suffix,digits=2) => numberEs(value,digits)==null?'No publicado':`${numberEs(value,digits)} ${suffix}`
const source = value => typeof value==='string'?value:value?.url
const chart = (technologies) => {
  const values = (technologies ?? []).filter(t=>typeof t.mw==='number'&&Number.isFinite(t.mw)).sort((a,b)=>b.mw-a.mw)
  const max=Math.max(1,...values.map(t=>t.mw))
  return `<ul class="mix-list">${values.map(t=>`<li><span>${cell(t.label ?? t.id)}</span><strong>${e(unit(t.mw,'MW',1))}</strong>${t.mw>=0?`<meter min="0" max="${max}" value="${t.mw}" aria-label="${e(t.label ?? t.id)}: ${e(unit(t.mw,'MW',1))}"></meter>`:''}</li>`).join('')}</ul>`
}
const details = (v,price=false) => `${v?.timestamp?fechaEs(v.timestamp):'Sin fecha de medida'}${price&&v?.endTimestamp?` – ${fechaEs(v.endTimestamp)}`:''}`
const metric = (title,value,row,now,flags={}) => `<div class="grid-metric" data-status="${liveSeriesStatus(row,now,flags.price)}"><h3>${e(title)}</h3><strong>${e(value)}</strong><small><span class="grid-metric-status">${e(statusLabels[liveSeriesStatus(row,now,flags.price)])}</span><span class="grid-metric-time"> · ${e(details(row,flags.price))}${flags.extra?`<br>${e(flags.extra)}`:''}${source(row?.source)?` · ${link(source(row.source),'Fuente')}`:''}</span></small></div>`
function renderLive(root, snapshot, now=Date.now()) {
  const out=$(root,'[data-grid-live-body]')
  const compact=root.hasAttribute('data-grid-compact')
  if (!snapshot) {
    statusText(root,'No disponible','unavailable')
    out.innerHTML='<p class="pequeno silencio">La fuente no ha respondido. No se muestran valores inventados ni ceros.</p>'
    return
  }
  const {demand,generation,exchanges,price}=snapshot
  const checks=[demand,generation,exchanges].map(v=>liveSeriesStatus(v,now)).concat(liveSeriesStatus(price,now,true))
  const states=checks.filter(s=>s==='fresh').length
  const state=states===checks.length?'fresh':states?'partial':checks.includes('stale')?'stale':'unavailable'
  statusText(root,statusLabels[state],state)
  // If a row is stale it remains visible only with its exact timestamp and
  // historical label; never turn a stale series into a current value.
  const usable=(r,price=false)=>liveSeriesStatus(r,now,price)!=='unavailable'
  const demandValue=usable(demand)?unit(demand.actualMW,'MW',0):'No disponible'
  const exchange=usable(exchanges)&&typeof exchanges.netImportsMW==='number'?`${unit(Math.abs(exchanges.netImportsMW),'MW',0)} ${exchanges.netImportsMW<0?'exportación':exchanges.netImportsMW>0?'importación':'netos'}`:'No disponible'
  const priceValue=usable(price,true)?unit(price.spainEurMWh,'€/MWh'): 'No disponible'
  const genValues=usable(generation)?(generation.technologies??[]).filter(t=>typeof t.mw==='number'&&Number.isFinite(t.mw)):[]
  // Do not fabricate a total of partial categories or an energy measure.
  // Renewable technology classification remains local to the source records.
  const renewable=genValues.filter(t=>t.renewable===true).length
  const top = [...genValues].sort((a,b)=>b.mw-a.mw)[0]
  const generationValue=top ? `${top.label ?? top.id} · ${unit(top.mw,'MW',0)}` : 'No disponible'
  const mixExtra=genValues.length?`Tecnología con mayor generación publicada · ${genValues.length} tecnologías, ${renewable} identificadas como renovables` :''
  out.innerHTML=`<div class="grid-live-metrics">${metric('Demanda real',demandValue,demand,now,{extra:!compact&&usable(demand)?`Programada: ${unit(demand.scheduledMW,'MW',0)} · prevista: ${unit(demand.forecastMW,'MW',0)}`:''})}${metric('Precio España',priceValue,price,now,{price:true,extra:!compact&&usable(price,true)?`Portugal: ${unit(price.portugalEurMWh,'€/MWh')}`:''})}${metric('Intercambio neto internacional',exchange,exchanges,now,{extra:!compact&&usable(exchanges)?`Import.: ${unit(exchanges.importsMW,'MW',0)} · export.: ${unit(exchanges.exportsMW,'MW',0)}`:''})}${metric('Mayor generación publicada',generationValue,generation,now,{extra:compact?'':mixExtra})}</div>${!compact&&genValues.length?`<details open><summary>Generación por tecnología (MW, no energía)</summary>${chart(genValues)}<p class="pequeno silencio">Consumo de bombeo: ${e(unit(generation.pumpingConsumptionMW,'MW',0))} · consumo de baterías: ${e(unit(generation.batteryConsumptionMW,'MW',0))}. No se suman con la generación.</p></details>`:''}${!compact&&usable(exchanges)&&(exchanges.series??[]).length?`<details><summary>Intercambios por país · importación positiva</summary><ul>${exchanges.series.map(s=>`<li>${cell(s.country)}: ${e(unit(s.netImportsMW,'MW',0))} netos; entrada ${e(unit(s.importsMW,'MW',0))}, salida ${e(unit(s.exportsMW,'MW',0))}</li>`).join('')}</ul></details>`:''}${!compact?`<p class="pequeno silencio">Consulta al proveedor: ${e(fechaEs(snapshot.retrievedAt))}. Se actualiza como máximo cada 5 minutos mientras esta sección esté visible.</p>`:''}`
}
let inflight=null
let cached=null
let lastRequestAt=-Infinity
async function getLive(force=false) {
  if (inflight) return inflight
  if (Date.now()-lastRequestAt<5*60_000) return cached
  lastRequestAt=Date.now()
  inflight=(async()=>{
    const valid=s=>s?.schemaVersion===1&&s.scope==='national'
    try {const response=await fetchGrid('/api/grid-live-ree',{signal:AbortSignal.timeout(12_000)});if(valid(response)&&response.status!=='unavailable'){cached=response;return cached}}catch{}
    try {const response=await fetchGrid(GRID_URL.live,{signal:AbortSignal.timeout(10_000)});if(valid(response)){cached=response;return cached}}catch{}
    return cached
  })().finally(()=>{inflight=null})
  return inflight
}
function startLive(root) {
  if(root.dataset.gridStarted)return
  root.dataset.gridStarted='true'
  $(root,'[data-grid-expand]')?.addEventListener('click',event=>{const expanded=root.toggleAttribute('data-expanded');event.currentTarget.setAttribute('aria-expanded',String(expanded));event.currentTarget.textContent=expanded?'Menos':'Más'})
  let visible=false
  let timer
  const active=()=>visible&&!root.hidden&&document.visibilityState==='visible'
  const update=async()=>{if(!active())return;try {renderLive(root,await getLive())}catch{renderLive(root,null)}}
  const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;if(active()){update();if(!timer)timer=setInterval(update,5*60_000)}else{clearInterval(timer);timer=null}}, {rootMargin:'0px'})
  observer.observe(root)
  document.addEventListener('visibilitychange',()=>{if(active())update()})
  $(root,'[data-grid-refresh]')?.addEventListener('click',()=>{if(active()){update();const el=$(root,'[data-grid-status]');if(el&&Date.now()-lastRequestAt<5*60_000)el.title='Las consultas se limitan a una cada cinco minutos.'}})
}

const PAGE=20
function startExplorer(root, kind) {
  let page=0, json=null, loaded=false
  const out=$(root,'[data-grid-results]'), meta=$(root,'[data-grid-meta]')
  const prev=$(root,'[data-grid-prev]'), next=$(root,'[data-grid-next]'), pageText=$(root,'[data-grid-page]')
  const filter=name=>$(root,`[data-grid-${name}]`)?.value??''
  const addOptions=(name,values)=>{const sel=$(root,`[data-grid-${name}]`);if(!sel)return;for(const value of [...new Set(values.filter(v=>v!=null&&v!==''))].sort((a,b)=>String(a).localeCompare(String(b),'es',{numeric:true}))){const el=document.createElement('option');el.value=String(value);el.textContent=String(value);sel.append(el)}}
  const setSource=(url)=>{const anchor=$(root,'[data-grid-source]');if(anchor&&url)anchor.href=safeSource(url,anchor.href)}
  const render=()=>{
    if(!json)return
    const q=normalizar(filter('search'))
    let rows=[];let title='';let rowHTML
    if(kind==='cnmc'){
      const layer=json.layers.find(l=>l.network===filter('network'))
      if(!layer||layer.status!=='available'){
        statusText(root,'Sin datos publicados','unavailable');meta.textContent=`${NETWORK_LABEL[layer?.network]??'Red'} · Fuente no disponible. Cero registros devueltos no significa 0 MW de capacidad.`;out.innerHTML='<p class="nota">No hay registros publicados para esta capa. Para transporte, consulta por separado la edición REE y su aviso de vigencia.</p>';pageText.textContent='';prev.disabled=next.disabled=true;return
      }
      statusText(root,'Edición publicada','reported');setSource(layer.sourceUrl??json.source?.url)
      rows=(layer.records??[]).filter(r=>!q||normalizar([r.name,r.municipality,r.province,r.operator,r.operatorCode].join(' ')).includes(q)).filter(r=>!filter('band')||capacityBand(r.capacityAvailableMw)===filter('band')).filter(r=>!filter('province')||r.province===filter('province')).filter(r=>!filter('operator')||r.operator===filter('operator')).filter(r=>!filter('voltage')||String(r.voltageKv)===filter('voltage'))
      meta.textContent=`${NETWORK_LABEL[layer.network]} · Período ${fechaEs(layer.period)} · edición consultada ${fechaEs(json.source?.retrievedAt)} · ${numberEs(rows.length,0)} registros coincidentes. No se suman los MW.`
      title='<tr><th>Nudo</th><th>Distribuidora</th><th>kV</th><th>Disponible</th><th>Ocupada</th><th>Admitida no evaluada</th><th>Reserva / cero</th></tr>'
      rowHTML=r=>`<tr><td><strong>${cell(r.name)}</strong><small>${cell(r.municipality)} · ${cell(r.province)}${r.geometryStatus==='unusable'?' · Sin posición utilizable':''}</small></td><td>${cell(r.operator)}</td><td class="grid-num">${cell(r.voltageKv)}</td><td class="grid-num">${e(mwEs(r.capacityAvailableMw))}</td><td class="grid-num">${e(mwEs(r.capacityOccupiedMw))}</td><td class="grid-num">${e(mwEs(r.capacityPendingMw))}</td><td>${r.reserved===true?'Reservada':r.reserved===false?'No reservada':'No publicada'}<small>${r.zeroNode===true?'Nudo cero':r.zeroNode===false?'No marcado como cero':'Nudo cero no publicado'}</small></td></tr>`
    }else{
      const groups=new Map((json.groups??[]).map(g=>[g.id,g]))
      rows=(json.records??[]).filter(r=>!q||normalizar([r.name,r.category,groups.get(r.group_id)?.title].join(' ')).includes(q)).filter(r=>!filter('stage')||r.stage===filter('stage')).filter(r=>!filter('group')||r.group_id===filter('group'))
      meta.textContent=`Plan aprobado ${fechaEs(json.source?.approved)} · publicado ${fechaEs(json.source?.published)} · ${numberEs(rows.length,0)} actuaciones coincidentes. Años previstos no son fechas de entrada en servicio; vínculo con nudo no acredita asignación al CPD.`
      statusText(root,'Plan aprobado','reported');setSource(json.source?.url)
      title='<tr><th>Actuación</th><th>kV</th><th>Horizonte</th><th>Etapa</th><th>Documento original</th></tr>'
      rowHTML=r=>`<tr><td><strong>${cell(r.name)}</strong><small>${cell(groups.get(r.group_id)?.title??r.group_id)} · ${cell(r.category)}</small>${r.site_links?.length?`<small>${r.site_links.map(l=>`<a href="/proyecto/${encodeURIComponent(l.site_id)}/#conexion-electrica">Nudo compartido con ${e(l.site_id)}</a>: ${cell(l.scope)}; no asignación de obra acreditada.`).join('<br>')}</small>`:''}</td><td class="grid-num">${cell((r.voltage_kv??[]).join(' / ')||null)}</td><td>${cell(r.forecast_raw || r.estimated_year)}</td><td>${cell(PLAN_STAGES[r.stage]??r.stage)}</td><td>${link(r.url??json.source?.url??PLAN_SOURCE,`Página ${r.page??'sin publicar'}`)}</td></tr>`
    }
    const totalPages=Math.max(1,Math.ceil(rows.length/PAGE));page=Math.min(page,totalPages-1)
    prev.disabled=page<=0;next.disabled=page>=totalPages-1
    pageText.textContent=`Página ${page+1} de ${numberEs(totalPages,0)}`
    out.innerHTML=rows.length?`<table role="table"><thead role="rowgroup">${title}</thead><tbody role="rowgroup">${rows.slice(page*PAGE,(page+1)*PAGE).map(rowHTML).join('')}</tbody></table>`:'<p>No hay resultados para esos filtros.</p>'
    const headers=[...out.querySelectorAll('th')].map(th=>{th.scope='col';th.setAttribute('role','columnheader');return th.textContent})
    for(const tr of out.querySelectorAll('tr')){tr.setAttribute('role','row');[...tr.querySelectorAll('td')].forEach((td,i)=>{td.setAttribute('role','cell');td.dataset.label=headers[i]??''})}

  }
  for(const control of root.querySelectorAll('input,select')) control.addEventListener(control.tagName==='INPUT'?'input':'change',()=>{page=0;render()})
  prev.addEventListener('click',()=>{page--;render()});next.addEventListener('click',()=>{page++;render()})
  const load=async()=>{
    if(loaded)return;loaded=true;statusText(root,'Cargando…');out.innerHTML='<p>Cargando fuente…</p>'
    try{
      json=await fetchGrid(kind==='cnmc'?GRID_URL.cnmc:GRID_URL.planning)
      if(kind==='cnmc'){
        if(json.schemaVersion!==1||!Array.isArray(json.layers))throw new Error('schema')
        const records=json.layers.find(l=>l.network==='distribution')?.records??[]
        addOptions('province',records.map(r=>r.province));addOptions('operator',records.map(r=>r.operator));addOptions('voltage',records.map(r=>r.voltageKv))
      }else{
        if(json.schema_version!==1||!Array.isArray(json.records))throw new Error('schema')
        const select=$(root,'[data-grid-group]');for(const group of json.groups??[]){const el=document.createElement('option');el.value=group.id;el.textContent=group.title;select.append(el)}
      }
      render()
    }catch{loaded=false;json=null;statusText(root,'No disponible','unavailable');out.innerHTML='<p>La fuente no ha respondido. <button type="button" data-grid-retry>Reintentar</button></p>';$(root,'[data-grid-retry]').addEventListener('click',load)}
  }
  const observer=new IntersectionObserver(entries=>{if(entries[0]?.isIntersecting){load();observer.disconnect()}},{rootMargin:'350px'})
  observer.observe(root)
}
export function iniciarContextoRed() {
  for(const root of document.querySelectorAll('[data-grid-live]'))startLive(root)
  for(const root of document.querySelectorAll('[data-grid-cnmc]'))startExplorer(root,'cnmc')
  for(const root of document.querySelectorAll('[data-grid-plan]'))startExplorer(root,'plan')
}
