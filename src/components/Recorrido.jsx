import { lazy, Suspense, useEffect, useRef, useState } from 'react'

import { ScrollTrigger } from '../movimiento'
import { capitulos, HOLD, N, setProgress, useCapitulo } from '../recorrido'
import { negocio, srcset, whatsapp } from '../data'
import { Estrella, Flecha, Telefono, WhatsApp } from './Iconos'



const Escena = lazy(() => import('../three/Escena'))
const PANTALLAS_POR_CAPITULO = 1.35

function useReducida() {
  const [r, setR] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const f = () => setR(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [])
  return r
}

const webgl = (() => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
})()

function Foto({ nombre, alt, w, h, className = '' }) {
  return (
    <img
      src={`/fotos/${nombre}-640.webp`}
      srcSet={srcset(nombre)}
      sizes="220px"
      width={w}
      height={h}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`block bg-antracita object-cover ${className}`}
    />
  )
}

function Botones({ principal = 'llamar' }) {
  const llamar = (
    <a
      key="llamar"
      href={negocio.telefonoHref}
      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-mar px-6 font-semibold text-white sombra-mar transition-colors hover:bg-mar-oscuro"
    >
      <Telefono /> Llamar al {negocio.telefono}
    </a>
  )
  const wa = (
    <a
      key="wa"
      href={whatsapp()}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 font-medium text-lacado backdrop-blur-md transition-colors hover:bg-white/20"
    >
      <WhatsApp /> {principal === 'visita' ? 'Pedir visita por WhatsApp' : 'Escribir por WhatsApp'}
    </a>
  )
  return <div className="mt-7 flex flex-col gap-3 sm:flex-row">{principal === 'visita' ? [wa, llamar] : [llamar, wa]}</div>
}

/* Textos de cada capítulo. Solo el primero lleva el h1. */
const paneles = [
  {
    cuerpo: (
      <>
        <a
          href={negocio.maps}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-[15px] text-lacado/85 hover:text-lacado"
        >
          <span className="flex text-mar-claro">
            {[0, 1, 2, 3, 4].map((i) => (
              <Estrella key={i} />
            ))}
          </span>
          <span>
            <strong className="font-semibold text-lacado">{negocio.nota}</strong> en Google, {negocio.resenas} reseñas
          </span>
        </a>
        <h1 className="font-display mt-5 text-[2.35rem] leading-[0.98] font-semibold tracking-[-0.045em] text-lacado sm:text-6xl lg:text-[4.6rem]">
          Ventanas y terrazas de aluminio, <span className="text-mar-claro">a medida en Cubelles.</span>
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-lacado/80">
          Isaac viene a tu casa, toma medidas, te enseña opciones y lo instala. Aluminio y PVC a medida, desde nuestro
          local en {negocio.calle.replace(', local', '')}.
        </p>
        <Botones />
      </>
    ),
  },
  {
    titulo: 'Sube la persiana. Entra la luz.',
    texto:
      'Persianas de aluminio enrollables, manuales o motorizadas con pulsador. Es lo que más nos piden y lo que más se nombra en nuestras reseñas.',
    foto: { nombre: 'persiana-motorizada', alt: 'Persiana motorizada instalada por Isaac, con su pulsador', w: 720, h: 720 },
  },
  {
    titulo: 'Lo que no se ve es lo que aísla.',
    texto:
      'Separamos la ventana en capas: marco exterior, rotura de puente térmico, marco interior y doble vidrio con cámara. Así el calor del verano y el frío del invierno se quedan fuera, y el ruido de la calle también.',
  },
  {
    titulo: 'Oscila para ventilar. Bate para abrir.',
    texto:
      'Ventanas y balconeras oscilobatientes, correderas o con fijo. En antracita, en blanco o en el color de tu fachada, de aluminio o de PVC.',
    foto: { nombre: 'corredera-antracita-luz', alt: 'Corredera antracita instalada por Isaac, con el sol entrando', w: 1080, h: 1080 },
  },
  {
    titulo: 'Mosquiteras que no estorban.',
    texto:
      'Enrollables, correderas o plisadas. Bajan cuando las necesitas y se recogen en su guía el resto del año.',
  },
  {
    titulo: 'Cada hueco es distinto.',
    texto:
      'Por eso no vendemos medidas estándar. Vamos a tu casa a medir, te explicamos qué conviene y te damos presupuesto. Luego fabricamos e instalamos el día y a la hora que quedamos.',
    foto: { nombre: 'equipo-persiana', alt: 'Instalador de Innovaluminis trabajando en una persiana', w: 1080, h: 1080 },
    visita: true,
  },
]

