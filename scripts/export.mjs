// Exporta desde SQLite los ficheros estáticos que consume el sitio Astro.
// Nada de esto se consulta en tiempo de ejecución: el sitio es estático.
import { mkdirSync, writeFileSync, existsSync, readFileSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'
import YAML from 'yaml'
import Database from 'better-sqlite3'
import { RAIZ } from './load.mjs'
import { resumirPotencia, resumirPorEtapa, sumarCartera } from './potencia.mjs'
import { ETAPAS_CAPACIDAD, propiedadesCapacidad } from '../src/lib/capacidad.js'
import { ESTADOS, TIPOS_CAPACIDAD, PRECISIONES } from './schema.mjs'
import { prepararActualizaciones } from './actualizaciones.mjs'
import { inventarioComputo } from '../src/lib/computo.js'
import { gpuDocumentadas, evidenciaGpu } from '../src/lib/naturaleza-instalacion.js'
import { cargarClasificacion } from './clasificacion-instalaciones.mjs'
import { estadoFuente, prepararRevision } from './revision.mjs'
import { informeFuentes } from './source-report.mjs'
import { informeSeguimiento, fusionarHistorial } from './source-review.mjs'
import { createHash } from 'node:crypto'
import { cargarContexto, conciliarRegistro } from './contexto.mjs'
import { exportarCapasGrid } from './export-grid-context.mjs'
import { buildH2030 } from './h2030.mjs'

// src/data alimenta las páginas en tiempo de build; public/datos se sirve tal
// cual al navegador (mapa) y es además la descarga de datos abiertos.
const SALIDA = join(RAIZ, 'src/data')
const PUBLICO = join(RAIZ, 'public/datos')
mkdirSync(SALIDA, { recursive: true })
mkdirSync(PUBLICO, { recursive: true })

// Centroides municipales cacheados: sirven para situar en el mapa lo que solo
// se conoce a nivel de municipio, siempre marcado como derivado.
const centroides = existsSync(join(RAIZ, 'data/geo/municipios.json'))
  ? JSON.parse(readFileSync(join(RAIZ, 'data/geo/municipios.json'), 'utf8'))
  : {}
const centroideDe = (municipio, provincia) => {
  if (!municipio) return null
  const c =
    centroides[`${municipio}|${provincia ?? ''}`.toLowerCase()] ??
    Object.values(centroides).find((v) => v.municipio === municipio && v.lat != null)
  return c?.lat != null ? c : null
}

// Estado de cada enlace según la última comprobación (npm run refresh).
const huellas = existsSync(join(RAIZ, 'data/huellas.json'))
  ? JSON.parse(readFileSync(join(RAIZ, 'data/huellas.json'), 'utf8'))
  : {}
const estadoEnlace = (url) => {
  return estadoFuente(huellas[url])
}

const db = new Database(join(RAIZ, 'build/datacenters.db'), { readonly: true })
const q = (sql, ...a) => db.prepare(sql).all(...a)

const agrupar = (filas, clave) => {
  const m = new Map()
  for (const f of filas) {
    if (!m.has(f[clave])) m.set(f[clave], [])
    m.get(f[clave]).push(f)
  }
  return m
}

const alias = agrupar(q('SELECT * FROM alias'), 'sitio_id')
const potencias = agrupar(q('SELECT * FROM potencias ORDER BY idx'), 'sitio_id')
const fases = agrupar(q('SELECT * FROM fases ORDER BY idx'), 'sitio_id')
const incert = agrupar(q('SELECT * FROM incertidumbres ORDER BY idx'), 'sitio_id')
const empleos = agrupar(q('SELECT * FROM empleo ORDER BY idx'), 'sitio_id')
const energias = agrupar(q('SELECT * FROM energia ORDER BY idx'), 'sitio_id')
const computos = agrupar(q('SELECT * FROM computo ORDER BY idx'), 'sitio_id')
const fuentes = agrupar(q('SELECT * FROM fuentes'), 'sitio_id')
const respaldos = agrupar(q('SELECT * FROM respaldos'), 'sitio_id')

const sitios = q('SELECT * FROM sitios ORDER BY nombre').map((s) => {
  const pot = (potencias.get(s.id) ?? []).map((p) => ({
    tipo: p.tipo,
    valor_mw: p.valor_mw,
    valor_mw_max: p.valor_mw_max,
    valor_mva: p.valor_mva,
    acumulado: Boolean(p.acumulado),
    ambito: p.ambito,
    edificio: p.edificio,
    referencia: p.referencia,
    estado_asociado: p.estado_asociado,
    fecha_dato: p.fecha_dato,
    nota: p.nota,
    fuentes: (respaldos.get(s.id) ?? []).filter((r) => r.campo === `potencia[${p.idx}]`).map((r) => r.fuente_id),
  }))

  const respaldoDe = (campo) =>
    (respaldos.get(s.id) ?? []).filter((r) => r.campo === campo).map((r) => r.fuente_id)

  const disputada = (incert.get(s.id) ?? []).some((u) => u.campo === 'potencia')
  const potenciaPorEtapa = resumirPorEtapa(pot, { disputada })
  return {
    id: s.id,
    nombre: s.nombre,
    alias: (alias.get(s.id) ?? []).map((a) => a.alias),
    tipo: s.tipo,
    operador: s.operador,
    propietario: s.propietario,
    cliente_ancla: s.cliente_ancla,
    modelo: s.modelo,
    ubicacion: {
      municipio: s.municipio,
      provincia: s.provincia,
      ccaa: s.ccaa,
      direccion: s.direccion,
      lat: s.lat,
      lon: s.lon,
      precision: s.precision_coord,
      no_derivar: Boolean(s.no_derivar),
      fuentes: respaldoDe('ubicacion'),
    },
    estado: s.estado,
    estado_detalle: s.estado_detalle,
    estado_fuentes: respaldoDe('estado'),
    fecha_puesta_en_servicio: s.fecha_puesta_en_servicio,
    potencia: pot,
    // La marca `disputada` sale de las incertidumbres declaradas, no de las
    // cifras: es el único camino por el que un choque entre tipos de potencia
    // llega al agregado. Ver la regla 4b de potencia.mjs.
    resumen_potencia: potenciaPorEtapa.operativa,
    etapa_resumen_potencia: 'operativa',
    potencia_por_etapa: potenciaPorEtapa,
    resumen_potencia_documentada: resumirPotencia(pot, { disputada }),
    fases: (fases.get(s.id) ?? []).map((f) => ({
      nombre: f.nombre,
      estado: f.estado,
      fecha_puesta_en_servicio: f.fecha_puesta_en_servicio,
      superficie_m2: f.superficie_m2,
      nota: f.nota,
      fuentes: respaldoDe(`fases[${f.idx}]`),
    })),
    conexion_electrica: s.subestacion || s.tension_kv || s.mw_solicitados != null || s.mw_concedidos != null || s.conexion_nota
      ? {
          subestacion: s.subestacion,
          tension_kv: s.tension_kv,
          titular_red: s.titular_red,
          mw_solicitados: s.mw_solicitados,
          mw_concedidos: s.mw_concedidos,
          nota: s.conexion_nota,
          fuentes: respaldoDe('conexion_electrica'),
        }
      : null,
    superficie_parcela_m2: s.superficie_parcela_m2,
    superficie_construida_m2: s.superficie_construida_m2,
    inversion_anunciada_eur: s.inversion_anunciada_eur,
    refrigeracion: s.refrigeracion,
    agua: s.agua_circuito || s.agua_sistema || s.agua_consumo_m3_ano || s.agua_consumo_m3_dia || s.agua_wue_l_kwh
      ? {
          circuito: s.agua_circuito,
          sistema: s.agua_sistema,
          origen: s.agua_origen,
          consumo_m3_ano: s.agua_consumo_m3_ano,
          consumo_m3_dia: s.agua_consumo_m3_dia,
          wue_l_kwh: s.agua_wue_l_kwh,
          nota: s.agua_nota,
          fuentes: respaldoDe('agua'),
        }
      : null,
    energia: (energias.get(s.id) ?? []).map((e) => ({
      consumo_gwh_ano: e.consumo_gwh_ano,
      referencia: e.referencia,
      fecha_dato: e.fecha_dato,
      nota: e.nota,
      fuentes: respaldoDe(`energia[${e.idx}]`),
    })),
    computo: (computos.get(s.id) ?? []).map((c) => ({
      tipo: c.tipo,
      modalidad: c.modalidad,
      ambito: c.ambito,
      sistema: c.sistema,
      operador_computo: c.operador_computo,
      modelo: c.modelo,
      unidades: c.unidades,
      tipo_unidad: c.tipo_unidad,
      nodos: c.nodos,
      rendimiento: c.rendimiento,
      rendimiento_unidad: c.rendimiento_unidad,
      rendimiento_tipo: c.rendimiento_tipo,
      rendimiento_precision: c.rendimiento_precision,
      estado: c.estado,
      fecha_dato: c.fecha_dato,
      nota: c.nota,
      fuentes: respaldoDe(`computo[${c.idx}]`),
    })),
    empleo: (empleos.get(s.id) ?? []).map((e) => ({
      tipo: e.tipo,
      valor: e.valor,
      referencia: e.referencia,
      fecha_dato: e.fecha_dato,
      nota: e.nota,
      fuentes: respaldoDe(`empleo[${e.idx}]`),
    })),
    enlaces_proyecto: JSON.parse(s.enlaces_proyecto ?? '[]'),
    incertidumbres: (incert.get(s.id) ?? []).map((u) => ({
      campo: u.campo,
      descripcion: u.descripcion,
      fuentes: respaldoDe(`incertidumbres[${u.idx}]`),
    })),
    confianza: s.confianza,
    ultima_verificacion: s.ultima_verificacion,
    fuentes: (fuentes.get(s.id) ?? []).map((f) => ({
      id: f.id,
      url: f.url,
      titulo: f.titulo,
      editor: f.editor,
      tipo: f.tipo,
      fecha_publicacion: f.fecha_publicacion,
      fecha_consulta: f.fecha_consulta,
      cita: f.cita,
      enlace: estadoEnlace(f.url),
    })),
  }
})

// Mantener la clasificación en las descargas, sin modificar potencia ni hardware.
const { clasificaciones, incidencias: incidenciasClasificacion } = cargarClasificacion(RAIZ, sitios)
if (incidenciasClasificacion.some((i) => i.nivel === 'error')) throw new Error(incidenciasClasificacion.filter((i) => i.nivel === 'error').map((i) => i.msg).join('; '))
for (const s of sitios) {
  Object.assign(s, clasificaciones.get(s.id))
  s.gpu_evidencia = evidenciaGpu(gpuDocumentadas(s))
}

// --- vistas derivadas --------------------------------------------------------

const normaliza = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const porClave = (clave) => {
  const m = new Map()
  for (const s of sitios) {
    const v = clave(s)
    if (!v) continue
    if (!m.has(v)) m.set(v, [])
    m.get(v).push(s)
  }
  return m
}

const carteraDe = (lista) => {
  // Un proyecto cancelado no es capacidad de la cartera. Sus cifras se conservan
  // en la ficha como lectura histórica, pero sumarlas aquí infla el total y, en
  // el caso de una capacidad revendida a otro promotor, la cuenta dos veces.
  const vigentes = lista.filter((s) => s.estado !== 'cancelado')
  return {
    emplazamientos: lista.length,
    emplazamientos_en_potencia: vigentes.length,
    por_estado: Object.fromEntries(
      ESTADOS.map((e) => [e, lista.filter((s) => s.estado === e).length]).filter(([, n]) => n > 0),
    ),
    // Solo se agregan las magnitudes que describen la capacidad del centro: los
    // grupos de respaldo y la generación asociada quedan fuera de todo total.
    potencia: Object.fromEntries(TIPOS_CAPACIDAD.map((t) => [t, sumarCartera(vigentes, t)])),
    etapa_potencia: 'operativa',
    potencia_por_etapa: Object.fromEntries(Object.keys(ETAPAS_CAPACIDAD).map((etapa) => [
      etapa, Object.fromEntries(TIPOS_CAPACIDAD.map((t) => [t, sumarCartera(vigentes, t, etapa)])),
    ])),
  }
}

const companias = [...porClave((s) => s.operador).entries()]
  .map(([nombre, lista]) => ({
    slug: normaliza(nombre),
    nombre,
    ...carteraDe(lista),
    ccaas: [...new Set(lista.map((s) => s.ubicacion.ccaa).filter(Boolean))].sort(),
    sitios: lista.map((s) => s.id),
  }))
  .sort((a, b) => b.emplazamientos - a.emplazamientos || a.nombre.localeCompare(b.nombre, 'es'))

const regiones = [...porClave((s) => s.ubicacion.ccaa).entries()]
  .map(([nombre, lista]) => ({
    slug: normaliza(nombre),
    nombre,
    ...carteraDe(lista),
    operadores: [...new Set(lista.map((s) => s.operador).filter(Boolean))].sort(),
    provincias: [...new Set(lista.map((s) => s.ubicacion.provincia).filter(Boolean))].sort(),
    sitios: lista.map((s) => s.id),
  }))
  .sort((a, b) => b.emplazamientos - a.emplazamientos || a.nombre.localeCompare(b.nombre, 'es'))

// Cobertura pendiente: pistas conocidas que aún no son fichas. No es dataset.
const pendientes = existsSync(join(RAIZ, 'data/pendientes.yaml'))
  ? YAML.parse(readFileSync(join(RAIZ, 'data/pendientes.yaml'), 'utf8'))
  : { proyectos: [], pistas: [] }

const red = q('SELECT datos FROM red_nodos').map((r) => JSON.parse(r.datos))
const actuaciones = q('SELECT datos FROM red_actuaciones').map((r) => JSON.parse(r.datos))
const capacidad = q('SELECT datos FROM red_capacidad').map((r) => JSON.parse(r.datos))
const renovables = q('SELECT datos FROM renovables').map((r) => JSON.parse(r.datos))
const normativa = q('SELECT datos FROM normativa').map((r) => JSON.parse(r.datos))

const geojson = (items, propiedades) => ({
  type: 'FeatureCollection',
  features: items
    .filter((i) => i.lat != null && i.lon != null)
    .map((i) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [i.lon, i.lat] },
      properties: propiedades(i),
    })),
})

