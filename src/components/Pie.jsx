import { abrirAjustes } from '../consentimiento'
import { negocio, servicios, whatsapp } from '../data'
import { Estrella, Pin, Telefono, WhatsApp } from './Iconos'

const Titulo = ({ children }) => <h2 className="font-display text-[15px] font-semibold text-white">{children}</h2>
const enlace = 'text-white/75 transition-colors hover:text-white'

export default function Pie() {
  const año = new Date().getFullYear()
  return (
    <footer className="bg-tinta text-[15px] text-white/75">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pt-16 pb-12 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr] lg:px-12">
        <div>
          <img src="/marca/wordmark-blanco.webp" alt="Innovaluminis" width="900" height="80" loading="lazy" className="h-6 w-auto" />
          <p className="mt-5 max-w-xs leading-relaxed">
            Carpintería de aluminio y PVC en Cubelles. Ventanas, cerramientos, persianas, toldos, pérgolas y puertas a
            medida, medidos y montados por el mismo equipo.
          </p>
          <a href={negocio.maps} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-white hover:underline">
            <span className="flex text-mar-claro">
              {[0, 1, 2, 3, 4].map((i) => (
                <Estrella key={i} />
              ))}
            </span>
            {negocio.nota} en Google, {negocio.resenas} reseñas
          </a>
        </div>

        <nav aria-labelledby="pie-servicios">
          <Titulo>
            <span id="pie-servicios">Qué montamos</span>
          </Titulo>
          <ul className="mt-4 space-y-2">
            {servicios.map((s) => (
              <li key={s.nombre}>
                <a href="#trabajos" className={enlace}>
                  {s.nombre}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="pie-web">
          <Titulo>
            <span id="pie-web">La web</span>
          </Titulo>
          <ul className="mt-4 space-y-2">
            {[
              ['#presupuesto', 'Pedir presupuesto'],
              ['#trabajos', 'Trabajos'],
              ['#como', 'Cómo trabajamos'],
              ['#opiniones', 'Opiniones'],
              ['#contacto', 'El local'],
            ].map(([h, t]) => (
              <li key={h}>
                <a href={h} className={enlace}>
                  {t}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <Titulo>Contacto</Titulo>
          <ul className="mt-4 space-y-3">
            <li>
              <a href={negocio.telefonoHref} className={`inline-flex items-center gap-2 ${enlace}`}>
                <Telefono /> {negocio.telefono}
              </a>
            </li>
            <li>
              <a href={whatsapp()} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 ${enlace}`}>
                <WhatsApp /> WhatsApp
              </a>
            </li>
            <li>
              <a href={negocio.comoLlegar} target="_blank" rel="noreferrer" className={`inline-flex items-start gap-2 ${enlace}`}>
                <Pin className="mt-1 shrink-0" />
                <span>
                  {negocio.calle}
                  <br />
                  {negocio.ciudad}
                </span>
              </a>
            </li>
          </ul>
          <p className="mt-5 leading-relaxed">
            Lunes a jueves, de 8:00 a 16:00
            <br />
            Viernes, de 8:00 a 14:00
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-6 text-[13px] sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
          <p>
            © {año} {negocio.razonSocial}
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li>
              <a href="#aviso-legal" className={enlace}>
                Aviso legal
              </a>
            </li>
            <li>
              <a href="#privacidad" className={enlace}>
                Privacidad
              </a>
            </li>
            <li>
              <a href="#cookies" className={enlace}>
                Cookies
              </a>
            </li>
            <li>
              <button type="button" onClick={abrirAjustes} className={enlace}>
                Configurar cookies
              </button>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
