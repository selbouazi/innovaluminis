import { negocio } from '../data'
import { Telefono } from './Iconos'

/** Barra flotante en forma de píldora: se lee igual sobre el 3D oscuro que sobre las secciones claras. */
export default function Cabecera() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5">
      <div className="sombra mx-auto flex max-w-[1400px] items-center justify-between gap-4 rounded-full bg-arena/95 py-2 pr-2 pl-5 backdrop-blur-xl">
        <a href="#inicio" className="rounded-full py-1" aria-label="Innovaluminis, volver al inicio">
          <img src="/marca/wordmark.webp" alt="" width="900" height="80" className="h-[15px] w-auto sm:h-[19px]" />
        </a>
        <nav aria-label="Secciones" className="hidden items-center gap-1 text-[15px] lg:flex">
          {[
            ['#presupuesto', 'Presupuesto'],
            ['#trabajos', 'Trabajos'],
            ['#como', 'Cómo trabajamos'],
            ['#opiniones', 'Opiniones'],
            ['#contacto', 'El local'],
          ].map(([h, t]) => (
            <a key={h} href={h} className="rounded-full px-4 py-2.5 text-tinta/75 transition-colors hover:bg-espuma hover:text-tinta">
              {t}
            </a>
          ))}
        </nav>
        <a
          href={negocio.telefonoHref}
          className="sombra-mar inline-flex h-11 items-center gap-2 rounded-full bg-mar px-5 text-[15px] font-semibold text-white transition-colors hover:bg-mar-oscuro"
        >
          <Telefono /> <span className="hidden tabular-nums sm:inline">{negocio.telefono}</span>
          <span className="sm:hidden">Llamar</span>
        </a>
      </div>
    </header>
  )
}