let derivadas = 0
for (const s of sitios) {
  if (s.ubicacion.lat != null) continue
  // Hay fichas cuya fuente sitúa el emplazamiento lejos del casco urbano. Ahí
  // el centroide no es una aproximación: es una contradicción de la fuente.
  if (s.ubicacion.no_derivar) continue
  const c = centroideDe(s.ubicacion.municipio, s.ubicacion.provincia)
  if (!c) continue
  s.ubicacion.lat = c.lat
  s.ubicacion.lon = c.lon
  s.ubicacion.precision = 'municipio'
  s.ubicacion.coordenada_derivada = true
  derivadas++
}

const sitiosGeo = geojson(
  sitios.map((s) => ({ ...s, lat: s.ubicacion.lat, lon: s.ubicacion.lon })),
  (s) => ({
    id: s.id,
    nombre: s.nombre,
    operador: s.operador,
    estado: s.estado,
    ccaa: s.ubicacion.ccaa,
    municipio: s.ubicacion.municipio,
    modelo: s.modelo,
    confianza: s.confianza,
    naturaleza_instalacion: s.naturaleza_instalacion,
    gpu_evidencia: s.gpu_evidencia,
    precision: s.ubicacion.precision,
    coordenada_derivada: s.ubicacion.coordenada_derivada ?? false,
    mw_it: s.resumen_potencia.it?.valor_mw ?? null,
    mw_conexion: s.resumen_potencia.conexion_red?.valor_mw ?? null,
    mw_sin_tipo: s.resumen_potencia.no_especificado?.valor_mw ?? null,
    ...propiedadesCapacidad(s),
  }),
)

