// Contexto del sector: indicadores de terceros, acontecimientos y litigios.
// Son cifras y hechos que no se atribuyen a un emplazamiento (capacidad según
// cada consultora, precios, red, tribunales). Cada uno conserva perímetro, fecha
// y cita literal, y entra en la tubería por el mismo validador que las fichas.
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import YAML from 'yaml'
import { z } from 'zod'
import { TIPOS_FUENTE, ESTADOS_EN_SERVICIO } from './schema.mjs'

const FECHA_DIA = /^\d{4}-\d{2}-\d{2}$/
const FECHA_DATO = /^\d{4}(-\d{2}(-\d{2})?)?$/
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/

export const TEMAS_INDICADOR = ['mercado', 'precios', 'red', 'inversion_red', 'agua']
export const AMBITOS_INDICADOR = [
  'España', 'Madrid', 'Barcelona', 'Aragón', 'Península Ibérica', 'Iberia',
  'FLAP-D', 'Fráncfort', 'Londres', 'Ámsterdam', 'París', 'Unión Europea',
]
export const TEMAS_ACONTECIMIENTO = ['politica', 'tribunales', 'sociedad', 'regulacion', 'red', 'agua']
export const ORGANOS_LITIGIO = ['TS', 'TSJA', 'TSJEx']
export const ESTADOS_LITIGIO = [
  'presentado', 'admitido', 'cautelares_en_estudio', 'cautelares_denegadas', 'cautelares_concedidas',
  'sentencia_estimatoria', 'sentencia_desestimatoria', 'archivado',
]

// Una cifra de contexto sin cita literal es una cifra de memoria: se exige.
const zFuente = z.object({
  id: z.string().min(1),
  url: z.string().url(),
  titulo: z.string().min(1),
  editor: z.string().min(1),
  tipo: z.enum(TIPOS_FUENTE),
  fecha_publicacion: z.string().regex(FECHA_DATO).nullable().optional(),
  fecha_consulta: z.string().regex(FECHA_DIA),
  cita: z.string().min(1, 'la fuente necesita la cita literal que sostiene el dato'),
})

export const zIndicador = z
  .object({
    id: z.string().regex(ID, 'el id debe ser kebab-case'),
    tema: z.enum(TEMAS_INDICADOR),
    // Agrupa lecturas de una misma magnitud según fuentes distintas (capacidad
    // operativa de Madrid según cada consultora). No implica que coincidan.
    serie: z.string().regex(ID).nullable().optional(),
    etiqueta: z.string().min(1),
    // Quién produce la cifra cuando no es quien la publica (SpainDC citado por
    // Forbes); por defecto, el editor de la primera fuente.
    origen: z.string().nullable().optional(),
    valor: z.number().nullable().optional(),
    valor_min: z.number().nullable().optional(),
    valor_max: z.number().nullable().optional(),
    unidad: z.string().min(1),
    ambito: z.enum(AMBITOS_INDICADOR),
    perimetro: z.string().nullable().optional(),
    fecha_dato: z.preprocess((v) => (typeof v === 'number' ? String(v) : v), z.string().regex(FECHA_DATO, 'fecha_dato: AAAA, AAAA-MM o AAAA-MM-DD')),
    // Cifra derivada aquí de la fuente (una media, una resta): el cálculo se
    // publica junto a la cifra.
    calculo: z.string().nullable().optional(),
    nota: z.string().nullable().optional(),
    destacado: z.boolean().default(false),
    fuentes: z.array(zFuente).min(1, 'todo indicador necesita al menos una fuente'),
  })
  .refine((d) => d.valor != null || (d.valor_min != null && d.valor_max != null), {
    message: 'un indicador necesita valor, o valor_min y valor_max',
  })
  .refine((d) => d.valor_min == null || d.valor_max == null || d.valor_min <= d.valor_max, {
    message: 'valor_min no puede superar valor_max',
  })

export const zAcontecimiento = z.object({
  id: z.string().regex(ID, 'el id debe ser kebab-case'),
  fecha: z.string().regex(FECHA_DIA, 'la fecha debe ser AAAA-MM-DD'),
  tema: z.enum(TEMAS_ACONTECIMIENTO),
  titulo: z.string().min(1),
  texto: z.string().nullable().optional(),
  proyectos: z.array(z.string()).default([]),
  normativa: z.array(z.string()).default([]),
  fuentes: z.array(zFuente).min(1),
})