function Panel({ i, activo }) {
  const p = paneles[i]
  return (
    <div
      aria-hidden={!activo}
      inert={!activo ? true : undefined}
      className={`absolute inset-x-0 bottom-0 px-5 pb-10 transition-[opacity,transform] duration-500 ease-out sm:px-8 lg:top-0 lg:right-auto lg:bottom-0 lg:flex lg:w-[46%] lg:max-w-[640px] lg:items-center lg:pb-0 lg:pl-10 xl:pl-16 ${
        activo ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <div>
        {p.cuerpo ?? (
          <>
            <p className="font-display flex gap-3 text-[15px] font-medium text-mar-claro">
              <span className="tabular-nums text-mar-claro/70">
                {i}/{N - 1}
              </span>
              {capitulos[i].nombre}
            </p>
            <h2 className="font-display mt-3 text-[2rem] leading-[1.02] font-semibold tracking-[-0.04em] text-lacado sm:text-5xl">
              {p.titulo}
            </h2>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-lacado/80">{p.texto}</p>
            {p.foto && (
              <figure className="mt-6 hidden items-end gap-4 sm:flex">
                <Foto {...p.foto} className="h-36 w-28 rounded-[3px] ring-1 ring-lacado/15" />
                <figcaption className="max-w-[14rem] pb-1 text-sm text-lacado/60">Trabajo real de Isaac en la zona.</figcaption>
              </figure>
            )}
            {p.visita && <Botones principal="visita" />}
          </>
        )}
      </div>
    </div>
  )
}

function Indice({ activo, irA }) {
  return (
    <nav aria-label="Capítulos del recorrido" className="absolute top-1/2 right-5 hidden -translate-y-1/2 lg:block xl:right-10">
      <ol className="flex flex-col gap-1">
        {capitulos.map((c, i) => (
          <li key={c.id}>
            <button
              onClick={() => irA(i)}
              aria-current={activo === i ? 'step' : undefined}
              className={`group flex w-full items-center justify-end gap-3 py-1.5 text-right text-[13px] transition-colors ${
                activo === i ? 'text-lacado' : 'text-lacado/45 hover:text-lacado/80'
              }`}
            >
              {c.nombre}
              <span
                className={`block h-px transition-all duration-300 ${activo === i ? 'w-8 bg-mar-claro' : 'w-4 bg-current'}`}
              />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default function Recorrido() {
  const pista = useRef(null)
  const trigger = useRef(null)
  const activo = useCapitulo()
  const reducida = useReducida()
  const [lista, setLista] = useState(false)

  useEffect(() => {
    if (!pista.current) return
    trigger.current = ScrollTrigger.create({
      trigger: pista.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => setProgress(self.progress),
    })
    setProgress(trigger.current.progress)
    return () => trigger.current?.kill()
  }, [])

  const irA = (i) => {
    const t = trigger.current
    if (!t) return
    const top = t.start + (t.end - t.start) * ((i + HOLD * 0.4) / N)
    window.scrollTo({ top, behavior: reducida ? 'auto' : 'smooth' })
  }

  return (
    <section
      id="inicio"
      ref={pista}
      aria-label="Recorrido por una ventana de Isaac Innovaluminis"
      className="relative bg-tinta"
      style={{ height: `${N * PANTALLAS_POR_CAPITULO * 100}svh` }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {webgl ? (
          <div className="absolute inset-0" aria-hidden>
            <Suspense fallback={null}>
              <Escena reducida={reducida} onListo={() => setLista(true)} />
            </Suspense>
          </div>
        ) : (
          <img
            src="/fotos/corredera-antracita-luz-1200.webp"
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-50"
          />
        )}
        {/* velo para que el texto se lea siempre */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-tinta via-tinta/55 to-transparent lg:bg-gradient-to-r lg:from-tinta/90 lg:via-tinta/35 lg:to-transparent" />
        <div
          className={`pointer-events-none absolute inset-0 bg-tinta transition-opacity duration-700 ${
            lista || !webgl ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {paneles.map((_, i) => (
          <Panel key={i} i={i} activo={activo === i} />
        ))}

        <Indice activo={activo} irA={irA} />

        <div
          className={`pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-sm text-lacado/60 transition-opacity lg:flex ${
            activo === 0 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <Flecha className="motion-safe:animate-bounce" /> Baja para subir la persiana
        </div>
      </div>
    </section>
  )
}
