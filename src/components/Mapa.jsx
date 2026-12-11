import { decidir, useConsentimiento } from '../consentimiento'
import { negocio } from '../data'
import { Pin } from './Iconos'

/** El mapa de Google solo se carga si se aceptan sus cookies. Si no, se ofrece cargarlo o abrirlo en Google Maps. */
export default function Mapa({ className = '' }) {
  const ok = useConsentimiento() === 'aceptadas'
  if (ok)
    return (
      <iframe
        title="Mapa del local de Isaac Innovaluminis en Cubelles"
        src={negocio.mapaEmbed}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={`sombra min-h-[340px] w-full rounded-[28px] border-0 ${className}`}
      />
    )
  return (
    <div className={`sombra relative flex min-h-[340px] flex-col items-center justify-center gap-4 overflow-hidden rounded-[28px] bg-espuma p-8 text-center ${className}`}>
      {/* calles dibujadas, solo de ambiente */}
      <svg className="absolute inset-0 h-full w-full text-white" aria-hidden preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 300">
        <path d="M-20 210 C80 190 160 230 260 180 S380 120 420 130" stroke="currentColor" strokeWidth="14" fill="none" />
        <path d="M120 -10 L150 320 M280 -10 L250 320 M-10 90 L410 60" stroke="currentColor" strokeWidth="7" fill="none" />
      </svg>
      <span className="relative grid h-12 w-12 place-items-center rounded-full bg-mar text-white">
        <Pin />
      </span>
      <p className="relative max-w-xs text-[15px] leading-relaxed text-tinta/80">
        El mapa es de Google y usa sus cookies. Cárgalo aquí o ábrelo directamente en Google Maps.
      </p>
      <div className="relative flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => decidir('aceptadas')}
          className="h-11 rounded-full bg-tinta px-5 text-[15px] font-semibold text-white transition-colors hover:bg-tinta-800"
        >
          Cargar el mapa
        </button>
        <a
          href={negocio.comoLlegar}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 items-center rounded-full bg-white px-5 text-[15px] font-semibold text-tinta"
        >
          Abrir en Google Maps
        </a>
      </div>
    </div>
  )
}
