// Dos dimensiones independientes: el recinto físico y la evidencia del hardware.
// No se deduce la existencia de un CPD de la potencia, modelo comercial ni GPU.
import { MODALIDAD_COMPUTO_ETIQUETA } from './computo.js'
import { avisoComputo, modeloComputo } from './computo-presentacion.js'

export const NATURALEZA_ETIQUETA = {
  cpd: 'CPD o proyecto de CPD',
  computo: 'Otro emplazamiento de cómputo',
  no_acreditada: 'Naturaleza sin acreditar',
}

// Etiquetas breves para los selectores (también a 390 px de anchura).
export const NATURALEZA_FILTRO_ETIQUETA = {
  cpd: 'CPD o proyecto',
  computo: 'Otro cómputo',
  no_acreditada: 'CPD sin acreditar',
}

export const GPU_EVIDENCIA_ETIQUETA = {
  recuento: 'GPU instalada · recuento publicado',
  instalada: 'GPU instalada · sin recuento inequívoco',
  otra: 'GPU · instalación sin acreditar',
  sin_dato: 'GPU · sin dato publicado',
}

// El filtro permite ver hardware instalado con o sin cantidad en una sola vista.
export const GPU_FILTRO_ETIQUETA = {
  'recuento,instalada': 'GPU instalada (todas)',
  recuento: 'Instalada · cifra publicada',
  instalada: 'Instalada · sin cifra cierta',
  otra: 'Instalación no acreditada',
  sin_dato: 'Sin dato publicado',
}

export function naturaleza(sitio) {
  return Object.hasOwn(NATURALEZA_ETIQUETA, sitio.naturaleza_instalacion)
    ? sitio.naturaleza_instalacion : 'no_acreditada'
}

// Una cantidad válida aquí es una lectura de un registro, nunca un total del
// emplazamiento. Las discrepancias ya conocidas no reciben el badge de recuento.
export function gpuDocumentadas(sitio) {
  return (sitio.computo ?? []).filter((c) => c.tipo === 'gpu').map((c) => {
    const registro = { ...c, proyecto: sitio.id }
    const aviso = avisoComputo(registro)
    return {
      sistema: c.sistema,
      modelo: modeloComputo(registro),
      unidades: c.tipo_unidad === 'acelerador' && c.unidades > 0 ? c.unidades : null,
      modalidad: c.modalidad ?? 'sin_confirmar',
      situacion: MODALIDAD_COMPUTO_ETIQUETA[c.modalidad] ?? MODALIDAD_COMPUTO_ETIQUETA.sin_confirmar,
      fecha: c.fecha_dato,
      aviso,
    }
  })
}

export function evidenciaGpu(registros) {
  const instalados = registros.filter((r) => r.modalidad === 'instalado')
  if (instalados.some((r) => r.unidades != null && !r.aviso)) return 'recuento'
  if (instalados.length) return 'instalada'
  if (registros.length) return 'otra'
  return 'sin_dato'
}

export function resumenGpu(registros) {
  const evid = evidenciaGpu(registros)
  const lecturas = registros.filter((r) => r.modalidad === 'instalado' && r.unidades != null && !r.aviso)
  // Una misma ficha puede describir sistemas y partes; no fusionamos ni sumamos.
  if (!lecturas.length) return GPU_EVIDENCIA_ETIQUETA[evid]
  const primera = lecturas[0]
  return `GPU instalada · ${primera.unidades.toLocaleString('es-ES')} × ${primera.modelo}${lecturas.length > 1 ? ` · +${lecturas.length - 1} ${lecturas.length === 2 ? 'registro' : 'registros'}` : ''}`
}
