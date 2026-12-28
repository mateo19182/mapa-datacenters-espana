import { ETAPAS_CAPACIDAD, campoCapacidad } from '../lib/capacidad.js'
// `Map` se renombra para no pisar el Map nativo que usa este módulo.
import { Map as MapaGL, NavigationControl, AttributionControl, ScaleControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { coincideBusqueda } from '../lib/busqueda.js'
import { nombreProyecto } from '../lib/nombres.js'
import { crearCapasElectricas } from './grid-map.js'
import { accessStatus, ACCESS_SOURCE, GRID_URL, fetchGrid } from '../lib/grid-presentation.js'
import { NATURALEZA_ETIQUETA, GPU_EVIDENCIA_ETIQUETA, GPU_FILTRO_ETIQUETA, resumenGpu } from '../lib/naturaleza-instalacion.js'

// Vite publica el worker de MapLibre 6 como recurso del mismo origen.
setWorkerUrl(workerUrl)

// El mapa se alimenta de ficheros estáticos servidos desde /datos.
// Las capas pesadas (red de transporte) se piden solo al activarlas.

const COLOR_ESTADO = {
  operativo: '#1b7f5f',
  parcialmente_operativo: '#4da58b',
  ampliacion_en_construccion: '#4da58b',
  en_construccion: '#c1702a',
  permisos_concedidos: '#b9922a',
  en_tramitacion: '#7a6fa8',
  anunciado: '#5c83ad',
  paralizado: '#8a8a84',
  cancelado: '#a8423f',
  desconocido: '#a3a099',
}

const ETIQUETA_ESTADO = {
  operativo: 'Operativo',
  parcialmente_operativo: 'Parcialmente operativo',
  ampliacion_en_construccion: 'Operativo, ampliando',
  en_construccion: 'En construcción',
  permisos_concedidos: 'Permisos concedidos',
  en_tramitacion: 'En tramitación',
  anunciado: 'Anunciado',
  paralizado: 'Paralizado',
  cancelado: 'Cancelado',
  desconocido: 'Estado desconocido',
}

// Cinco colores y un neutro, no uno por combustible. La paleta está validada
// para daltonismo (separación mínima ΔE 13,1 sobre fondo claro y 12,7 sobre
// oscuro, en protanopia y deuteranopia), y eso deja de cumplirse a partir de
// seis tonos: por encima de ahí el color miente. Por eso carbón, gas y fuelóleo
// comparten grupo y la biomasa cae en «otras». El `plant:source` literal se
// conserva en la ficha, que es donde se lee sin depender de la vista.
const COLOR_FUENTE_CLARO = {
  solar: '#b99d14',
  hidraulica: '#5c80bc',
  eolica: '#42b2ae',
  nuclear: '#8b2979',
  fosil: '#a8523a',
  otra: '#77746c',
}

const COLOR_FUENTE_OSCURO = {
  solar: '#a28b23',
  hidraulica: '#405ec9',
  eolica: '#32a090',
  nuclear: '#a52280',
  fosil: '#ab2b06',
  otra: '#86837c',
}

const ETIQUETA_FUENTE = {
  solar: 'Solar',
  hidraulica: 'Hidráulica',
  eolica: 'Eólica',
  nuclear: 'Nuclear',
  fosil: 'Térmica fósil',
  otra: 'Otras y mixtas',
}

const METRICAS = {
  mw_it: 'MW IT',
  mw_conexion: 'MW de conexión',
  mw_sin_tipo: 'MW sin tipificar',
}

const oscuro = () => {
  const attr = document.documentElement.dataset.tema
  if (attr === 'oscuro') return true
  if (attr === 'claro') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

const ESTILO = () =>
  oscuro()
    ? 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
    : 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'

const $ = (sel, raiz = document) => raiz.querySelector(sel)
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)]

const estado = {
  metrica: 'mw_it',
  etapa: 'operativa',
  texto: '',
  estados: new Set(),
  ccaa: '',
  operador: '',
  modelo: '',
  confianza: '',
  naturaleza: '',
  gpu: '',
  minimo: 0,
  soloConMetrica: false,
  capas: { lineas: false, subestaciones: false, renovables: false, centrales: false, acceso: false, cnmc: false, plan: false, vivo: false },
}

const GRUPOS_ESTADO = {
  todos: [],
  operativos: ['operativo', 'ampliacion_en_construccion', 'parcialmente_operativo'],
  construccion: ['en_construccion', 'ampliacion_en_construccion'],
  proyectos: ['permisos_concedidos', 'en_tramitacion', 'anunciado'],
}
let mapa
let capasListas = false
// Si el estilo base no carga, el mapa de reserva no trae glifos y los rótulos
// de texto no pueden pintarse.
let conRotulos = true
let sitios = { type: 'FeatureCollection', features: [] }
let inventario = []
const cargadas = new Set()
// Registro completo de subestaciones y renovables, para las fichas emergentes.
const detalleRed = new Map()
const detalleRenovables = new Map()
const detalleCentrales = new Map()
let metadatosCentrales = null
let metadatosGeneracion = null
let procedenciaNudos = null
let gridElectricas

// --- expresiones de estilo ---------------------------------------------------

const colorPorEstado = [
  'match',
  ['get', 'estado'],
  ...Object.entries(COLOR_ESTADO).flat(),
  COLOR_ESTADO.desconocido,
]

// Radio proporcional a la raíz del valor: el área representa la magnitud.
const radioPorMetrica = (metrica) => [
  'interpolate',
  ['linear'],
  ['zoom'],
  4,
  ['case', ['==', ['get', metrica], null], 3, ['*', 0.55, ['sqrt', ['max', ['get', metrica], 1]]]],
  11,
  ['case', ['==', ['get', metrica], null], 6, ['*', 2.2, ['sqrt', ['max', ['get', metrica], 1]]]],
]

// Un solo color para toda la capa, no uno por tecnología. La capa de centrales
// ya colorea por tecnología, y su oro solar y el oro de aquí eran el mismo punto
// amarillo: con las dos encendidas no había manera de saber cuál era cuál. Estos
// veintitantos activos están en el mapa por su vínculo contractual con un centro
// de datos, no por su tecnología —que la ficha sigue diciendo—, así que el color
// que les corresponde es el de «activo vinculado», uno solo. El violeta está
// validado para convivir con los cinco de centrales sin confundirse con ninguno
// (ΔE 10,7 en protanopia y deuteranopia, sobre los dos fondos).
const COLOR_RENOVABLE_CLARO = '#a797f9'
const COLOR_RENOVABLE_OSCURO = '#9180d5'

const paletaFuente = () => (oscuro() ? COLOR_FUENTE_OSCURO : COLOR_FUENTE_CLARO)

const colorPorFuente = () => {
  const paleta = paletaFuente()
  return ['match', ['get', 'fuente'], ...Object.entries(paleta).flat(), paleta.otra]
}

// Radio proporcional a la raíz de la potencia: el área representa los MW, igual
// que en la capa de emplazamientos.
const radioPorPotencia = [
  'interpolate',
  ['linear'],
  ['zoom'],
  4,
  ['case', ['==', ['get', 'potencia_mw'], null], 1.4, ['*', 0.26, ['sqrt', ['max', ['get', 'potencia_mw'], 1]]]],
  11,
  ['case', ['==', ['get', 'potencia_mw'], null], 3.6, ['*', 0.95, ['sqrt', ['max', ['get', 'potencia_mw'], 1]]]],
]

function filtroMapLibre() {
  const f = ['all']
  if (estado.texto) f.push(['in', ['get', 'id'], ['literal', inventario.filter((p) => coincideTexto(p, indiceAlias)).map((p) => p.id)]])
  if (estado.estados.size) f.push(['in', ['get', 'estado'], ['literal', [...estado.estados]]])
  if (estado.ccaa) f.push(['==', ['get', 'ccaa'], estado.ccaa])
  if (estado.operador) f.push(['==', ['get', 'operador'], estado.operador])
  if (estado.modelo) f.push(['==', ['get', 'modelo'], estado.modelo])
  if (estado.confianza) f.push(['==', ['get', 'confianza'], estado.confianza])
  if (estado.naturaleza) f.push(['==', ['get', 'naturaleza_instalacion'], estado.naturaleza])
  if (estado.gpu) f.push(['in', ['get', 'gpu_evidencia'], ['literal', estado.gpu.split(',')]])
  if (estado.soloConMetrica) f.push(['!=', ['get', campoCapacidad(estado.metrica, estado.etapa)], null])
  if (estado.minimo > 0) f.push(['>=', ['coalesce', ['get', campoCapacidad(estado.metrica, estado.etapa)], -1], estado.minimo])
  return f.length > 1 ? f : null
}

