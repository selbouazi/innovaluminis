import { useEffect, useState } from 'react'

/**
 * Estado compartido del recorrido: el scroll escribe aquí y la escena 3D lo lee en cada fotograma
 * (sin pasar por React, para no renderizar en cada píxel de scroll).
 */
export const recorrido = { progress: 0 }

/** Parte de cada capítulo en la que la escena se queda quieta para leer; el resto es transición. */
export const HOLD = 0.5

export const capitulos = [
  { id: 'portada', nombre: 'Inicio' },
  { id: 'luz', nombre: 'Persianas' },
  { id: 'despiece', nombre: 'Por dentro' },
  { id: 'apertura', nombre: 'Apertura' },
  { id: 'mosquitera', nombre: 'Mosquiteras' },
  { id: 'medida', nombre: 'A medida' },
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
