import { foto, srcset } from '../data'

const pasos = [
  ['Llamas o mandas una foto', 'Por teléfono o por WhatsApp, con una foto del hueco. Te decimos qué se puede hacer.'],
  ['Isaac va a medir', 'Va a tu casa a la hora que quedasteis, toma medidas y te explica las opciones con calma.'],
  ['Lo montamos', 'El equipo lo instala a medida y deja la obra recogida.'],
]

/** Cómo se trabaja: tres pasos y una foto del equipo en una obra. */
export default function Como() {
  return (
    <section id="como" aria-labelledby="como-titulo" className="px-3 sm:px-5">
      <div className="mx-auto grid max-w-[1440px] gap-3 rounded-[36px] bg-espuma p-3 lg:grid-cols-[1.05fr_1fr] lg:p-4">
        <div className="relative min-h-[26rem] overflow-hidden rounded-[28px] lg:min-h-[44rem]">
          <img
            src={foto('equipo-instalando', 1200)}
            srcSet={srcset('equipo-instalando')}
            sizes="(min-width: 1024px) 50vw, 100vw"
            alt="Instalador de Innovaluminis ajustando una mampara junto a una escalera"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-tinta/85 via-transparent to-transparent" />
          <h2
            id="como-titulo"
            className="font-display absolute right-6 bottom-6 left-6 text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-white sm:right-10 sm:bottom-10 sm:left-10"
          >
            Llamas, medimos, <span className="text-mar-claro">montamos.</span>
          </h2>
        </div>

        <ol className="grid gap-3">
          {pasos.map(([t, d], i) => (
            <li key={t} className="flex flex-col justify-between gap-10 rounded-[28px] bg-white p-7 sm:p-9">
              <span className="font-display grid h-12 w-12 place-items-center rounded-full bg-mar text-xl font-semibold text-white">
                {i + 1}
              </span>
              <div>
                <h3 className="font-display text-[clamp(1.6rem,2.4vw,2.2rem)] leading-tight font-semibold tracking-[-0.035em]">{t}</h3>
                <p className="mt-2 max-w-md text-[17px] leading-relaxed text-tinta/70">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