// El texto se filtra en JS porque hay que mirar también los alias.
function coincideTexto(p, indiceAlias) {
  const campos = [p.nombre, nombreProyecto(p), p.operador, p.municipio, p.ccaa, indiceAlias.get(p.id), ...(p.gpu_detalles ?? []).flatMap((g) => [g.modelo, g.sistema])]
  return coincideBusqueda(estado.texto, campos.filter(Boolean).join(' '))
}

// --- interfaz ----------------------------------------------------------------

const indiceAlias = new Map()
const escapeHtml = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const categoriaInstalacion = (p) => NATURALEZA_ETIQUETA[p.naturaleza_instalacion] ?? NATURALEZA_ETIQUETA.no_acreditada
const categoriaGpu = (p) => GPU_EVIDENCIA_ETIQUETA[p.gpu_evidencia] ?? GPU_EVIDENCIA_ETIQUETA.sin_dato


function pintarLista() {
  const cont = $('#lista-resultados')
  if (!cont) return

  const visibles = inventario
    .filter((p) => coincideTexto(p, indiceAlias))
    .filter((p) => {
      if (estado.estados.size && !estado.estados.has(p.estado)) return false
      if (estado.ccaa && p.ccaa !== estado.ccaa) return false
      if (estado.operador && p.operador !== estado.operador) return false
      if (estado.modelo && p.modelo !== estado.modelo) return false
      if (estado.confianza && p.confianza !== estado.confianza) return false
      if (estado.naturaleza && p.naturaleza_instalacion !== estado.naturaleza) return false
      if (estado.gpu && !estado.gpu.split(',').includes(p.gpu_evidencia)) return false
      if (estado.soloConMetrica && p[campoCapacidad(estado.metrica, estado.etapa)] == null) return false
      if (estado.minimo > 0 && !(p[campoCapacidad(estado.metrica, estado.etapa)] >= estado.minimo)) return false
      return true
    })
    .sort((a, b) => (b[campoCapacidad(estado.metrica, estado.etapa)] ?? -1) - (a[campoCapacidad(estado.metrica, estado.etapa)] ?? -1))

  const sinCoordenadas = visibles.filter((p) => p.lat == null).length

  // Se dice cuántos hay y cuántos no pueden dibujarse: el mapa no es el censo.
  $('#recuento').textContent =
    visibles.length === inventario.length
      ? `${visibles.length} emplazamientos`
      : `${visibles.length} de ${inventario.length} emplazamientos`
  const fuera = $('#fuera-mapa')
  if (fuera) {
    fuera.textContent = sinCoordenadas
      ? `${sinCoordenadas} sin coordenadas`
      : ''
  }

  const conMetrica = visibles.filter((p) => p[campoCapacidad(estado.metrica, estado.etapa)] != null)
  const porEstado = new Map()
  for (const p of conMetrica) {
    const fila = porEstado.get(p.estado) ?? { total: 0, conDato: 0 }
    fila.total += p[campoCapacidad(estado.metrica, estado.etapa)]
    fila.conDato++
    porEstado.set(p.estado, fila)
  }
  $('#suma').innerHTML = conMetrica.length
    ? `<strong>${METRICAS[estado.metrica]} · ${ETAPAS_CAPACIDAD[estado.etapa]}</strong> · ${conMetrica.length} de ${visibles.length} publican esta magnitud.<br>${[...porEstado].map(([e, f]) => `${ETIQUETA_ESTADO[e]}: ${f.total.toLocaleString('es-ES', { maximumFractionDigits: 3 })} MW · ${f.conDato} fichas`).join('<br>')}`
    : `Sin ${METRICAS[estado.metrica]} de capacidad ${ETAPAS_CAPACIDAD[estado.etapa].toLocaleLowerCase('es')} publicados para este filtro.`
  const activos = ['operador', 'modelo', 'confianza'].filter((k) => estado[k]).length + Number(estado.estados.size > 0) + Number(estado.minimo > 0) + Number(estado.soloConMetrica) + Object.values(estado.capas).filter(Boolean).length
  const contadorFiltros = $('#filtros-activos')
  if (contadorFiltros) contadorFiltros.textContent = activos ? `· ${activos} activos` : ''
  for (const boton of $$('[data-grupo-estado]')) {
    const grupo = GRUPOS_ESTADO[boton.dataset.grupoEstado]
    boton.setAttribute('aria-pressed', String(grupo.length === estado.estados.size && grupo.every((e) => estado.estados.has(e))))
  }

  cont.innerHTML = visibles
    .slice(0, 300)
    .map((p) => {
      const v = p[campoCapacidad(estado.metrica, estado.etapa)]
      return `<li>
        <button class="fila-sitio" data-id="${p.id}" data-lon="${p.lon ?? ''}" data-lat="${p.lat ?? ''}" data-naturaleza="${p.naturaleza_instalacion ?? 'no_acreditada'}" data-gpu="${p.gpu_evidencia ?? 'sin_dato'}">
          <span class="fila-punto" style="background:${COLOR_ESTADO[p.estado] ?? COLOR_ESTADO.desconocido}"></span>
          <span class="fila-texto">
            <strong>${nombreProyecto(p)}</strong>
            <span class="silencio pequeno">${[p.operador, p.municipio, p.lat == null ? 'sin ubicar' : null].filter(Boolean).join(' · ')}</span>
            <span class="fila-naturaleza">${escapeHtml(categoriaInstalacion(p))}</span>
            <span class="fila-gpu" title="${escapeHtml(categoriaGpu(p))}">${escapeHtml(resumenGpu(p.gpu_detalles ?? []))}</span>
          </span>
          <span class="fila-mw">${v != null ? `${v.toLocaleString('es-ES')}<small> MW</small>` : '<span class="silencio">—</span>'}</span>
        </button>
      </li>`
    })
    .join('')
  if (!visibles.length) cont.innerHTML = '<li class="sin-resultados">Sin resultados. Prueba otro nombre o limpia los filtros.</li>'

  if (visibles.length > 300) {
    cont.insertAdjacentHTML(
      'beforeend',
      `<li class="silencio pequeno" style="padding:.6rem .8rem">Se muestran los 300 primeros. Afina el filtro para ver el resto.</li>`,
    )
  }

  $$('.fila-sitio', cont).forEach((b) =>
    b.addEventListener('click', () => {
      if (mapa && b.dataset.lat) {
        mapa.flyTo({ center: [Number(b.dataset.lon), Number(b.dataset.lat)], zoom: 12, duration: 800 })
      }
      if (window.matchMedia('(max-width: 900px)').matches) {
        $('#panel-filtros')?.classList.remove('abierto')
        const panel = $('#panel-filtros')
        if (panel) panel.inert = true
        $('#alternar-panel')?.setAttribute('aria-expanded', 'false')
        if ($('#alternar-panel')) $('#alternar-panel').textContent = 'Lista y filtros'
      }
      abrirFicha(b.dataset.id)
    }),
  )
}

function pintarMinimo() {
  const minimo = $('#filtro-minimo')
  if (!minimo) return
  minimo.max = String(Math.max(200, Math.ceil(Math.max(estado.minimo, ...inventario.map((p) => p[campoCapacidad(estado.metrica, estado.etapa)] ?? 0)) / 50) * 50))
  minimo.value = String(estado.minimo)
  minimo.style.setProperty('--relleno', `${(estado.minimo / Number(minimo.max)) * 100}%`)
  $('#valor-minimo').textContent = estado.minimo ? `${estado.minimo.toLocaleString('es-ES', { maximumFractionDigits: 3 })} MW` : 'sin mínimo'
}