const redGeo = geojson(
  red.map((n) => ({ ...n, lat: n.lat ?? null, lon: n.lon ?? null })),
  (n) => ({
    id: n.id,
    nombre: n.nombre ?? n.id,
    tensiones_kv: Array.isArray(n.tensiones_kv) ? n.tensiones_kv.join('/') : (n.tension_kv ?? null),
    titular: n.titular ?? null,
    estado: n.estado ?? null,
    capacidad_acceso_demanda_mw: n.capacidad_acceso_demanda_mw ?? null,
    ccaa: n.ccaa ?? null,
    tipo_registro: n.tipo_registro ?? 'subestacion',
  }),
)

// A los activos renovables casi nunca se les publica coordenada; se sitúan en el
// centro de su municipio y se declara como tal.
for (const r of renovables) {
  if (r.lat != null) continue
  const c = centroideDe(r.municipio ?? r.municipios?.[0], r.provincia)
  if (!c) continue
  r.lat = c.lat
  r.lon = c.lon
  r.precision = 'municipio'
  r.coordenada_derivada = true
}

const renovablesGeo = geojson(renovables, (r) => ({
  id: r.id,
  nombre: r.nombre ?? r.id,
  tipo: r.tipo ?? null,
  potencia_mw: r.potencia_mw ?? null,
  capacidad_mwh: r.capacidad_mwh ?? null,
  promotor: r.promotor ?? null,
  contraparte_ppa: r.contraparte_ppa ?? null,
  tipo_vinculo: r.tipo_vinculo ?? null,
  estado: r.estado ?? null,
  coordenada_derivada: r.coordenada_derivada ?? false,
}))

