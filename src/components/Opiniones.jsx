import { frasesDestacadas, negocio, resenas } from '../data'
import { Estrella } from './Iconos'

const Estrellas = ({ className = 'h-4 w-4' }) => (
  <span className="flex gap-0.5" role="img" aria-label="5 estrellas">
    {[0, 1, 2, 3, 4].map((i) => (
      <Estrella key={i} className={className} />
    ))}
  </span>
)

/** Nota de Google en grande, tres reseñas reales y una cinta con frases de clientes. */
export default function Opiniones() {
  // primera frase de cada reseña, sin cortar en abreviaturas como «Sr.» y sin frases demasiado largas
  const primera = (t) => t.replace(/\b(Sr|Sra|Dr|Dra)\./g, '$1\u0000').split('.')[0].replaceAll('\u0000', '.') + '.'
  const cinta = [...frasesDestacadas, ...resenas.map((r) => primera(r.texto)).filter((f) => f.length >= 12 && f.length <= 110)]

  return (
    <section id="opiniones" aria-labelledby="op-titulo" className="overflow-hidden py-[clamp(5rem,10vw,9rem)]">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <h2 id="op-titulo" className="font-display max-w-[16ch] text-[clamp(2.6rem,5.6vw,5rem)] leading-[0.95] font-semibold tracking-[-0.045em]">
          {negocio.resenas} reseñas. <span className="text-mar">Un {negocio.nota} de media.</span>
        </h2>

        <div className="mt-12 grid gap-3 md:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          <a
            href={negocio.maps}
            target="_blank"
            rel="noreferrer"
            className="sombra-mar group flex min-h-[22rem] flex-col justify-between rounded-[28px] bg-mar p-7 text-white transition-colors hover:bg-mar-oscuro"
          >
            <Estrellas className="h-5 w-5 text-mar-claro" />
            <div>
              <p className="font-display text-[5.5rem] leading-[0.85] font-semibold tracking-[-0.05em]">{negocio.nota}</p>
              <p className="mt-4 text-[17px] leading-snug text-white/90">
                de media en {negocio.resenas} reseñas de Google
              </p>
              <span className="mt-6 inline-flex items-center gap-2 text-[15px] font-semibold">
                Leerlas en Google
                <svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden>
                  <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
                </svg>
              </span>
            </div>
          </a>
          {resenas.map((r) => (
            <figure key={r.nombre} className="sombra flex min-h-[22rem] flex-col justify-between rounded-[28px] bg-white p-7">
              <div>
                <Estrellas className="h-4 w-4 text-mar" />
                <blockquote className="mt-5 text-[17px] leading-relaxed">«{r.texto}»</blockquote>
              </div>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="font-display grid h-11 w-11 place-items-center rounded-full bg-espuma text-lg font-semibold text-mar" aria-hidden>
                  {r.nombre[0]}
                </span>
                <span className="leading-tight">
                  <span className="block font-semibold">{r.nombre}</span>
                  <span className="text-sm text-tinta/70">{r.cuando}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* cinta de frases de clientes */}
      <div className="relative mt-14 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" aria-hidden>
        <div className="marquesina flex w-max gap-3">
          {[...cinta, ...cinta].map((f, i) => (
            <span key={i} className="font-display rounded-full border border-tinta/10 bg-white px-6 py-3.5 text-xl font-medium tracking-[-0.02em] whitespace-nowrap">
              «{f}»
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
