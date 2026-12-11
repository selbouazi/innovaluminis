import { useState } from 'react'
import { foto, servicios, srcset, whatsapp } from '../data'
import { WhatsApp } from './Iconos'

/**
 * Servicios: eliges un tipo de obra y a la derecha cambia una sola foto grande de una obra real.
 * Debajo del activo, su texto y un WhatsApp ya escrito pidiendo presupuesto de eso.
 */
export default function Trabajos() {
  const [activo, setActivo] = useState(0)
  const s = servicios[activo]

  return (
    <section id="trabajos" aria-labelledby="trb-titulo" className="px-5 py-[clamp(5rem,10vw,9rem)] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="trb-titulo" className="font-display max-w-[14ch] text-[clamp(2.6rem,5.6vw,5rem)] leading-[0.95] font-semibold tracking-[-0.045em]">
            Lo que montamos, <span className="text-mar">en casas como la tuya.</span>
          </h2>
          <p className="max-w-sm text-[17px] leading-relaxed text-tinta/70 lg:pb-2">
            Nueve tipos de obra en aluminio y PVC. Cada foto es de una casa de un cliente, no de catálogo.
          </p>
        </div>

        {/* móvil: fichas deslizables */}
        <div className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:hidden" role="tablist" aria-label="Tipos de obra">
          {servicios.map((x, i) => (
            <button
              key={x.nombre}
              role="tab"
              aria-selected={activo === i}
              onClick={() => setActivo(i)}
              className={`min-h-11 shrink-0 rounded-full px-4 text-[15px] font-medium transition-colors ${
                activo === i ? 'bg-tinta text-white' : 'bg-espuma text-tinta'
              }`}
            >
              {x.nombre}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:mt-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
          {/* escritorio: lista */}
          <ul className="hidden lg:block" role="tablist" aria-label="Tipos de obra" aria-orientation="vertical">
            {servicios.map((x, i) => {
              const on = activo === i
              return (
                <li key={x.nombre} role="presentation">
                  <button
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActivo(i)}
                    onPointerEnter={() => setActivo(i)}
                    className={`font-display group flex w-full items-center justify-between rounded-[22px] px-6 py-3.5 text-left text-[clamp(1.5rem,2.2vw,2.05rem)] leading-tight font-medium tracking-[-0.035em] transition-[background,color] duration-300 ${
                      on ? 'sombra bg-white text-tinta' : 'text-tinta/55 hover:text-tinta'
                    }`}
                  >
                    {x.nombre}
                    <span
                      aria-hidden
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-all duration-300 ${
                        on ? 'bg-mar text-white' : 'scale-75 bg-transparent text-transparent'
                      }`}
                    >
                      <svg viewBox="0 0 16 16" className="h-4 w-4">
                        <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
                      </svg>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          {/* foto grande + ficha */}
          <div className="lg:sticky lg:top-24 lg:self-start" role="tabpanel" aria-label={s.nombre}>
            <div className="relative h-[min(68svh,560px)] overflow-hidden rounded-[32px] bg-espuma lg:h-[min(76svh,700px)] lg:rounded-[36px]">
              {servicios.map((x, i) => (
                <img
                  key={x.nombre}
                  src={foto(x.fotos[0][0], 1200)}
                  srcSet={srcset(x.fotos[0][0])}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  alt={i === activo ? x.fotos[0][1] : ''}
                  aria-hidden={i !== activo}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className={`absolute inset-0 h-full w-full object-cover transition-[opacity,scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    i === activo ? 'scale-100 opacity-100' : 'scale-[1.04] opacity-0'
                  }`}
                />
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-tinta/80 via-tinta/10 to-transparent" />
              <div className="absolute right-4 bottom-4 left-4 flex flex-col gap-4 rounded-[24px] border border-white/25 bg-white/15 p-5 text-white backdrop-blur-xl sm:right-5 sm:bottom-5 sm:left-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
                <div className="max-w-md">
                  <p className="font-display text-2xl font-semibold tracking-[-0.03em]">{s.nombre}</p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-white/90">{s.texto}</p>
                </div>
                <a
                  href={whatsapp(`Hola Isaac, quería pedir presupuesto de ${s.nombre.toLowerCase()} para `)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-tinta transition-colors hover:bg-mar-claro"
                >
                  <WhatsApp /> Pedir presupuesto
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