const zHitoLitigio = z.object({
  // AAAA-MM cuando la fuente solo da el mes («el TSJ lo admitió en agosto»).
  fecha: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'la fecha del hito debe ser AAAA-MM-DD o AAAA-MM'),
  // Solo fechas fijadas por el propio tribunal, nunca una previsión propia.
  previsto: z.boolean().default(false),
  hito: z.string().min(1),
  fuentes: z.array(z.string()).min(1),
})

export const zLitigio = z.object({
  id: z.string().regex(ID, 'el id debe ser kebab-case'),
  organo: z.enum(ORGANOS_LITIGIO),
  recurrente: z.string().min(1),
  contra: z.string().min(1),
  objeto: z.string().min(1),
  estado: z.enum(ESTADOS_LITIGIO),
  proyectos: z.array(z.string()).default([]),
  normativa: z.array(z.string()).default([]),
  hitos: z.array(zHitoLitigio).min(1),
  nota: z.string().nullable().optional(),
  ultima_verificacion: z.string().regex(FECHA_DIA),
  fuentes: z.array(zFuente).min(1),
})

export const zSerieOmie = z.object({
  fuente: z.string().url(),
  fecha_consulta: z.string().regex(FECHA_DIA),
  meses: z.array(z.object({
    mes: z.string().regex(/^\d{4}-\d{2}$/),
    precio_medio: z.number(),
    horas_negativas: z.number().min(0),
  })).min(1),
})

const leer = (ruta) => (existsSync(ruta) ? YAML.parse(readFileSync(ruta, 'utf8')) ?? [] : [])

function validarLista(lista, esquema, fichero, incidencias) {
  if (!Array.isArray(lista)) {
    incidencias.push({ fichero, nivel: 'error', msg: 'el fichero debe ser una lista' })
    return []
  }
  const validos = []
  const ids = new Set()
  lista.forEach((crudo, i) => {
    const res = esquema.safeParse(crudo)
    const etiqueta = crudo?.id ?? `[${i}]`
    if (!res.success) {
      for (const e of res.error.issues) incidencias.push({ fichero, nivel: 'error', msg: `${etiqueta}.${e.path.join('.') || '(raíz)'}: ${e.message}` })
      return
    }
    if (ids.has(res.data.id)) incidencias.push({ fichero, nivel: 'error', msg: `${etiqueta}: id repetido` })
    ids.add(res.data.id)
    validos.push(res.data)
  })
  return validos
}

/**
 * Carga data/contexto/*.yaml y data/litigios.yaml y comprueba que sus vínculos
 * apuntan a fichas y normas existentes.
 */
export function cargarContexto(raiz, { sitios = [], normativa = [] } = {}) {
  const incidencias = []
  const indicadores = validarLista(leer(join(raiz, 'data/contexto/indicadores.yaml')), zIndicador, 'contexto/indicadores.yaml', incidencias)
  const acontecimientos = validarLista(leer(join(raiz, 'data/contexto/acontecimientos.yaml')), zAcontecimiento, 'contexto/acontecimientos.yaml', incidencias)
  const litigios = validarLista(leer(join(raiz, 'data/litigios.yaml')), zLitigio, 'litigios.yaml', incidencias)

  const idsSitios = new Set(sitios.map((s) => s.id))
  const idsNormas = new Set(normativa.map((n) => n.id))
  const vinculos = (lista, fichero) => {
    for (const x of lista) {
      for (const p of x.proyectos ?? []) if (!idsSitios.has(p)) incidencias.push({ fichero, nivel: 'error', msg: `${x.id}: el proyecto «${p}» no existe` })
      for (const n of x.normativa ?? []) if (!idsNormas.has(n)) incidencias.push({ fichero, nivel: 'error', msg: `${x.id}: la norma «${n}» no existe` })
    }
  }
  vinculos(acontecimientos, 'contexto/acontecimientos.yaml')
  vinculos(litigios, 'litigios.yaml')

  for (const l of litigios) {
    const fuentes = new Set(l.fuentes.map((f) => f.id))
    l.hitos.forEach((h, i) => {
      for (const f of h.fuentes) if (!fuentes.has(f)) incidencias.push({ fichero: 'litigios.yaml', nivel: 'error', msg: `${l.id}.hitos[${i}] cita la fuente inexistente «${f}»` })
    })
    if (l.hitos.some((h, i) => i > 0 && h.fecha < l.hitos[i - 1].fecha)) {
      incidencias.push({ fichero: 'litigios.yaml', nivel: 'aviso', msg: `${l.id}: los hitos no están en orden cronológico` })
    }
  }
  for (const ind of indicadores) {
    const fuera = [ind.valor, ind.valor_min, ind.valor_max].filter((v) => v != null && !Number.isFinite(v))
    if (fuera.length) incidencias.push({ fichero: 'contexto/indicadores.yaml', nivel: 'error', msg: `${ind.id}: valor no numérico` })
  }

  let omie = null
  const rutaOmie = join(raiz, 'data/contexto/omie-mensual.yaml')
  if (existsSync(rutaOmie)) {
    const res = zSerieOmie.safeParse(YAML.parse(readFileSync(rutaOmie, 'utf8')))
    if (res.success) omie = res.data
    else for (const e of res.error.issues) incidencias.push({ fichero: 'contexto/omie-mensual.yaml', nivel: 'error', msg: `${e.path.join('.')}: ${e.message}` })
    if (omie && omie.meses.some((m, i) => i > 0 && m.mes <= omie.meses[i - 1].mes)) {
      incidencias.push({ fichero: 'contexto/omie-mensual.yaml', nivel: 'error', msg: 'los meses deben ir en orden y sin repetirse' })
    }
  }

  litigios.sort((a, b) => b.hitos.at(-1).fecha.localeCompare(a.hitos.at(-1).fecha))
  acontecimientos.sort((a, b) => b.fecha.localeCompare(a.fecha))
  return { indicadores, acontecimientos, litigios, omie, incidencias }
}

