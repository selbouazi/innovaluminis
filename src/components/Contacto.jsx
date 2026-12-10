import { useEffect, useState } from 'react'
import { foto, negocio, srcset, whatsapp } from '../data'
import { Pin, Telefono, WhatsApp } from './Iconos'

/** Índice del día de hoy en el horario (lunes = 0). */
const hoy = () => (new Date().getDay() + 6) % 7

function estadoAhora() {
  const d = new Date()
  const dia = hoy()
  const h = d.getHours() + d.getMinutes() / 60
  const cierre = dia < 4 ? 16 : dia === 4 ? 14 : null
  if (cierre && h >= 8 && h < cierre) return { abierto: true, texto: `Abierto ahora, hasta las ${cierre}:00` }
  return { abierto: false, texto: 'Ahora cerrado. Deja un WhatsApp y te contestan al abrir.' }
}

export default function Contacto() {
  const [estado, setEstado] = useState(null)
  useEffect(() => setEstado(estadoAhora()), [])

  return (
    <section id="contacto" aria-labelledby="ct-titulo" className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="mx-auto grid max-w-[1440px] overflow-hidden rounded-[36px] bg-tinta text-white lg:grid-cols-[1.1fr_0.9fr]">
        <div className="p-7 py-14 sm:p-12 lg:p-16">
          <h2 id="ct-titulo" className="font-display max-w-[15ch] text-[clamp(2.3rem,4.6vw,4.2rem)] leading-[0.98] font-semibold tracking-[-0.045em]">
            Manda una foto del hueco <span className="text-mar-claro">y te decimos qué se puede hacer.</span>
          </h2>
          <a
            href={negocio.telefonoHref}
            aria-label={`Llamar al ${negocio.telefono}`}
            className="font-display mt-10 block text-[clamp(3rem,8.4vw,7.5rem)] leading-none font-semibold tracking-[-0.05em] whitespace-nowrap text-mar-claro tabular-nums transition-colors hover:text-white"
          >
            {negocio.telefono}
          </a>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a
              href={negocio.telefonoHref}
              className="sombra-mar inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-mar px-7 text-[16px] font-semibold transition-colors hover:bg-mar-oscuro"
            >
              <Telefono /> Llamar ahora
            </a>
            <a
              href={whatsapp()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-white px-7 text-[16px] font-semibold text-tinta transition-colors hover:bg-mar-claro"
            >
              <WhatsApp /> Mandar foto por WhatsApp
            </a>
          </div>
        </div>
        <div className="relative min-h-[20rem]">
          <img
            src={foto('cortina-cristal-terraza-mar', 1200)}
            srcSet={srcset('cortina-cristal-terraza-mar')}
            sizes="(min-width: 1024px) 45vw, 100vw"
            alt="Terraza cerrada con cortina de cristal mirando al mar, montada por Innovaluminis"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="mx-auto mt-3 grid max-w-[1440px] gap-3 lg:grid-cols-[1fr_1fr_1.6fr]">
        <div className="sombra flex flex-col justify-between gap-8 rounded-[28px] bg-white p-7 sm:p-9">
          <div>
            <h3 className="font-display text-2xl font-semibold tracking-[-0.03em]">El local</h3>
            <p className="mt-3 text-[17px] leading-snug text-tinta/75">
              {negocio.calle}
              <br />
              {negocio.ciudad}
            </p>
          </div>
          <a
            href={negocio.comoLlegar}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 self-start rounded-full bg-espuma px-5 text-[15px] font-semibold transition-colors hover:bg-mar-claro"
          >
            <Pin /> Cómo llegar
          </a>
        </div>
        <div className="sombra rounded-[28px] bg-white p-7 sm:p-9">
          <h3 className="font-display text-2xl font-semibold tracking-[-0.03em]">Horario</h3>
          {estado && (
            <p className="mt-3 flex items-center gap-2 text-sm text-tinta/75" aria-live="polite">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${estado.abierto ? 'bg-emerald-500' : 'bg-tinta/30'}`} />
              {estado.texto}
            </p>
          )}
          <table className="mt-4 w-full text-[16px]">
            <tbody>
              {negocio.horario.map(([d, h], i) => (
                <tr key={d} className={estado && i === hoy() ? 'font-semibold text-mar' : 'text-tinta/75'}>
                  <th scope="row" className="py-1.5 pr-4 text-left font-[inherit]">
                    {d}
                  </th>
                  <td className="py-1.5 text-right tabular-nums">{h}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <iframe
          title="Mapa del local de Isaac Innovaluminis en Cubelles"
          src={negocio.mapaEmbed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="sombra min-h-[340px] w-full rounded-[28px] border-0"
        />
      </div>

      <footer className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 pt-10 pb-6 text-sm text-tinta/70 md:flex-row md:items-center md:justify-between">
        <img src="/marca/logo.webp" alt="Innovaluminis" width="607" height="640" loading="lazy" className="h-24 w-auto self-start md:self-auto" />
        <p>
          {negocio.razonSocial}, {negocio.categoria.toLowerCase()} en Cubelles
        </p>
        <p>© {new Date().getFullYear()}</p>
      </footer>
    </section>
  )
}
