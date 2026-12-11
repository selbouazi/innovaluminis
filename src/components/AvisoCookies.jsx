import { decidir, usePanelCookies } from '../consentimiento'

/** Aviso de cookies: no bloquea la página y aceptar y rechazar pesan lo mismo. */
export default function AvisoCookies() {
  const abierto = usePanelCookies()
  if (!abierto) return null
  return (
    <div
      role="dialog"
      aria-labelledby="ck-titulo"
      aria-describedby="ck-texto"
      className="sombra fixed right-3 bottom-3 left-3 z-50 rounded-[24px] bg-arena p-5 text-tinta sm:right-5 sm:left-auto sm:max-w-md sm:p-6"
    >
      <p id="ck-titulo" className="font-display text-lg font-semibold tracking-[-0.02em]">
        Cookies, solo para el mapa
      </p>
      <p id="ck-texto" className="mt-2 text-[15px] leading-relaxed text-tinta/75">
        Esta web no usa cookies propias ni analítica. El mapa del local es de Google y, si lo cargas, Google puede poner
        sus cookies. Tú decides.{' '}
        <a href="#cookies" className="font-medium text-mar underline underline-offset-2">
          Más información
        </a>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => decidir('rechazadas')}
          className="h-11 rounded-full bg-tinta px-4 text-[15px] font-semibold text-white transition-colors hover:bg-tinta-800"
        >
          Rechazar
        </button>
        <button
          type="button"
          onClick={() => decidir('aceptadas')}
          className="h-11 rounded-full bg-tinta px-4 text-[15px] font-semibold text-white transition-colors hover:bg-tinta-800"
        >
          Aceptar
        </button>
      </div>
    </div>
  )
}
