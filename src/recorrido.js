import { useEffect, useState, useSyncExternalStore } from 'react'

/**
 * Estado compartido del recorrido: el scroll escribe aquí y la escena 3D lo lee en cada fotograma
 * (sin pasar por React, para no renderizar en cada píxel de scroll).
 */
export const recorrido = { progress: 0, motor: -1 }

/** La escena solo se dibuja cuando algo cambia: scroll, configurador o motor la despiertan. */
let despertador = null
export const alDespertar = (f) => (despertador = f)
const despertar = () => despertador?.()

/** Parte de cada capítulo en la que la escena se queda quieta para leer; el resto es transición. */
export const HOLD = 0.5

export const capitulos = [
  { id: 'portada', nombre: 'Inicio' },
  { id: 'luz', nombre: 'Persianas' },
  { id: 'despiece', nombre: 'Por dentro' },
  { id: 'apertura', nombre: 'Apertura' },
  { id: 'mosquitera', nombre: 'Mosquiteras' },
  { id: 'medida', nombre: 'A medida' },
  { id: 'terraza', nombre: 'Terraza' },
  { id: 'cierre', nombre: 'Tu ventana' },
]
export const N = capitulos.length

export function fase(progress) {
  const scaled = Math.min(Math.max(progress, 0), 0.99999) * N
  const index = Math.floor(scaled)
  const local = scaled - index
  const transition = index === N - 1 ? 0 : Math.min(Math.max((local - HOLD) / (1 - HOLD), 0), 1)
  return { index, local, transition }
}

const listeners = new Set()
let current = 0
export function setProgress(p) {
  recorrido.progress = p
  despertar()
  const { index } = fase(p)
  if (index !== current) {
    current = index
    listeners.forEach((l) => l(index))
  }
}

export function useCapitulo() {
  const [index, setIndex] = useState(current)
  useEffect(() => {
    listeners.add(setIndex)
    return () => listeners.delete(setIndex)
  }, [])
  return index
}

/** Pulsador del motor de la persiana: baja y vuelve a subir sola. */
export const probarMotor = () => {
  recorrido.motor = performance.now()
  despertar()
}

/* ---------- configurador ---------- */

export const APERTURAS = [
  { id: 'oscilobatiente', nombre: 'Oscilobatiente' },
  { id: 'batiente', nombre: 'Batiente' },
  { id: 'corredera', nombre: 'Corredera' },
]
export const ACABADOS = [
  { id: 'antracita', nombre: 'Antracita', color: '#383e42' },
  { id: 'blanco', nombre: 'Blanco', color: '#eceeec' },
  { id: 'plata', nombre: 'Plata anodizado', color: '#a9adb0' },
  { id: 'verde', nombre: 'Verde oscuro', color: '#2f4a3c' },
  { id: 'madera', nombre: 'Imitación madera', color: '#7a5233' },
]
export const MATERIALES = [
  { id: 'aluminio', nombre: 'Aluminio' },
  { id: 'pvc', nombre: 'PVC' },
]
export const LIMITES = { ancho: [600, 2000], alto: [600, 2200] }

let config = { apertura: 'oscilobatiente', acabado: 'antracita', material: 'aluminio', ancho: 1000, alto: 1350 }
const configListeners = new Set()
export const getConfig = () => config
export function setConfig(parcial) {
  config = { ...config, ...parcial }
  configListeners.forEach((l) => l())
  despertar()
}
const suscribir = (l) => (configListeners.add(l), () => configListeners.delete(l))
export const useConfig = () => useSyncExternalStore(suscribir, getConfig)

export function mensajeConfig(c = config) {
  const ap = APERTURAS.find((a) => a.id === c.apertura).nombre.toLowerCase()
  const ac = ACABADOS.find((a) => a.id === c.acabado).nombre.toLowerCase()
  const mat = c.material === 'pvc' ? 'PVC' : 'aluminio'
  return `Hola Isaac, me interesa una ventana ${ap} de ${mat} en ${ac}, de unos ${c.ancho} × ${c.alto} mm. ¿Cuándo podríais venir a medir?`
}

/* ---------- etiquetas HTML ancladas a puntos 3D ---------- */
/** La escena escribe aquí la posición en pantalla y la opacidad de cada etiqueta; el DOM la pinta. */
export const anclas = new Map()
export function registrarAncla(id, el) {
  if (el) anclas.set(id, el)
  else anclas.delete(id)
}