const todasLasFuentes = new Map()
for (const s of sitios) {
  for (const f of s.fuentes) {
    const clave = f.url
    if (!todasLasFuentes.has(clave)) todasLasFuentes.set(clave, { ...f, usos: [] })
    todasLasFuentes.get(clave).usos.push(s.id)
  }
}

// --- centrales de generación -------------------------------------------------

// Inventario cacheado desde OpenStreetMap (scripts/fetch-osm-centrales.mjs) al
// que se le pega, cuando existe, la instantánea de generación real de ENTSO-E
// (scripts/fetch-entsoe-generacion.mjs). Las dos magnitudes viajan en campos
// distintos y no se combinan: la potencia instalada es una placa de
// características y la generación es lo que la máquina hizo un día concreto.
const RUTA_CENTRALES = join(RAIZ, 'data/generacion/centrales.geojson')
const RUTA_PRODUCCION = join(RAIZ, 'data/generacion/produccion.json')
const RUTA_UNIDADES = join(RAIZ, 'data/generacion/unidades.yaml')

const centrales = existsSync(RUTA_CENTRALES)
  ? JSON.parse(readFileSync(RUTA_CENTRALES, 'utf8'))
  : { type: 'FeatureCollection', metadata: null, features: [] }

const produccion = existsSync(RUTA_PRODUCCION) ? JSON.parse(readFileSync(RUTA_PRODUCCION, 'utf8')) : null
const unidadesPorCentral = new Map()
if (produccion && existsSync(RUTA_UNIDADES)) {
  const correspondencia = YAML.parse(readFileSync(RUTA_UNIDADES, 'utf8')) ?? {}
  const porEic = new Map(produccion.unidades.map((u) => [u.eic, u]))
  for (const [eic, idCentral] of Object.entries(correspondencia)) {
    const u = porEic.get(eic)
    if (!u) continue
    if (!unidadesPorCentral.has(idCentral)) unidadesPorCentral.set(idCentral, [])
    unidadesPorCentral.get(idCentral).push(u)
  }
}