function aplicar() {
  pintarMinimo()
  const filtro = filtroMapLibre()
  // `mapa?` y no `mapa`: si el lienzo no ha podido crearse, el panel y la lista
  // siguen funcionando como buscador. Los filtros no dependen del mapa.
  for (const capa of ['sitios-circulo', 'sitios-borde', 'sitios-etiqueta', 'sitios-naturaleza', 'sitios-gpu']) {
    if (!capasListas || !mapa?.getLayer(capa)) continue
    const condicion = capa === 'sitios-naturaleza'
      ? ['!=', ['get', 'naturaleza_instalacion'], 'cpd']
      : capa === 'sitios-gpu' ? ['in', ['get', 'gpu_evidencia'], ['literal', ['recuento', 'instalada', 'otra']]] : null
    mapa.setFilter(capa, condicion ? ['all', ...(filtro ? [filtro] : []), condicion] : filtro)
  }
  for (const capa of ['sitios-circulo', 'sitios-borde']) {
    if (capasListas && mapa?.getLayer(capa)) mapa.setPaintProperty(capa, 'circle-radius', radioPorMetrica(campoCapacidad(estado.metrica, estado.etapa)))
  }
  if (capasListas && mapa?.getLayer('sitios-circulo')) mapa.setPaintProperty('sitios-circulo', 'circle-opacity', ['case', ['==', ['get', campoCapacidad(estado.metrica, estado.etapa)], null], 0.1, ['==', ['get', 'coordenada_derivada'], true], 0.28, 0.55])
  pintarLista()
  guardarEnUrl()
}

function abrirFicha(id) {
  const p = inventario.find((x) => x.id === id)
  if (!p) return
  const filas = [
    ['Instalación', categoriaInstalacion(p)],
    ['Operador', p.operador],
    ['Ubicación', [p.municipio, p.ccaa].filter(Boolean).join(', ')],
    ...Object.entries(METRICAS).map(([metrica, etiqueta]) => { const valor = p[campoCapacidad(metrica, estado.etapa)]; return [`${etiqueta} · ${ETAPAS_CAPACIDAD[estado.etapa]}`, valor != null ? `${valor.toLocaleString('es-ES')} MW` : null] }),
  ].filter(([, v]) => v)

  panelHtml(`
    <span class="etiqueta estado-${p.estado}"><span class="punto"></span>${ETIQUETA_ESTADO[p.estado] ?? p.estado}</span>
    <h2>${nombreProyecto(p)}</h2>
    <dl class="detalle">
      ${filas.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}
    </dl>
    ${p.naturaleza_nota ? `<p class="pequeno silencio">${escapeHtml(p.naturaleza_nota)}</p>` : ''}
    <div class="detalle-gpu">
      <strong>${escapeHtml(categoriaGpu(p))}</strong>
      ${p.gpu_detalles?.length ? `<ul>${p.gpu_detalles.map((r) =>
        `<li><strong>${r.unidades == null ? '' : `${r.unidades.toLocaleString('es-ES')} × `}${escapeHtml(r.modelo)}</strong>
        <small>${escapeHtml([r.sistema, r.situacion, r.fecha ? `Dato: ${r.fecha}` : 'Sin fecha del dato', r.unidades == null ? 'Recuento GPU no publicado' : null, r.aviso].filter(Boolean).join(' · '))}</small></li>`
      ).join('')}</ul><p class="pequeno silencio">Registros documentales; las partes y sus sistemas no se suman.</p>`
      : '<p class="pequeno silencio">No hay información publicada en la ficha; no significa que el emplazamiento carezca de GPU.</p>'}
    </div>
    ${
      p.coordenada_derivada
        ? '<p class="pequeno silencio">Ubicación municipal; parcela sin confirmar.</p>'
        : p.precision !== 'exacta'
          ? `<p class="pequeno silencio">${p.precision === 'desconocida' ? 'Sin coordenadas.' : 'Ubicación aproximada.'}</p>`
          : ''
    }
    <a class="boton-ficha" href="/proyecto/${p.id}">Ver ficha →</a>
  `)
}

// --- estado en la URL --------------------------------------------------------

function guardarEnUrl() {
  const q = new URLSearchParams()
  if (estado.metrica !== 'mw_it') q.set('m', estado.metrica)
  if (estado.etapa !== 'operativa') q.set('etapa', estado.etapa)
  if (estado.texto) q.set('q', estado.texto)
  if (estado.estados.size) q.set('e', [...estado.estados].join(','))
  if (estado.ccaa) q.set('r', estado.ccaa)
  if (estado.operador) q.set('o', estado.operador)
  if (estado.modelo) q.set('t', estado.modelo)
  if (estado.confianza) q.set('c', estado.confianza)
  if (estado.naturaleza) q.set('instalacion', estado.naturaleza)
  if (estado.gpu) q.set('gpu', estado.gpu)
  if (estado.minimo) q.set('min', String(estado.minimo))
  if (estado.soloConMetrica) q.set('con', '1')
  const capas = Object.entries(estado.capas).filter(([, v]) => v).map(([k]) => k)
  if (capas.length) q.set('capas', capas.join(','))
  const s = q.toString()
  history.replaceState(null, '', s ? `?${s}` : location.pathname)
  for (const enlace of $$('[data-ver-listado]')) enlace.href = `/proyectos${s ? `?${s}` : ''}`
}

function leerDeUrl() {
  const q = new URLSearchParams(location.search)
  if (Object.hasOwn(METRICAS, q.get('m'))) estado.metrica = q.get('m')
  estado.etapa = Object.hasOwn(ETAPAS_CAPACIDAD, q.get('etapa')) ? q.get('etapa') : 'operativa'
  estado.texto = (q.get('q') ?? '').toLowerCase()
  if (q.get('e')) estado.estados = new Set(q.get('e').split(','))
  estado.ccaa = q.get('r') ?? ''
  estado.operador = q.get('o') ?? ''
  estado.modelo = q.get('t') ?? ''
  estado.confianza = q.get('c') ?? ''
  estado.naturaleza = Object.hasOwn(NATURALEZA_ETIQUETA, q.get('instalacion')) ? q.get('instalacion') : ''
  estado.gpu = Object.hasOwn(GPU_FILTRO_ETIQUETA, q.get('gpu')) ? q.get('gpu') : ''
  const minimoSolicitado = Number(q.get('min') ?? 0)
  estado.minimo = Number.isFinite(minimoSolicitado) ? Math.max(0, minimoSolicitado) : 0
  estado.soloConMetrica = q.get('con') === '1'
  for (const c of (q.get('capas') ?? '').split(',').filter(Boolean)) {
    if (Object.hasOwn(estado.capas, c)) estado.capas[c] = true
  }
}

// --- capas opcionales --------------------------------------------------------

// Al cambiar de estilo, MapLibre a veces conserva nuestras fuentes y capas (si
// consigue diferenciar los dos estilos) y a veces las borra. Volver a añadirlas
// sin más lanza «there is already a source with ID», así que se quitan primero.
function quitarSiEsta(capas, fuentes = []) {
  for (const c of capas) if (mapa.getLayer(c)) mapa.removeLayer(c)
  for (const f of fuentes) if (mapa.getSource(f)) mapa.removeSource(f)
}

// Los manejadores de eventos sobreviven a un cambio de estilo, que sí borra las
// capas: se registran una sola vez por capa para no abrir la ficha dos veces.
const conEventos = new Set()

function conManejadores(capa, abrir) {
  if (conEventos.has(capa)) return
  conEventos.add(capa)
  mapa.on('click', capa, (e) => abrir(e.features[0].properties.id))
  mapa.on('mouseenter', capa, () => (mapa.getCanvas().style.cursor = 'pointer'))
  mapa.on('mouseleave', capa, () => (mapa.getCanvas().style.cursor = ''))
}

