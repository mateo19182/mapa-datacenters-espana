import test from 'node:test'
import assert from 'node:assert/strict'
import { cargarSitios } from './load.mjs'
import { resumirPorEtapa, resumirPotencia } from './potencia.mjs'

const { sitios } = cargarSitios()
const ficha = (id) => sitios.find((s) => s.id === id)

test('los edificios de Digital Realty se suman sin sumar las lecturas rivales de MAD5', () => {
  const sitio = ficha('digital-realty-madrid-julian-camarillo')
  assert.ok(sitio.potencia.every((p) => p.ambito === 'edificio' && /^MAD[1-5]$/.test(p.edificio)))
  const etapas = resumirPorEtapa(sitio.potencia)
  assert.equal(etapas.operativa.no_especificado.valor_mw, 40.4)
  assert.equal(etapas.operativa.no_especificado.discrepancia, true)
  assert.ok([24, 40].includes(etapas.prevista.no_especificado.valor_mw))
  assert.equal(etapas.prevista.no_especificado.discrepancia, true)
  assert.notEqual(etapas.prevista.no_especificado.valor_mw, 64)
})

test('los objetivos de DATA4 y MD5 definitivo no se convierten en capacidad operativa', () => {
  const potenciaMad01 = ficha('data4-alcobendas-mad01').potencia
  const mad01 = resumirPorEtapa(potenciaMad01)
  // Los dos edificios existentes documentados por el operador en 2024 aportan
  // capacidad parcial, no el objetivo de campus ni DC03 sin entrega confirmada.
  assert.deepEqual(potenciaMad01.filter((p) => p.tipo === 'it' && p.estado_asociado === 'operativo').map((p) => [p.edificio, p.valor_mw, p.fecha_dato]), [['DC01', 13, '2024'], ['DC02', 6.6, '2024']])
  assert.equal(mad01.operativa.it.valor_mw, 19.6)
  assert.equal(mad01.operativa.it.base, 'suma_de_edificios')
  assert.equal(mad01.operativa.it.registros, 2)
  assert.equal(potenciaMad01.find((p) => p.edificio === 'DC03').estado_asociado, 'desconocido')
  assert.equal(mad01.sin_desglose.it.valor_mw, 50)
  assert.equal(resumirPotencia(potenciaMad01).it.valor_mw, 50)
  const mad02 = resumirPorEtapa(ficha('data4-san-agustin-del-guadalix-mad02').potencia)
  assert.equal(mad02.operativa.it, null)
  assert.equal(mad02.prevista.it.valor_mw, 48)
  const md5 = ficha('equinix-alcobendas-campus').potencia.filter((p) => p.edificio === 'MD5')
  assert.equal(md5.find((p) => p.valor_mw === 9.6).estado_asociado, 'anunciado')
  assert.equal(md5.find((p) => p.valor_mw === 4).estado_asociado, 'operativo')
})

test('los inventarios físicos de GPU se distinguen de acceso, previsión y traslado sin confirmar', () => {
  const picasso = ficha('scbi-uma-malaga-picasso').computo
  assert.equal(picasso.find((c) => c.modelo.startsWith('NVIDIA A100')).unidades, 32)
  const b200 = picasso.find((c) => c.modelo === 'NVIDIA B200')
  assert.equal(b200.unidades, 16)
  assert.equal(b200.modalidad, 'instalado')
  assert.equal(b200.fecha_dato, null)
  assert.ok(b200.fuentes.includes('src-hardware-20261014'))
  const h200 = ficha('cluster-tic-galicia-a-coruna-csa').computo.find((c) => c.modelo.includes('H200'))
  assert.equal(h200.modalidad, 'acceso')
  assert.equal(h200.unidades, null)
  const anunciado = ficha('merlin-barcelona-zona-franca').computo.find((c) => c.unidades === 10224)
  assert.equal(anunciado.modalidad, 'previsto')
  // Caléndula sigue en CRAI-TIC; el futuro traslado a Gaspar Morocho no añade otro inventario.
  assert.deepEqual(ficha('scayle-leon-gaspar-morocho').computo, [])
  const calendula = ficha('scayle-leon-vegazana-crai-tic').computo.filter((c) => c.tipo === 'gpu')
  assert.equal(calendula.length, 1)
  assert.equal(calendula[0].modalidad, 'instalado')
  assert.equal(calendula[0].unidades, 181)
  assert.equal(calendula[0].ambito, 'sistema')
  const sirius = ficha('upv-valencia-asic-4l').computo.filter((c) => c.tipo === 'gpu')
  assert.equal(sirius.length, 1)
  assert.equal(sirius[0].modalidad, 'instalado')
  assert.equal(sirius[0].unidades, 8)
})

test('los tres nuevos emplazamientos no reciben coordenadas de oficinas o recintos por inferencia', () => {
  for (const id of ['upf-barcelona-correfoc', 'uib-palma-talaia', 'nxn-madrid-juan-carlos-i']) {
    const { ubicacion } = ficha(id)
    assert.equal(ubicacion.lat, null)
    assert.equal(ubicacion.lon, null)
    assert.equal(ubicacion.no_derivar, true)
  }
})