for (const f of centrales.features) {
  const unidades = unidadesPorCentral.get(f.properties.id)
  if (!unidades?.length) {
    f.properties.generacion_mwh = null
    f.properties.generacion_punta_mw = null
    f.properties.bombeo_mwh = null
    f.properties.unidades = null
    continue
  }
  // Sumar los grupos de una misma central sí es legítimo: son la misma
  // magnitud, el mismo día y la misma unidad de medida.
  const suma = (campo) => {
    const v = unidades.map((u) => u[campo]).filter((n) => n != null)
    return v.length ? v.reduce((a, b) => a + b, 0) : null
  }
  f.properties.generacion_mwh = suma('mwh_dia')
  f.properties.generacion_punta_mw = suma('mw_punta')
  f.properties.bombeo_mwh = suma('mwh_bombeo')
  f.properties.unidades = unidades.map((u) => u.nombre).filter(Boolean).join(', ') || null
}

// La procedencia de la instantánea viaja con el GeoJSON para que la ficha pueda
// fechar la cifra en vez de presentarla como si fuese de ahora mismo.
centrales.generacion = produccion?.metadata ?? null

const conGeneracion = centrales.features.filter((f) => f.properties.generacion_mwh != null).length
const potenciaPorFuente = {}
for (const f of centrales.features) {
  const g = f.properties.fuente
  potenciaPorFuente[g] ??= { centrales: 0, mw: 0, sin_potencia: 0 }
  potenciaPorFuente[g].centrales++
  if (f.properties.potencia_mw == null) potenciaPorFuente[g].sin_potencia++
  else potenciaPorFuente[g].mw = Number((potenciaPorFuente[g].mw + f.properties.potencia_mw).toFixed(1))
}