async function cargarCapa(nombre) {
  if (cargadas.has(nombre)) return
  cargadas.add(nombre)

  if (['acceso','cnmc','plan'].includes(nombre)) {
    gridElectricas ??= crearCapasElectricas({getMap:()=>mapa,openPanel:panelHtml,handlers:conManejadores,remove:quitarSiEsta,isDark:oscuro})
    await gridElectricas.load(nombre)
    return
  }

  if (nombre === 'lineas') {
    const datos = await (await fetch('/datos/lineas.geojson')).json()
    quitarSiEsta(['lineas-trazado'], ['lineas'])
    mapa.addSource('lineas', { type: 'geojson', data: datos })
    mapa.addLayer(
      {
        id: 'lineas-trazado',
        type: 'line',
        source: 'lineas',
        paint: {
          'line-color': ['match', ['get', 'nivel'], '400', '#b3543f', '#7d8fa3'],
          'line-width': ['interpolate', ['linear'], ['zoom'], 5, ['match', ['get', 'nivel'], '400', 0.9, 0.5], 12, ['match', ['get', 'nivel'], '400', 2.4, 1.4]],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 5, 0.42, 9, 0.6],
        },
      },
      'sitios-borde',
    )
  }

  if (nombre === 'subestaciones') {
    const [datos, completo, meta] = await Promise.all([
      fetch('/datos/red.geojson').then((r) => r.json()),
      fetch('/datos/red.json').then((r) => r.json()),
      fetchGrid(GRID_URL.access).catch(()=>null),
    ])
    procedenciaNudos = meta
    for (const n of completo) detalleRed.set(n.id, n)
    quitarSiEsta(['subestaciones-simbolo'], ['subestaciones'])
    mapa.addSource('subestaciones', { type: 'geojson', data: datos })
    mapa.addLayer(
      {
        id: 'subestaciones-simbolo',
        type: 'symbol',
        source: 'subestaciones',
        minzoom: 4.5,
        layout: {
          'icon-image': 'cuadro-subestacion',
          'icon-allow-overlap': false,
          'icon-size': ['interpolate', ['linear'], ['zoom'], 5, 0.45, 11, 1],
          // Sin glifos, pedir texto tumbaría la capa entera y con ella los iconos.
          ...(conRotulos
            ? {
                'text-field': ['get', 'nombre'],
                'text-size': 10,
                'text-offset': [0, 1.1],
                'text-anchor': 'top',
                'text-optional': true,
              }
            : {}),
        },
        paint: {
          'text-color': oscuro() ? '#c9c6c0' : '#55524c',
          'text-halo-color': oscuro() ? '#15171a' : '#fbfaf8',
          'text-halo-width': 1.2,
          'text-opacity': ['interpolate', ['linear'], ['zoom'], 8.5, 0, 10, 0.85],
          'icon-opacity': ['interpolate', ['linear'], ['zoom'], 5, 0.55, 10, 0.9],
        },
      },
      'sitios-borde',
    )
    conManejadores('subestaciones-simbolo', abrirSubestacion)
  }

  if (nombre === 'centrales') {
    const datos = await (await fetch('/datos/centrales.geojson')).json()
    for (const f of datos.features) detalleCentrales.set(f.properties.id, f.properties)
    metadatosCentrales = datos.metadata ?? null
    metadatosGeneracion = datos.generacion ?? null
    quitarSiEsta(['centrales-circulo'], ['centrales'])
    mapa.addSource('centrales', { type: 'geojson', data: datos })
    mapa.addLayer(
      {
        id: 'centrales-circulo',
        type: 'circle',
        source: 'centrales',
        paint: {
          'circle-color': colorPorFuente(),
          'circle-radius': radioPorPotencia,
          // Dos cosas a la vez. Las centrales sin potencia declarada no se pueden
          // dibujar a escala, y en vez de darles un tamaño inventado se pintan
          // casi huecas: el punto dice «aquí hay una central» y el hueco dice «no
          // consta cuánta potencia». Y como son más de cinco mil puntos sobre un
          // mapa que trata de otra cosa, a escala nacional toda la capa queda
          // recesiva para que los centros de datos sigan leyéndose encima; gana
          // cuerpo al acercarse.
          'circle-opacity': [
            'interpolate',
            ['linear'],
            ['zoom'],
            4,
            ['case', ['==', ['get', 'potencia_mw'], null], 0.1, 0.4],
            8,
            ['case', ['==', ['get', 'potencia_mw'], null], 0.14, 0.62],
          ],
          'circle-stroke-width': ['case', ['==', ['get', 'potencia_mw'], null], 0.9, 0.5],
          'circle-stroke-color': colorPorFuente(),
          'circle-stroke-opacity': 0.85,
        },
      },
      'sitios-borde',
    )
    conManejadores('centrales-circulo', abrirCentral)
  }

  if (nombre === 'renovables') {
    const [datos, completo] = await Promise.all([
      fetch('/datos/renovables.geojson').then((r) => r.json()),
      fetch('/datos/renovables.json').then((r) => r.json()),
    ])
    for (const a of completo) detalleRenovables.set(a.id, a)
    quitarSiEsta(['renovables-circulo'], ['renovables'])
    mapa.addSource('renovables', { type: 'geojson', data: datos })
    mapa.addLayer({
      id: 'renovables-circulo',
      type: 'circle',
      source: 'renovables',
      paint: {
        'circle-color': oscuro() ? COLOR_RENOVABLE_OSCURO : COLOR_RENOVABLE_CLARO,
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 2.5, 11, 7],
        // Macizo, y atenuado cuando la coordenada es derivada. El hueco está
        // reservado en todo el sitio para «esta magnitud no se publica».
        'circle-opacity': ['case', ['==', ['get', 'coordenada_derivada'], true], 0.45, 0.7],
        'circle-stroke-width': 0.8,
        'circle-stroke-color': oscuro() ? '#15171a' : '#fbfaf8',
      },
    })
    conManejadores('renovables-circulo', abrirRenovable)
  }
}

const panelHtml = (contenido) => {
  const panel = $('#panel-detalle')
  const origen = document.activeElement
  panel.innerHTML = `<button class="cerrar" aria-label="Cerrar detalles">×</button>${contenido}`
  panel.hidden = false
  panel.setAttribute('role', 'dialog')
  const titulo = $('h2', panel)
  if (titulo) { titulo.id = 'titulo-detalle-mapa'; panel.setAttribute('aria-labelledby', titulo.id) }
  const cerrar = () => {
    panel.hidden = true
    const movil = window.matchMedia('(max-width: 900px)').matches
    const destino = movil ? $('#alternar-panel') : origen?.isConnected && origen !== document.body ? origen : $('#filtro-texto')
    destino?.focus()
  }
  $('.cerrar', panel).addEventListener('click', cerrar)
  panel.onkeydown = (evento) => {
    if (evento.key === 'Escape') { evento.stopPropagation(); cerrar() }
  }
  $('.cerrar', panel).focus({ preventScroll: true })
}

const mw = (v) => (v == null ? null : `${Number(v).toLocaleString('es-ES', { maximumFractionDigits: 3 })} MW`)

function abrirSubestacion(id) {
  const n = detalleRed.get(id)
  if (!n) return
  const nudos = n.nudos ?? []
  // La capacidad disponible se publica con tres criterios distintos; se muestran
  // los tres en lugar de elegir uno.
  const filaNudo = (u) => {
    const d = u.disponible_criterio_general_demanda_mw ?? {}
    return `<tr>
      <td>${escapeHtml(u.nudo)}</td>
      <td class="num">${mw(u.otorgada_demanda_rdt_mw) ?? '—'}</td>
      <td class="num">${mw(u.solicitada_en_curso_demanda_rdt_mw) ?? '—'}</td>
      <td class="num">${mw(d.cep_ch) ?? '—'}</td><td class="num">${mw(d.cep_sh) ?? '—'}</td><td class="num">${mw(d.no_cep) ?? '—'}</td>
    </tr>`
  }

  panelHtml(`
    <span class="etiqueta">Subestación</span>
    <h2>${n.nombre ?? n.id}</h2>
    <dl class="detalle">
      <dt>Tensiones</dt><dd>${Array.isArray(n.tensiones_kv) ? n.tensiones_kv.join(' / ') : (n.tension_kv ?? '—')} kV</dd>
      <dt>Titular</dt><dd>${n.titular ?? '—'}</dd>
      <dt>Ubicación</dt><dd>${[n.municipio, n.ccaa].filter(Boolean).join(', ') || '—'}</dd>
      <dt>Estado</dt><dd>${n.estado ?? '—'}</dd>
    </dl>
    ${
      nudos.length
        ? `<p class="pequeno silencio">Capacidad de acceso para <strong>demanda</strong> (no generación), según Red Eléctrica. ${escapeHtml(accessStatus(procedenciaNudos).text)}</p>
           <div class="tabla-mini"><table>
             <thead><tr><th>Nudo</th><th class="num">Otorgada</th><th class="num">En curso</th><th class="num">CEP CH</th><th class="num">CEP SH</th><th class="num">No CEP</th></tr></thead>
             <tbody>${nudos.map(filaNudo).join('')}</tbody>
           </table></div>
           <p class="pequeno silencio">Se mantienen separados los tres criterios y los valores nulos. MW de acceso, no MW IT; no se suman márgenes. <a href="${ACCESS_SOURCE}" target="_blank" rel="noopener noreferrer">Fuente REE y vigencia</a>.</p>`
        : '<p class="pequeno silencio">Sin datos de capacidad de acceso registrados para esta subestación.</p>'
    }
  `)
}

