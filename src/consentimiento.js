import { useSyncExternalStore } from 'react'

/**
 * Consentimiento de cookies. La web no usa cookies propias ni analítica; las únicas de terceros
 * son las del mapa de Google, que solo se carga si se aceptan.
 * Valores: null (sin decidir), 'aceptadas', 'rechazadas'.
 */
const CLAVE = 'innovaluminis-cookies'
const leer = () => {
  try {
    return localStorage.getItem(CLAVE)
  } catch {
    return null
  }
}
let valor = leer()
let panelAbierto = false
const oyentes = new Set()
const avisar = () => oyentes.forEach((l) => l())
const suscribir = (l) => (oyentes.add(l), () => oyentes.delete(l))

export function decidir(v) {
  valor = v
  panelAbierto = false
  try {
    localStorage.setItem(CLAVE, v)
  } catch {
    /* sin almacenamiento: vale para esta visita */
  }
  avisar()
}
export function abrirAjustes() {
  panelAbierto = true
  avisar()
}
export const useConsentimiento = () => useSyncExternalStore(suscribir, () => valor)
// El aviso no sale al entrar: sin aceptar no se carga nada de terceros, y el mapa pide permiso él mismo.
export const usePanelCookies = () => useSyncExternalStore(suscribir, () => panelAbierto)
