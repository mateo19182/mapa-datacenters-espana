import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cargarContexto, conciliarRegistro, zIndicador } from './contexto.mjs'
import { cargarTodo, RAIZ } from './load.mjs'

const fuente = { id: 'f', url: 'https://example.org', titulo: 't', editor: 'e', tipo: 'consultora', fecha_consulta: '2026-12-15', cita: 'c' }
const base = { id: 'x', tema: 'mercado', etiqueta: 'e', unidad: 'MW', ambito: 'España', fecha_dato: '2026', fuentes: [fuente] }

test('un indicador necesita valor o un rango completo, y una cita', () => {
  assert.equal(zIndicador.safeParse({ ...base, valor: 1 }).success, true)
  assert.equal(zIndicador.safeParse({ ...base, valor_min: 1, valor_max: 2 }).success, true)
  assert.equal(zIndicador.safeParse({ ...base, valor_min: 1 }).success, false)
  assert.equal(zIndicador.safeParse({ ...base, valor_min: 3, valor_max: 2 }).success, false)
  assert.equal(zIndicador.safeParse({ ...base, valor: 1, fuentes: [{ ...fuente, cita: '' }] }).success, false)
  // YAML lee «2026» como número: se acepta como año.
  assert.equal(zIndicador.safeParse({ ...base, valor: 1, fecha_dato: 2026 }).success, true)
})

const sitio = (id, estado, modelo, ccaa, operativa) => ({ id, estado, modelo, ubicacion: { ccaa }, potencia_por_etapa: { operativa } })
const mw = (valor_mw) => ({ valor_mw })

test('la conciliación separa MW IT, cifras sin tipificar y huecos, y no cuenta lo que no está en servicio', () => {
  const sitios = [
    sitio('a', 'operativo', 'colocation', 'Comunidad de Madrid', { it: mw(10) }),
    sitio('b', 'operativo', 'colocation', 'Comunidad de Madrid', { no_especificado: mw(4) }),
    sitio('c', 'operativo', 'hyperscale', 'Aragón', { conexion_red: mw(100) }),
    sitio('d', 'en_construccion', 'colocation', 'Comunidad de Madrid', { it: mw(50) }),
    sitio('e', 'operativo', 'corporativo', 'Comunidad de Madrid', { it: mw(7) }),
  ]
  const [espana, madrid, , aragon] = conciliarRegistro(sitios)
  assert.deepEqual([espana.emplazamientos, espana.con_mw_it, espana.mw_it, espana.mw_sin_tipo, espana.sin_cifra_it], [3, 1, 10, 4, 1])
  assert.deepEqual([madrid.mw_it, madrid.mw_sin_tipo], [10, 4])
  assert.deepEqual(aragon.hiperescala_sin_it, ['c'])
})

test('los datos de contexto del repositorio validan y sus vínculos existen', () => {
  const { sitios, normativa } = cargarTodo()
  const { indicadores, litigios, omie, incidencias } = cargarContexto(RAIZ, { sitios, normativa })
  assert.deepEqual(incidencias.filter((i) => i.nivel === 'error'), [])
  assert.ok(indicadores.length > 20)
  assert.ok(litigios.every((l) => l.hitos.length > 0))
  assert.ok(omie.meses.length >= 12)
  // Cada serie de capacidad que la página de mercado compara tiene al menos una lectura.
  for (const s of ['capacidad-operativa-espana', 'capacidad-operativa-madrid', 'capacidad-operativa-barcelona', 'capacidad-operativa-aragon']) {
    assert.ok(indicadores.some((i) => i.serie === s), s)
  }
})