function abrirRenovable(id) {
  const a = detalleRenovables.get(id)
  if (!a) return
  panelHtml(`
    <span class="etiqueta">${a.tipo ?? 'Activo energético'}</span>
    <h2>${a.nombre ?? a.id}</h2>
    <dl class="detalle">
      <dt>Potencia</dt><dd>${mw(a.potencia_mw) ?? '—'}</dd>
      ${a.capacidad_mwh ? `<dt>Almacenamiento</dt><dd>${a.capacidad_mwh.toLocaleString('es-ES')} MWh</dd>` : ''}
      <dt>Promotor</dt><dd>${a.promotor ?? '—'}</dd>
      ${a.contraparte_ppa ? `<dt>Contraparte</dt><dd>${a.contraparte_ppa}</dd>` : ''}
      <dt>Vínculo</dt><dd>${a.tipo_vinculo ?? '—'}</dd>
      <dt>Estado</dt><dd>${a.estado ?? '—'}</dd>
      <dt>Ubicación</dt><dd>${[a.municipio, a.ccaa].filter(Boolean).join(', ') || '—'}</dd>
    </dl>
    <p class="pequeno silencio">Un PPA es un contrato de compra de energía: no implica suministro físico desde esta planta.</p>
  `)
}

function abrirCentral(id) {
  const c = detalleCentrales.get(id)
  if (!c) return

  // Tres estados distintos, y se distinguen: la cifra, «lo dice y no se pudo
  // leer» y «no lo dice». Colapsarlos en un guion perdería la diferencia entre
  // un hueco de la fuente y un fallo de lectura nuestro.
  const potencia = c.potencia_mw != null
    ? mw(c.potencia_mw)
    : c.potencia_bruta
      ? `<span class="silencio">declarada como «${c.potencia_bruta}», sin cifra legible</span>`
      : '<span class="silencio">no consta</span>'

  const generacion = c.generacion_mwh != null
    ? `
      <dt>Generación (${metadatosGeneracion?.dia ?? 'día registrado'})</dt>
      <dd>${c.generacion_mwh.toLocaleString('es-ES')} MWh${
        c.generacion_punta_mw != null ? ` · punta ${mw(c.generacion_punta_mw)}` : ''
      }</dd>
      ${c.bombeo_mwh ? `<dt>Consumo en bombeo</dt><dd>${c.bombeo_mwh.toLocaleString('es-ES')} MWh</dd>` : ''}
      ${c.unidades ? `<dt>Unidades ENTSO-E</dt><dd>${c.unidades}</dd>` : ''}`
    : ''

  const [tipo, numero] = String(c.id).split('/')
  panelHtml(`
    <span class="etiqueta">${ETIQUETA_FUENTE[c.fuente] ?? 'Central eléctrica'}</span>
    <h2>${c.nombre ?? 'Central sin nombre en OpenStreetMap'}</h2>
    <dl class="detalle">
      <dt>Potencia instalada</dt><dd>${potencia}</dd>
      ${generacion}
      ${c.fuente_osm ? `<dt>Fuente primaria</dt><dd>${c.fuente_osm}</dd>` : ''}
      ${c.metodo ? `<dt>Tecnología</dt><dd>${c.metodo}</dd>` : ''}
      <dt>Operador</dt><dd>${c.operador ?? '—'}</dd>
      ${c.inicio ? `<dt>En servicio desde</dt><dd>${c.inicio}</dd>` : ''}
    </dl>
    <p class="pequeno silencio">
      Potencia instalada y generación son magnitudes distintas y no se suman ni se
      convierten una en otra.
      ${
        c.generacion_mwh != null
          ? ''
          : metadatosGeneracion
            ? 'Esta central no aparece en la instantánea de ENTSO-E, que solo publica generación por unidad a partir de 100 MW.'
            : 'No hay ninguna instantánea de generación cargada en este momento.'
      }
    </p>
    <p class="pequeno silencio">
      Inventario de <a href="https://www.openstreetmap.org/${tipo}/${numero}" rel="noreferrer">OpenStreetMap</a>${
        metadatosCentrales?.descargado ? `, descargado el ${metadatosCentrales.descargado}` : ''
      }. No es el registro oficial de instalaciones de producción.
    </p>
  `)
}

function alternarCapa(nombre, activa) {
  estado.capas[nombre] = activa
  if (nombre === 'vivo') {
    const panel = $('[data-grid-compact]'); if (panel) panel.hidden = !activa
    guardarEnUrl(); actualizarLeyenda(); return
  }
  if (!capasListas) { guardarEnUrl(); return }
  const capas = {
    lineas: ['lineas-trazado'],
    subestaciones: ['subestaciones-simbolo'],
    renovables: ['renovables-circulo'],
    centrales: ['centrales-circulo'],
    acceso: ['grid-acceso-point'], cnmc: ['grid-cnmc-point'], plan: ['grid-plan-point'],
  }[nombre] ?? []

  const aplicarVisibilidad = () => {
    for (const c of capas) {
      if (mapa.getLayer(c)) mapa.setLayoutProperty(c, 'visibility', estado.capas[nombre] ? 'visible' : 'none')
    }
    actualizarLeyenda()
  }

  if (activa && !cargadas.has(nombre)) {
    cargarCapa(nombre).then(aplicarVisibilidad).catch((err) => {
      cargadas.delete(nombre)
      console.warn('Capa no disponible', nombre, err)
      estado.capas[nombre] = false
      const control = $(`[data-capa="${nombre}"]`); if (control) control.checked = false
      gridElectricas?.setStatus(nombre,'Fuente no disponible. Activa de nuevo para reintentar.')
      actualizarLeyenda(); guardarEnUrl()
      avisarEnMapa({titulo:'Capa no disponible',texto:'No se han cargado los datos de esta capa. Puedes consultar los <a href="/red-electrica/">datos eléctricos y fuentes</a>.',accion:{texto:'Reintentar',hacer:()=>{if(control)control.checked=true;alternarCapa(nombre,true)}}})
    })
  } else {
    aplicarVisibilidad()
  }
  guardarEnUrl()
}

// --- arranque ----------------------------------------------------------------

/** Símbolos de la naturaleza y de la evidencia GPU; no dependen de glifos
 * del mapa base. El color y el radio del círculo siguen siendo estado y MW. */
function iconoInstalacion(tipo) {
  const size = 32
  const lienzo = document.createElement('canvas')
  lienzo.width = size
  lienzo.height = size
  const c = lienzo.getContext('2d')
  c.scale(2, 2)
  const frente = oscuro() ? '#f5f4ee' : '#262523'
  const fondo = oscuro() ? '#24272a' : '#f8f6f0'
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.beginPath()
  if (tipo === 'computo') {
    c.moveTo(8, 1.5); c.lineTo(14.5, 8); c.lineTo(8, 14.5); c.lineTo(1.5, 8); c.closePath()
  } else c.rect(2.2, 2.2, 11.6, 11.6)
  // Halo fino y contorno neutro sobre los círculos de cualquier estado.
  c.strokeStyle = fondo; c.lineWidth = 2.8; c.stroke()
  c.strokeStyle = frente; c.lineWidth = 1.25; c.stroke()
  return c.getImageData(0, 0, size, size)
}

