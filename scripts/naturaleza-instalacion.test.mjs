import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cargarSitios, RAIZ } from './load.mjs'
import { cargarClasificacion, clasificarInstalaciones } from './clasificacion-instalaciones.mjs'
import { naturaleza, evidenciaGpu, gpuDocumentadas, resumenGpu } from '../src/lib/naturaleza-instalacion.js'

test('naturaleza física no depende del MW, los modelos ni de las cantidades GPU', () => {
  const base = { modelo: 'corporativo', computo: [{ tipo: 'gpu', unidades: 20000 }], potencia: [] }
  assert.equal(naturaleza(base), 'no_acreditada')
  assert.equal(naturaleza({ ...base, naturaleza_instalacion: 'computo' }), 'computo')
  assert.equal(naturaleza({ naturaleza_instalacion: 'cpd', computo: [] }), 'cpd')
})

test('clasificación explícita: faltantes, identificadores y referencias', () => {
  const sitios = [{ id: 'a', fuentes: [{ id: 'src' }] }, { id: 'b', fuentes: [{ id: 'prueba' }] }, { id: 'c', fuentes: [] }]
  const datos = {
    cpd: ['a'], computo: { b: { nota: 'Laboratorio', fuentes: ['prueba'] } }, no_acreditada: {},
  }
  const bien = clasificarInstalaciones(sitios, datos)
  assert.equal(bien.clasificaciones.get('c').naturaleza_instalacion, 'no_acreditada')
  assert.equal(bien.incidencias.length, 1)
  assert.equal(bien.incidencias[0].nivel, 'aviso')
  const mal = clasificarInstalaciones(sitios, { ...datos, cpd: ['a', 'a', 'inexistente'], computo: { b: { nota: 'x', fuentes: ['no-existe'] } }, no_acreditada: { c: null } })
  assert.equal(mal.incidencias.filter((i) => i.nivel === 'error').length, 4)
})

test('las GPU distinguen evidencia de instalación de acceso, compra y previsión', () => {
  const row = { tipo: 'gpu', modalidad: 'instalado', modelo: 'A100', unidades: 4, tipo_unidad: 'acelerador', sistema: 'uno' }
  const sitio = (rows) => ({ id: 'prueba', computo: rows })
  assert.equal(evidenciaGpu(gpuDocumentadas(sitio([]))), 'sin_dato')
  assert.equal(evidenciaGpu(gpuDocumentadas(sitio([{ ...row, tipo: 'cpu_hpc' }]))), 'sin_dato')
  for (const modalidad of ['adquirido', 'acceso', 'previsto', 'sin_confirmar']) {
    assert.equal(evidenciaGpu(gpuDocumentadas(sitio([{ ...row, modalidad }]))), 'otra')
  }
  assert.equal(evidenciaGpu(gpuDocumentadas(sitio([{ ...row, tipo_unidad: 'nodo' }]))), 'instalada')
  assert.equal(evidenciaGpu(gpuDocumentadas(sitio([{ ...row, unidades: null }]))), 'instalada')
  const registros = gpuDocumentadas(sitio([row, { ...row, sistema: 'subconjunto', ambito: 'particion' }]))
  assert.equal(evidenciaGpu(registros), 'recuento')
  assert.equal(resumenGpu(registros), 'GPU instalada · 4 × A100 · +1 registro')
  assert.equal(registros.length, 2)
  assert(!resumenGpu(registros).includes('8 ×'))
  const disputado = gpuDocumentadas({ ...sitio([row]), id: 'tecnalia-derio-deep-learning' })
  assert.equal(evidenciaGpu(disputado), 'instalada')
  assert.match(disputado[0].aviso, /disputa/)
  assert.equal(disputado[0].unidades, 4)
})

test('conjunto real: CPD con/sin datos GPU, otro cómputo y naturaleza no acreditada', () => {
  const { sitios } = cargarSitios()
  const { clasificaciones, incidencias } = cargarClasificacion(RAIZ, sitios)
  assert(!incidencias.some((i) => i.nivel === 'error'))
  const porId = new Map(sitios.map((s) => [s.id, s]))
  const evidencia = (id) => evidenciaGpu(gpuDocumentadas(porId.get(id)))
  assert.equal(clasificaciones.get('bifi-zaragoza-cesar-agustina').naturaleza_instalacion, 'cpd')
  assert.equal(evidencia('bifi-zaragoza-cesar-agustina'), 'recuento')
  assert.equal(clasificaciones.get('ctag-porrino-haaro').naturaleza_instalacion, 'computo')
  assert.equal(clasificaciones.get('alme-almeria-aterraje-cables').naturaleza_instalacion, 'no_acreditada')
  assert.equal(evidencia('alme-almeria-aterraje-cables'), 'sin_dato')
  assert.equal(evidencia('merlin-barcelona-zona-franca'), 'otra')
  assert.equal([...clasificaciones.values()].length, sitios.length)
})
