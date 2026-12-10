import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

/** Escritorio con movimiento permitido: aquí van los pins y los parallax. */
export const CON_MOVIMIENTO = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'
/** Cualquier pantalla con movimiento permitido. */
export const MOVIMIENTO = '(prefers-reduced-motion: no-preference)'

/**
 * Animaciones de GSAP ligadas a un elemento. `crear(mm)` recibe un gsap.matchMedia para
 * declarar cada variante; todo se deshace al desmontar.
 */
export function useAnimacion(ref, crear) {
  useLayoutEffect(() => {
    if (!ref.current) return
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => crear(mm), ref)
    return () => {
      mm.revert()
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

if (typeof window !== 'undefined') {
  window.addEventListener('load', () => ScrollTrigger.refresh())
}