function iconoGpu(tipo) {
  const size = 28
  const lienzo = document.createElement('canvas')
  lienzo.width = size; lienzo.height = size
  const c = lienzo.getContext('2d')
  c.scale(2, 2)
  const frente = oscuro() ? '#f5f4ee' : '#262523'
  const fondo = oscuro() ? '#24272a' : '#f8f6f0'
  c.fillStyle = fondo; c.fillRect(0, 0, 14, 14)
  c.fillStyle = tipo === 'recuento' ? frente : fondo; c.fillRect(1, 1, 12, 12)
  c.strokeStyle = frente; c.lineWidth = 1.25; c.strokeRect(1.5, 1.5, 11, 11)
  c.strokeStyle = tipo === 'recuento' ? fondo : frente
  c.fillStyle = c.strokeStyle
  c.lineCap = 'round'
  if (tipo === 'recuento') {
    c.lineWidth = 1.4; c.beginPath(); c.moveTo(7, 4); c.lineTo(7, 10); c.moveTo(4, 7); c.lineTo(10, 7); c.stroke()
  } else if (tipo === 'instalada') {
    c.beginPath(); c.arc(7, 7, 1.35, 0, Math.PI * 2); c.fill()
  } else {
    c.lineWidth = 1.2; c.beginPath(); c.moveTo(4.5, 5); c.quadraticCurveTo(4.5, 3.4, 7, 3.4); c.quadraticCurveTo(10, 3.4, 9.1, 5.7); c.lineTo(7, 8); c.stroke()
    c.beginPath(); c.arc(7, 10.4, .75, 0, Math.PI * 2); c.fill()
  }
  return c.getImageData(0, 0, size, size)
}

/** Cuadrado hueco de un píxel de trazo: presente pero sin robar protagonismo. */
function iconoSubestacion() {
  const tam = 10
  const datos = new Uint8Array(tam * tam * 4)
  const [r, g, b] = oscuro() ? [186, 170, 132] : [122, 106, 74]
  for (let y = 0; y < tam; y++) {
    for (let x = 0; x < tam; x++) {
      const i = (y * tam + x) * 4
      const borde = x === 0 || y === 0 || x === tam - 1 || y === tam - 1
      datos[i] = r
      datos[i + 1] = g
      datos[i + 2] = b
      datos[i + 3] = borde ? 235 : 0
    }
  }
  return { width: tam, height: tam, data: datos }
}

// --- arranque tolerante a fallos ---------------------------------------------

// El estilo base vive en un CDN ajeno. Cuando no se puede cargar, por un
// bloqueador de contenidos o un filtro de red, el mapa se queda negro y, antes
// de este cambio, se llevaba consigo el resto de la vista: el `load` no llegaba
// nunca, así que ni los datos ni los filtros se montaban. Ahora se cae a un
// estilo servido desde este mismo dominio.
const ESTILO_RESERVA = () => ({
  version: 8,
  sources: {
    contorno: {
      type: 'geojson',
      data: '/datos/contorno.geojson',
      attribution: 'contorno: Natural Earth (dominio público)',
    },
  },
  layers: [
    { id: 'mar', type: 'background', paint: { 'background-color': oscuro() ? '#0f1215' : '#e9edf0' } },
    { id: 'tierra', type: 'fill', source: 'contorno', paint: { 'fill-color': oscuro() ? '#1b1f24' : '#fbfaf8' } },
    {
      id: 'costa',
      type: 'line',
      source: 'contorno',
      paint: { 'line-color': oscuro() ? '#3d444c' : '#c7c2b7', 'line-width': 0.9 },
    },
  ],
})