const calidad = existsSync(join(RAIZ, 'build/calidad.json'))
  ? JSON.parse(readFileSync(join(RAIZ, 'build/calidad.json'), 'utf8'))
  : null

const resumen = {
  generado: new Date().toISOString().slice(0, 10),
  total_emplazamientos: sitios.length,
  con_coordenadas: sitios.filter((s) => s.ubicacion.lat != null).length,
  coordenadas_exactas: sitios.filter((s) => s.ubicacion.precision === 'exacta').length,
  coordenadas_derivadas: sitios.filter((s) => s.ubicacion.coordenada_derivada).length,
  // `coordenadas_exactas` y `coordenadas_derivadas` describen los dos extremos y
  // dejaban sin explicar el resto. Este desglose suma el total, y junto a
  // `calidad.emplazamientos_sin_coordenadas` —las fichas que no traen coordenada en
  // el YAML, de las que 21 reciben el centroide de su municipio— cierra la cuenta.
  por_precision: Object.fromEntries(
    PRECISIONES.map((p) => [p, sitios.filter((s) => s.ubicacion.precision === p).length]),
  ),
  por_confianza: Object.fromEntries(
    ['alta', 'media', 'baja'].map((c) => [c, sitios.filter((s) => s.confianza === c).length]),
  ),
  por_estado: Object.fromEntries(
    ESTADOS.map((e) => [e, sitios.filter((s) => s.estado === e).length]).filter(([, n]) => n > 0),
  ),
  cartera: carteraDe(sitios),
  en_servicio: carteraDe(
    sitios.filter((s) => ['operativo', 'parcialmente_operativo', 'ampliacion_en_construccion'].includes(s.estado)),
  ),
  en_desarrollo: carteraDe(
    sitios.filter((s) =>
      ['anunciado', 'en_tramitacion', 'permisos_concedidos', 'en_construccion'].includes(s.estado),
    ),
  ),
  companias: companias.length,
  regiones: regiones.length,
  nodos_red: red.length,
  actuaciones_red: actuaciones.length,
  nudos_con_capacidad: capacidad.length,
  activos_renovables: renovables.length,
  normas: normativa.length,
  normas_en_tramitacion: normativa.filter((n) =>
    ['audiencia_publica', 'en_tramitacion', 'propuesta', 'en_vigor_en_tramitacion', 'consulta_previa', 'adoptada_en_control'].includes(n.estado),
  ).length,
  centrales_generacion: centrales.features.length,
  centrales_con_potencia: centrales.features.filter((f) => f.properties.potencia_mw != null).length,
  centrales_con_generacion: conGeneracion,
  centrales_por_fuente: potenciaPorFuente,
  generacion_dia: produccion?.metadata?.dia ?? null,
  fuentes_distintas: todasLasFuentes.size,
  emplazamientos_con_incertidumbres: sitios.filter((s) => s.incertidumbres.length > 0).length,
  sin_region: sitios.filter((s) => !s.ubicacion.ccaa).length,
  calidad,
  pendientes: (pendientes.proyectos ?? []).length,
  pistas_abiertas: (pendientes.pistas ?? []).length,
}

const escribir = (nombre, datos, publico = true) => {
  const texto = JSON.stringify(datos, null, nombre.endsWith('.geojson') ? 0 : 1)
  writeFileSync(join(SALIDA, nombre), texto, 'utf8')
  if (publico) writeFileSync(join(PUBLICO, nombre), texto, 'utf8')
}