// --- conciliación con el registro ---------------------------------------------
// Las consultoras publican capacidad IT de los centros comerciales en servicio.
// Aquí se calcula lo mismo desde las fichas, sin rellenar huecos: los MW IT
// publicados por cada emplazamiento, aparte las cifras sin tipificar (que no
// son MW IT) y los emplazamientos sin ninguna cifra.

export const MODELOS_COMERCIALES = new Set(['hyperscale', 'colocation', 'mayorista'])

export const AMBITOS_CONCILIACION = [
  // Las consultoras hablan del «mercado de Madrid» y del «de Barcelona»; el
  // registro compara con la comunidad entera, que es lo que puede filtrar.
  { id: 'espana', etiqueta: 'España', ambito: 'España', filtro: () => true },
  { id: 'madrid', etiqueta: 'Comunidad de Madrid', ambito: 'Madrid', filtro: (s) => s.ubicacion.ccaa === 'Comunidad de Madrid' },
  { id: 'cataluna', etiqueta: 'Cataluña', ambito: 'Barcelona', filtro: (s) => s.ubicacion.ccaa === 'Cataluña' },
  { id: 'aragon', etiqueta: 'Aragón', ambito: 'Aragón', filtro: (s) => s.ubicacion.ccaa === 'Aragón' },
]

const operativa = (s, tipo) => s.potencia_por_etapa?.operativa?.[tipo]?.valor_mw ?? null

/** Capacidad comercial en servicio del registro, por ámbito, sin inferencias. */
export function conciliarRegistro(sitios) {
  return AMBITOS_CONCILIACION.map(({ id, etiqueta, ambito, filtro }) => {
    const enServicio = sitios.filter((s) => ESTADOS_EN_SERVICIO.has(s.estado) && MODELOS_COMERCIALES.has(s.modelo) && filtro(s))
    const conIt = enServicio.filter((s) => operativa(s, 'it') != null)
    const sinTipo = enServicio.filter((s) => operativa(s, 'it') == null && operativa(s, 'no_especificado') != null)
    const otras = enServicio.filter((s) => operativa(s, 'it') == null && operativa(s, 'no_especificado') == null)
    const suma = (lista, tipo) => Math.round(lista.reduce((a, s) => a + operativa(s, tipo), 0) * 10) / 10
    return {
      id, etiqueta, ambito,
      emplazamientos: enServicio.length,
      con_mw_it: conIt.length,
      mw_it: suma(conIt, 'it'),
      con_mw_sin_tipo: sinTipo.length,
      mw_sin_tipo: suma(sinTipo, 'no_especificado'),
      sin_cifra_it: otras.length,
      hiperescala_sin_it: enServicio.filter((s) => s.modelo === 'hyperscale' && operativa(s, 'it') == null).map((s) => s.id),
    }
  })
}