/** Un lienzo WebGL de prueba, liberado en el acto para no robarle el contexto al mapa. */
function soportaWebgl() {
  try {
    const lienzo = document.createElement('canvas')
    const ctx = lienzo.getContext('webgl2')
    if (!ctx) return false
    ctx.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

/** Mensaje sobre el mapa: un fallo silencioso es indistinguible de un mapa vacío. */
function avisarEnMapa({ titulo, texto, accion }) {
  const zona = document.getElementById('mapa')?.parentElement
  if (!zona) return
  zona.querySelector('.aviso-mapa')?.remove()
  const caja = document.createElement('div')
  caja.className = 'aviso-mapa'
  caja.innerHTML = `<strong>${titulo}</strong><p>${texto}</p>`
  if (accion) {
    const boton = document.createElement('button')
    boton.type = 'button'
    boton.textContent = accion.texto
    boton.addEventListener('click', () => {
      caja.remove()
      accion.hacer()
    })
    caja.append(boton)
  }
  const cerrar = document.createElement('button')
  cerrar.type = 'button'
  cerrar.className = 'aviso-cerrar'
  cerrar.setAttribute('aria-label', 'Cerrar el aviso')
  cerrar.textContent = '\u00d7'
  cerrar.addEventListener('click', () => caja.remove())
  caja.append(cerrar)
  zona.append(caja)
}

/**
 * Espera a que el estilo cargue de verdad. Devuelve false si falla o si tarda
 * más de lo razonable: cuando el estilo no llega no se emite ningún evento de
 * carga, y esperarlo sin límite deja la vista a medio montar.
 *
 * Se consulta `isStyleLoaded()` en vez de esperar un evento: `load` solo se
 * emite en la primera carga, así que en un segundo intento no llegaría nunca,
 * y `styledata` se adelanta a que el estilo esté listo de verdad.
 */
function esperarEstilo(limite = 9000) {
  return new Promise((resolver) => {
    let resuelto = false
    const acabar = (bien) => {
      if (resuelto) return
      resuelto = true
      clearTimeout(reloj)
      clearInterval(sondeo)
      mapa.off('error', conError)
      resolver(bien)
    }
    const conError = (e) => {
      // Un sprite o una fuente que falta no impiden usar el mapa; el estilo, sí.
      if (String(e?.error?.url ?? e?.error?.message ?? '').includes('style.json')) acabar(false)
    }
    const sondeo = setInterval(() => {
      if (mapa.isStyleLoaded()) acabar(true)
    }, 150)
    const reloj = setTimeout(() => acabar(false), limite)
    mapa.on('error', conError)
  })
}

/**
 * Punto de entrada. Cualquier fallo se cuenta en pantalla: el origen de este
 * envoltorio es un mapa que se quedaba en blanco sin decir por qué.
 */
export async function iniciarMapa(opciones = {}) {
  const carga = $('#cargando-mapa')
  if (carga) carga.hidden = false
  try {
    await montarVista(opciones)
  } catch (e) {
    console.error('mapa:', e)
    avisarEnMapa({
      titulo: 'No se pudo cargar el mapa',
      texto: 'Consulta los <a href="/proyectos">emplazamientos en la tabla</a>.',
    })
  } finally {
    if (carga) carga.hidden = true
  }
}

async function montarVista(opciones = {}) {
  leerDeUrl()
  if (opciones.ccaa) estado.ccaa = opciones.ccaa
  if (opciones.operador) estado.operador = opciones.operador

  // Los datos se piden primero: son de este dominio y no dependen del mapa.
  // Revalidar evita mezclar el código recién publicado con un inventario de
  // una edición anterior que el navegador aún conserve durante su hora de caché.
  const [geo, lista] = await Promise.all([
    fetch('/datos/sitios.geojson', { cache: 'no-cache' }).then((r) => r.json()),
    fetch('/datos/sitios-lista.json', { cache: 'no-cache' }).then((r) => r.json()),
  ])
  sitios = { ...geo, features: geo.features.map((feature) => ({ ...feature, properties: { ...feature.properties, nombre_corto: nombreProyecto(feature.properties) } })) }
  inventario = lista
  for (const s of lista) if (s.alias?.length) indiceAlias.set(s.id, s.alias.join(' '))

  if (!soportaWebgl()) {
    avisarEnMapa({
      titulo: 'Mapa no disponible en este navegador',
      texto:
        'Puedes usar la lista y los filtros o abrir <a href="/proyectos">la tabla de emplazamientos</a>.',
    })
    conectarControles()
    aplicar()
    return
  }

  mapa = new MapaGL({
    container: 'mapa',
    style: ESTILO(),
    center: opciones.centro ?? [-3.6, 40.2],
    zoom: opciones.zoom ?? 5.3,
    minZoom: 4,
    maxZoom: 17,
    attributionControl: false,
  })
  if (!opciones.centro && !opciones.zoom) {
    // La leyenda móvil ahora es visible: deja espacio para la costa y los
    // puntos meridionales en lugar de esconderlos debajo de ella.
    const extra = window.matchMedia('(max-width: 900px)').matches ? Math.min($('.leyenda')?.offsetHeight ?? 0, 120) + 15 : 0
    mapa.fitBounds([[-9.6, 35.8], [3.5, 43.9]], { padding: { top: 35, bottom: 45 + extra, left: 20, right: 20 }, duration: 0 })
  }
  mapa.addControl(new NavigationControl({ showCompass: false }), 'top-right')
  mapa.addControl(
    new AttributionControl({
      compact: true,
      customAttribution: 'red de transporte y centrales de generación derivadas de OpenStreetMap (ODbL)',
    }),
    'bottom-right',
  )
  mapa.addControl(new ScaleControl({ unit: 'metric' }), 'bottom-left')

  // Buscar y consultar resultados no espera al proveedor de cartografía.
  conectarControles()
  if (capasListas && mapa?.getLayer('sitios-circulo')) mapa.setPaintProperty('sitios-circulo', 'circle-opacity', ['case', ['==', ['get', campoCapacidad(estado.metrica, estado.etapa)], null], 0.1, ['==', ['get', 'coordenada_derivada'], true], 0.28, 0.55])
  pintarLista()
  guardarEnUrl()
  $$('[data-capa]').forEach((control) => { if(control.dataset.capa!=='vivo')control.disabled = true })

  if (await esperarEstilo()) {
    conRotulos = true
    castellanizarRotulos()
  } else {
    conRotulos = false
    mapa.setStyle(ESTILO_RESERVA())
    await new Promise((r) => mapa.once('styledata', r))
    avisarEnMapa({
      titulo: 'Sin mapa base',
      texto:
        'La cartografía de CARTO no responde. Se muestran los datos sobre un contorno de costa.',
      accion: { texto: 'Reintentar', hacer: reintentarMapaBase },
    })
  }

  montarCapas()
  capasListas = true
  $$('[data-capa]').forEach((control) => { control.disabled = false })
  for (const [nombre, activa] of Object.entries(estado.capas)) if (activa) alternarCapa(nombre, true)
  aplicar()
}

/** Segundo intento con el estilo remoto, a petición de quien mira. */
async function reintentarMapaBase() {
  try {
    await intentarMapaBase()
  } catch (e) {
    console.error('mapa (reintento):', e)
    avisarEnMapa({
      titulo: 'No se pudo recargar el mapa',
      texto: 'Recarga la página para volver a intentarlo.',
    })
  }
}

async function intentarMapaBase() {
  capasListas = false
  mapa.setStyle(ESTILO())
  cargadas.clear()
  if (await esperarEstilo()) {
    conRotulos = true
    castellanizarRotulos()
  } else {
    conRotulos = false
    mapa.setStyle(ESTILO_RESERVA())
    await new Promise((r) => mapa.once('styledata', r))
    avisarEnMapa({
      titulo: 'Sigue sin cargar el mapa base',
      texto: 'Los datos siguen disponibles sobre el contorno de costa.',
    })
  }
  montarCapas()
  capasListas = true
  for (const [nombre, activa] of Object.entries(estado.capas)) if (activa) alternarCapa(nombre, true)
  aplicar()
}

/** Fuentes y capas propias. Se vuelve a llamar tras cada cambio de estilo, que las borra. */
function montarCapas() {
  if (!mapa.hasImage('cuadro-subestacion')) mapa.addImage('cuadro-subestacion', iconoSubestacion())
  for (const tipo of ['computo', 'no_acreditada']) if (!mapa.hasImage(`instalacion-${tipo}`)) mapa.addImage(`instalacion-${tipo}`, iconoInstalacion(tipo), { pixelRatio: 2 })
  for (const tipo of ['recuento', 'instalada', 'otra']) if (!mapa.hasImage(`gpu-${tipo}`)) mapa.addImage(`gpu-${tipo}`, iconoGpu(tipo), { pixelRatio: 2 })
  quitarSiEsta(['sitios-etiqueta', 'sitios-gpu', 'sitios-naturaleza', 'sitios-circulo', 'sitios-borde'], ['sitios'])
  mapa.addSource('sitios', { type: 'geojson', data: sitios })

  mapa.addLayer({
    id: 'sitios-borde',
    type: 'circle',
    source: 'sitios',
    paint: {
      'circle-radius': radioPorMetrica(campoCapacidad(estado.metrica, estado.etapa)),
      'circle-color': 'transparent',
      'circle-stroke-width': 1,
      'circle-stroke-color': colorPorEstado,
      'circle-stroke-opacity': ['case', ['==', ['get', 'coordenada_derivada'], true], 0.45, 0.9],
    },
  })
  mapa.addLayer({
    id: 'sitios-circulo',
    type: 'circle',
    source: 'sitios',
    paint: {
      'circle-radius': radioPorMetrica(campoCapacidad(estado.metrica, estado.etapa)),
      'circle-color': colorPorEstado,
      // Los emplazamientos sin la métrica elegida se dibujan huecos: no se
      // rellena visualmente un dato que no existe. Los situados en el centro de
      // su municipio se atenúan para que no se lean como una parcela concreta.
      'circle-opacity': [
        'case',
        ['==', ['get', campoCapacidad(estado.metrica, estado.etapa)], null],
        0.1,
        ['==', ['get', 'coordenada_derivada'], true],
        0.28,
        0.55,
      ],
    },
  })
  mapa.addLayer({
    id: 'sitios-naturaleza', type: 'symbol', source: 'sitios',
    filter: ['!=', ['get', 'naturaleza_instalacion'], 'cpd'],
    layout: {
      'icon-image': ['match', ['get', 'naturaleza_instalacion'], 'computo', 'instalacion-computo', 'instalacion-no_acreditada'],
      'icon-size': ['interpolate', ['linear'], ['zoom'], 4, .68, 9, 1],
      'icon-allow-overlap': true, 'icon-ignore-placement': true,
    },
  })
  mapa.addLayer({
    id: 'sitios-gpu', type: 'symbol', source: 'sitios',
    filter: ['in', ['get', 'gpu_evidencia'], ['literal', ['recuento', 'instalada', 'otra']]],
    layout: {
      'icon-image': ['concat', 'gpu-', ['get', 'gpu_evidencia']],
      'icon-size': ['interpolate', ['linear'], ['zoom'], 4, .72, 9, 1],
      'icon-offset': [11, -9],
      'icon-allow-overlap': true, 'icon-ignore-placement': true,
    },
  })
  // Los rótulos necesitan los glifos del estilo base: sin él no se pintan.
  if (conRotulos) {
    mapa.addLayer({
      id: 'sitios-etiqueta',
      type: 'symbol',
      source: 'sitios',
      minzoom: 9,
      layout: {
        'text-field': ['get', 'nombre_corto'],
        'text-size': 11,
        'text-offset': [0, 1.3],
        'text-anchor': 'top',
        'text-optional': true,
      },
      paint: {
        'text-color': oscuro() ? '#e7e5e0' : '#1b1b19',
        'text-halo-color': oscuro() ? '#15171a' : '#fbfaf8',
        'text-halo-width': 1.4,
      },
    })
  }

  for (const capa of ['sitios-circulo', 'sitios-naturaleza', 'sitios-gpu']) conManejadores(capa, abrirFicha)
}

/** El estilo base rotula en inglés o en el idioma local; se prefiere el español. */
function castellanizarRotulos() {
  for (const capa of mapa.getStyle().layers ?? []) {
    if (capa.type !== 'symbol') continue
    const campo = capa.layout?.['text-field']
    if (!campo) continue
    try {
      mapa.setLayoutProperty(capa.id, 'text-field', [
        'coalesce',
        ['get', 'name:es'],
        ['get', 'name_es'],
        ['get', 'name'],
      ])
    } catch {
      // Alguna capa puede no admitir la expresión; se deja como venga.
    }
  }
}

/** Añade a la leyenda solo las capas eléctricas que estén encendidas. */
function actualizarLeyenda() {
  const extra = document.getElementById('leyenda-capas')
  if (!extra) return
  const piezas = []
  if (estado.capas.lineas) {
    piezas.push('<span class="leyenda-item"><span class="trazo trazo-400"></span>400 kV</span>')
    piezas.push('<span class="leyenda-item"><span class="trazo trazo-220"></span>220 kV</span>')
  }
  if (estado.capas.subestaciones) {
    piezas.push('<span class="leyenda-item"><span class="cuadro"></span>Subestación</span>')
  }
  if (estado.capas.renovables) {
    piezas.push('<span class="leyenda-item"><span class="punto-renovable"></span>Renovables y BESS</span>')
  }
  if (estado.capas.centrales) {
    for (const [clave, etiqueta] of Object.entries(ETIQUETA_FUENTE)) {
      piezas.push(
        `<span class="leyenda-item"><span class="punto-central" style="background:${paletaFuente()[clave]}"></span>${etiqueta}</span>`,
      )
    }
  }
  if (estado.capas.acceso) {
    const sinVigencia = gridElectricas?.status.get('acceso')?.includes('Sin vigencia')
    piezas.push(`<span class="leyenda-item"><span class="grid-legend-icon grid-legend-acceso"></span>REE · ${sinVigencia ? 'edición sin vigencia' : 'última edición / vigencia en ficha'}</span>`)
  }
  if (estado.capas.cnmc) piezas.push('<span class="leyenda-item"><span class="grid-legend-icon"></span>CNMC · distribución</span>')
  if (estado.capas.acceso || estado.capas.cnmc) piezas.push('<span class="leyenda-item"><span class="grid-legend-icon"></span>Margen &gt; 0</span><span class="leyenda-item"><span class="grid-legend-icon grid-legend-zero"></span>0 publicado</span><span class="leyenda-item"><span class="grid-legend-icon grid-legend-negative"></span>Valor negativo</span><span class="leyenda-item"><span class="grid-legend-icon grid-legend-unknown"></span>Sin dato</span>')
  if (estado.capas.cnmc) piezas.push('<span class="leyenda-item"><span class="grid-legend-icon grid-legend-mixed"></span>Barras coincidentes · margen mixto</span>')
  if (estado.capas.plan) piezas.push('<span class="leyenda-item"><span class="grid-legend-icon grid-legend-plan"></span>H2030 · subestación vinculada, no trazado</span>')
  extra.innerHTML = piezas.join('')
  extra.hidden = piezas.length === 0
  const cont = $('#leyenda-capas-wrap')
  if(cont){
    cont.hidden = piezas.length===0
    const movil = window.matchMedia('(max-width: 900px)')
    if(!movil.matches)cont.open=true
    const warning=$('[data-grid-legend-warning]',cont)
    if(warning)warning.textContent=estado.capas.acceso&&gridElectricas?.status.get('acceso')?.includes('Sin vigencia')?'· REE sin vigencia':''
  }
}

function conectarControles() {
  const panel = $('#panel-filtros')
  const alternarPanel = $('#alternar-panel')
  const movil = window.matchMedia('(max-width: 900px)')
  const sincronizarPanel = () => {
    if (!panel) return
    panel.inert = movil.matches && !panel.classList.contains('abierto')
    alternarPanel?.setAttribute('aria-expanded', String(movil.matches && panel.classList.contains('abierto')))
    if (alternarPanel) alternarPanel.textContent = panel.classList.contains('abierto') ? 'Ver mapa' : 'Lista y filtros'
  }
  $('#ir-capas-red')?.addEventListener('click',()=>{
    if(movil.matches)panel?.classList.add('abierto')
    sincronizarPanel()
    const d=$('#filtros-avanzados');if(d)d.open=true
    $('#capas-electricas')?.scrollIntoView({block:'start'});$('#capas-electricas input')?.focus({preventScroll:true})
  })
  movil.addEventListener('change',()=>{sincronizarPanel();const legend=$('#leyenda-capas-wrap');if(legend)legend.open=!movil.matches;actualizarLeyenda()})
  sincronizarPanel()
  alternarPanel?.addEventListener('click', () => {
    panel?.classList.toggle('abierto')
    sincronizarPanel()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel?.classList.contains('abierto')) {
      panel.classList.remove('abierto')
      sincronizarPanel()
      alternarPanel?.focus()
    }
  })
  for (const boton of $$('[data-grupo-estado]')) boton.addEventListener('click', () => {
    estado.estados = new Set(GRUPOS_ESTADO[boton.dataset.grupoEstado])
    $$('[data-estado]').forEach((el) => { el.checked = estado.estados.has(el.dataset.estado) })
    aplicar()
  })
  const detalles = $('#filtros-avanzados')
  if (detalles && (estado.operador || estado.modelo || estado.confianza || estado.minimo || estado.soloConMetrica || Object.values(estado.capas).some(Boolean))) detalles.open = true
  const buscador = $('#filtro-texto')
  if (buscador) {
    buscador.value = estado.texto
    let t
    buscador.addEventListener('input', () => {
      clearTimeout(t)
      t = setTimeout(() => {
        estado.texto = buscador.value.trim().toLowerCase()
        aplicar()
      }, 180)
    })
  }

  $$('[data-filtro]').forEach((el) => {
    const campo = el.dataset.filtro
    if (estado[campo]) el.value = estado[campo]
    el.addEventListener('change', () => {
      estado[campo] = el.value
      aplicar()
    })
  })

  $$('[data-estado]').forEach((el) => {
    el.checked = estado.estados.has(el.dataset.estado)
    el.addEventListener('change', () => {
      if (el.checked) estado.estados.add(el.dataset.estado)
      else estado.estados.delete(el.dataset.estado)
      aplicar()
    })
  })

  const metrica = $('#filtro-metrica')
  if (metrica) {
    metrica.value = estado.metrica
    metrica.addEventListener('change', () => {
      estado.metrica = metrica.value
      $('#etiqueta-minimo-metrica').textContent = METRICAS[estado.metrica]
      aplicar()
    })
    $('#etiqueta-minimo-metrica').textContent = METRICAS[estado.metrica]
  }

  const selectorEtapa = $('#filtro-etapa')
  if (selectorEtapa) {
    selectorEtapa.value = estado.etapa
    selectorEtapa.addEventListener('change', () => { estado.etapa = selectorEtapa.value; aplicar() })
  }

  const minimo = $('#filtro-minimo')
  if (minimo) {
    pintarMinimo()
    minimo.addEventListener('input', () => {
      estado.minimo = Number(minimo.value)
      aplicar()
    })
  }

  const soloCon = $('#filtro-solo-con-metrica')
  if (soloCon) {
    soloCon.checked = estado.soloConMetrica
    soloCon.addEventListener('change', () => {
      estado.soloConMetrica = soloCon.checked
      aplicar()
    })
  }

  $$('[data-capa]').forEach((el) => {
    // Sin lienzo no hay dónde dibujarlas: la casilla se desactiva en vez de fallar.
    if (!mapa && el.dataset.capa !== 'vivo') {
      el.checked = false
      el.disabled = true
      el.closest('.casilla')?.classList.add('inerte')
      return
    }
    el.checked = estado.capas[el.dataset.capa] ?? false
    el.addEventListener('change', () => alternarCapa(el.dataset.capa, el.checked))
    if (el.dataset.capa==='vivo' && el.checked) alternarCapa('vivo',true)
  })

  const limpiar = $('#limpiar-filtros')
  if (limpiar) {
    limpiar.addEventListener('click', () => {
      estado.texto = ''
      estado.etapa = 'operativa'
      if (selectorEtapa) selectorEtapa.value = estado.etapa
      estado.estados.clear()
      estado.ccaa = ''
      estado.operador = ''
      estado.modelo = ''
      estado.confianza = ''
      estado.naturaleza = ''
      estado.gpu = ''
      estado.minimo = 0
      estado.soloConMetrica = false
      if (buscador) buscador.value = ''
      $$('[data-filtro]').forEach((el) => (el.value = ''))
      $$('[data-estado]').forEach((el) => (el.checked = false))
      if (minimo) {
        minimo.value = '0'
        minimo.style.setProperty('--relleno', '0%')
      }
      if (soloCon) soloCon.checked = false
      $('#valor-minimo').textContent = 'sin mínimo'
      aplicar()
    })
  }

}