escribir('sitios.json', sitios)
escribir('companias.json', companias)
escribir('regiones.json', regiones)
escribir('red.json', red)
escribir('actuaciones.json', actuaciones)
escribir('capacidad.json', capacidad)
escribir('renovables.json', renovables)
escribir('normativa.json', normativa)
const contexto = cargarContexto(RAIZ, { sitios, normativa })
escribir('indicadores.json', contexto.indicadores)
escribir('acontecimientos.json', contexto.acontecimientos)
escribir('litigios.json', contexto.litigios)
escribir('omie-mensual.json', contexto.omie)
escribir('conciliacion.json', { generado: new Date().toISOString().slice(0, 10), ambitos: conciliarRegistro(sitios) })
escribir('fuentes.json', [...todasLasFuentes.values()].sort((a, b) => b.usos.length - a.usos.length))
escribir('resumen.json', resumen)
escribir('computo.json', inventarioComputo(sitios))
const revision = prepararRevision(
  YAML.parse(readFileSync(join(RAIZ, 'data/revision.yaml'), 'utf8')),
  {
    sitios, normativa, red, renovables, huellas, pendientes,
    borradores: existsSync(join(RAIZ, 'research/hallazgos.yaml')) ? YAML.parse(readFileSync(join(RAIZ, 'research/hallazgos.yaml'), 'utf8')) : [],
  },
)
escribir('revision.json', revision)
writeFileSync(join(RAIZ, 'research/informe-actualizacion.md'), informeFuentes(revision, { huellas }))
const rutaHistorial = join(RAIZ, 'data/seguimiento-fuentes.json')
if (existsSync(rutaHistorial)) {
  const historial = fusionarHistorial(JSON.parse(readFileSync(rutaHistorial, 'utf8')))
  escribir('seguimiento-fuentes.json', historial)
  writeFileSync(join(RAIZ, 'research/informe-evolucion-fuentes.md'), informeSeguimiento(historial))
}
const procedenciaCapacidad = YAML.parse(readFileSync(join(RAIZ, 'data/red/capacidad.yaml'), 'utf8'))
const archivoCapacidad = procedenciaCapacidad.archivo_original_ree
if (!/^capacidad-ree-\d{4}-\d{2}-\d{2}\.csv$/.test(archivoCapacidad ?? '')) throw new Error('Falta el archivo original de capacidad REE')
const csvCapacidad = join(RAIZ, 'data/red', archivoCapacidad)
if (createHash('sha256').update(readFileSync(csvCapacidad)).digest('hex') !== procedenciaCapacidad.sha256_csv_ree) throw new Error('El CSV de REE no coincide con su checksum')
copyFileSync(csvCapacidad, join(PUBLICO, archivoCapacidad))
escribir('capacidad-procedencia.json', {
  fecha_publicacion_dato: procedenciaCapacidad.fecha_publicacion_dato,
  archivo_original_ree: archivoCapacidad,
  sha256_csv_ree: procedenciaCapacidad.sha256_csv_ree,
  vigencia: procedenciaCapacidad.vigencia ?? null,
})
escribir('pendientes.json', pendientes)
escribir('sitios.geojson', sitiosGeo)
// Lista plana con TODOS los emplazamientos, también los que no tienen
// coordenadas: si no, desaparecerían del buscador por un hueco de la fuente.
escribir(
  'sitios-lista.json',
  sitios.map((s) => ({
    id: s.id,
    nombre: s.nombre,
    operador: s.operador,
    estado: s.estado,
    ccaa: s.ubicacion.ccaa,
    municipio: s.ubicacion.municipio,
    modelo: s.modelo,
    confianza: s.confianza,
    naturaleza_instalacion: s.naturaleza_instalacion,
    gpu_evidencia: s.gpu_evidencia,
    precision: s.ubicacion.precision,
    coordenada_derivada: s.ubicacion.coordenada_derivada ?? false,
    lat: s.ubicacion.lat,
    lon: s.ubicacion.lon,
    naturaleza_nota: s.naturaleza_nota,
    gpu_detalles: gpuDocumentadas(s),
    alias: s.alias,
    mw_it: s.resumen_potencia.it?.valor_mw ?? null,
    mw_conexion: s.resumen_potencia.conexion_red?.valor_mw ?? null,
    mw_sin_tipo: s.resumen_potencia.no_especificado?.valor_mw ?? null,
    ...propiedadesCapacidad(s),
  })),
)
// Índice de alias para que el buscador del mapa encuentre los nombres antiguos.
escribir('alias.json', Object.fromEntries(sitios.filter((s) => s.alias.length).map((s) => [s.id, s.alias])))
escribir('red.geojson', redGeo)
escribir('renovables.geojson', renovablesGeo)

// Geometría de líneas cacheada desde OpenStreetMap (ver scripts/fetch-osm-grid.mjs).
const lineas = join(RAIZ, 'data/red/lineas.geojson')
if (existsSync(lineas)) {
  copyFileSync(lineas, join(PUBLICO, 'lineas.geojson'))
} else {
  writeFileSync(join(PUBLICO, 'lineas.geojson'), JSON.stringify({ type: 'FeatureCollection', features: [] }), 'utf8')
}

// Centrales de generación: se publica el GeoJSON ya cruzado con la instantánea
// de ENTSO-E (ver scripts/fetch-osm-centrales.mjs y fetch-entsoe-generacion.mjs).
if (existsSync(RUTA_CENTRALES)) {
  writeFileSync(join(PUBLICO, 'centrales.geojson'), JSON.stringify(centrales), 'utf8')
} else {
  writeFileSync(join(PUBLICO, 'centrales.geojson'), JSON.stringify({ type: 'FeatureCollection', features: [] }), 'utf8')
}

// Contorno de costa para el mapa de reserva (ver scripts/fetch-contorno.mjs).
const contorno = join(RAIZ, 'data/geo/contorno.geojson')
if (existsSync(contorno)) copyFileSync(contorno, join(PUBLICO, 'contorno.geojson'))

// La tabla de la carrera de clústeres de IA se genera en analisis/clusters-ia.
const clustersIa = join(RAIZ, 'analisis/clusters-ia/data/clusters.csv')
if (existsSync(clustersIa)) copyFileSync(clustersIa, join(PUBLICO, 'clusters-ia.csv'))

// Capas opcionales oficiales: instantáneas independientes de los totales CPD.
exportarCapasGrid(RAIZ, PUBLICO)
escribir('grid-planning-h2030.json', buildH2030({ root: RAIZ, red, sitios, actuaciones }))

// La propia base SQLite se publica como descarga.
copyFileSync(join(RAIZ, 'build/datacenters.db'), join(PUBLICO, 'datacenters.db'))

// Los dossieres de investigación que son material publicable se copian a src
// para que Astro los renderice como páginas. Se generan, no se editan a mano.
const CONTENIDO = join(RAIZ, 'src/contenido')
mkdirSync(CONTENIDO, { recursive: true })
for (const doc of ['red-electrica', 'renovables', 'clusters-ia']) {
  const origen = join(RAIZ, `research/${doc}.md`)
  writeFileSync(
    join(CONTENIDO, `${doc}.md`),
    existsSync(origen) ? readFileSync(origen, 'utf8') : `# ${doc}\n\nDocumento pendiente.\n`,
    'utf8',
  )
}

// Solo se publican novedades revisadas, con destinos y fuentes comprobados.
const actualizaciones = prepararActualizaciones(
  YAML.parse(readFileSync(join(RAIZ, 'data/actualizaciones.yaml'), 'utf8')),
  { sitios, normativa },
)
for (const carpeta of [SALIDA, PUBLICO]) {
  writeFileSync(join(carpeta, 'actualizaciones.json'), JSON.stringify(actualizaciones, null, 2) + '\n')
}

// Las lecturas de cada norma —lo que cambia en la práctica, que es lo único
// interpretado de la sección— se escriben a mano en research/normativa/ y se
// copian junto al resto del contenido. Una norma sin lectura se publica igual:
// la ficha muestra los hechos y calla.
const CONTENIDO_NORMATIVA = join(CONTENIDO, 'normativa')
mkdirSync(CONTENIDO_NORMATIVA, { recursive: true })
const ORIGEN_NORMATIVA = join(RAIZ, 'research/normativa')
let lecturas = 0
for (const n of normativa) {
  const origen = join(ORIGEN_NORMATIVA, `${n.id}.md`)
  if (!existsSync(origen)) continue
  copyFileSync(origen, join(CONTENIDO_NORMATIVA, `${n.id}.md`))
  lecturas++
}
// Astro necesita al menos un fichero para que el glob de la ficha compile.
if (!lecturas) {
  writeFileSync(join(CONTENIDO_NORMATIVA, '_vacio.md'), 'Sin lecturas.\n', 'utf8')
}

// El informe de validación viaja al sitio para poder publicarlo tal cual.
const informe = join(RAIZ, 'research/informe-validacion.md')
writeFileSync(
  join(SALIDA, 'validacion.json'),
  JSON.stringify({ existe: existsSync(informe), texto: existsSync(informe) ? readFileSync(informe, 'utf8') : '' }),
  'utf8',
)

console.log(
  `Exportado a src/data: ${sitios.length} emplazamientos, ${companias.length} compañías, ` +
    `${regiones.length} regiones, ${red.length} nodos de red, ${renovables.length} renovables, ` +
    `${normativa.length} normas (${lecturas} con lectura), ` +
    `${todasLasFuentes.size} fuentes distintas`,
)
db.close()
