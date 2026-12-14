import { lazy, Suspense, useEffect, useRef, useState } from 'react'

import { ScrollTrigger } from '../movimiento'
import { capitulos, HOLD, N, probarMotor, registrarAncla, setProgress, useCapitulo } from '../recorrido'
import { foto, negocio, srcset } from '../data'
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

/**
 * Solo se carga el 3D si hay tarjeta gráfica de verdad. Sin ella (dibujo por software) el 3D
 * bloquearía el procesador, así que se queda el póster fijo, que cuenta lo mismo.
 */
const webgl = (() => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return false
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const gpu = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return !/swiftshader|llvmpipe|software|basic render/i.test(gpu)
  } catch {
    return false
  }
})()

/* ---------- fotos de obra: grandes y ampliables ---------- */
function Ampliada({ foto: f, onCerrar }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (f && !d.open) d.showModal()
    if (!f && d.open) d.close()
  }, [f])
  return (
    <dialog
      ref={ref}
      onClose={onCerrar}
      onClick={(e) => e.target === ref.current && onCerrar()}
      aria-label={f?.alt ?? 'Foto de obra'}
      className="m-auto max-h-[92svh] max-w-[min(92vw,1100px)] overflow-visible bg-transparent p-0 backdrop:bg-tinta/85 backdrop:backdrop-blur-sm"
    >
      {f && (
        <figure className="relative">
          <img
            src={foto(f.nombre, 1200)}
            alt={f.alt}
            className="max-h-[84svh] w-auto rounded-[24px] object-contain shadow-2xl"
          />
          <figcaption className="mt-3 text-center text-[15px] text-white/85">{f.alt}</figcaption>
          <button
            onClick={onCerrar}
            className="absolute -top-3 -right-3 grid h-11 w-11 place-items-center rounded-full bg-white text-tinta shadow-lg"
            aria-label="Cerrar foto"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
              <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </button>
        </figure>
      )}
    </dialog>
  )
}

function FotoObra({ f, abrir }) {
  return (
    <>
      <button
        type="button"
        onClick={() => abrir(f)}
        className="group mt-6 hidden items-end gap-4 text-left sm:flex"
        aria-label={`Ver en grande: ${f.alt}`}
      >
        <span className="relative block h-52 w-40 overflow-hidden rounded-[18px] ring-1 ring-white/20">
          <img
            src={foto(f.nombre, 640)}
            srcSet={srcset(f.nombre)}
            sizes="160px"
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute right-2 bottom-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-tinta">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
              <path d="M9 2h5v5M14 2 8.5 7.5M7 14H2V9M2 14l5.5-5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </span>
        </span>
        <span className="max-w-[13rem] pb-1 text-sm text-lacado/75">Obra real de Isaac. Tócala para verla en grande.</span>
      </button>
      <button
        type="button"
        onClick={() => abrir(f)}
        className="mt-4 inline-flex items-center gap-2 min-h-11 rounded-full bg-white/12 px-5 text-sm font-medium text-lacado backdrop-blur-md sm:hidden"
      >
        Ver una obra real
      </button>
    </>
  )
}

/* ---------- botones ---------- */
function Botones() {
  return (
    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
      <a
        href="#presupuesto"
        className="sombra-mar inline-flex h-12 items-center justify-center gap-2 rounded-full bg-mar px-6 font-semibold text-white transition-colors hover:bg-mar-oscuro"
      >
        <WhatsApp /> Pedir presupuesto en 1 minuto
      </a>
      <a
        href={negocio.telefonoHref}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 font-semibold text-tinta transition-colors hover:bg-espuma"
      >
        <Telefono /> Llamar al {negocio.telefono}
      </a>
    </div>
  )
}

function Cabeza({ i, titulo }) {
  return (
    <>
      <p className="font-display flex gap-3 text-[15px] font-medium text-mar-claro">
        <span className="tabular-nums text-mar-claro/80">
          {i}/{N - 1}
        </span>
        {capitulos[i].nombre}
      </p>
      <h2 className="font-display mt-3 text-[2rem] leading-[1.02] font-semibold tracking-[-0.04em] text-lacado sm:text-5xl">
        {titulo}
      </h2>
    </>
  )
}
const Texto = ({ children, className = '' }) => (
  <p className={`mt-5 max-w-md text-[17px] leading-relaxed text-lacado/85 ${className}`}>{children}</p>
)

function contenido(i, abrir) {
  switch (i) {
    case 0:
      return (
        <>
          <a
            href={negocio.maps}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-[15px] text-lacado/85 hover:text-lacado"
          >
            <span className="flex text-mar-claro">
              {[0, 1, 2, 3, 4].map((k) => (
                <Estrella key={k} />
              ))}
            </span>
            <span>
              <strong className="font-semibold text-lacado">{negocio.nota}</strong> en Google, {negocio.resenas} reseñas
            </span>
          </a>
          <h1 className="font-display mt-5 text-[2.35rem] leading-[0.98] font-semibold tracking-[-0.045em] text-lacado sm:text-6xl lg:text-[4.6rem]">
            Ventanas y terrazas de aluminio, <span className="text-mar-claro">a medida en Cubelles.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-lacado/85">
            Isaac viene a tu casa, toma medidas, te enseña opciones y lo instala. Aluminio y PVC a medida, desde nuestro
            local en {negocio.calle.replace(', local', '')}.
          </p>
          <Botones />
          <a
            href="#trabajos"
            className="mt-5 inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-lacado underline decoration-white/40 underline-offset-4 hover:decoration-white"
          >
            Ir directo a los trabajos <Flecha className="-rotate-90" />
          </a>
        </>
      )
    case 1:
      return (
        <>
          <Cabeza i={1} titulo="En invierno no entra el frío. En casa no se oye la calle." />
          <Texto>
            Una ventana que cierra bien se nota en la factura de la calefacción y en lo que duermes. Isaac te recomienda
            el perfil y el cristal según la orientación y el ruido de tu calle.
          </Texto>
          <FotoObra f={{ nombre: 'corredera-antracita-luz', alt: 'Corredera antracita instalada por Isaac, con el sol entrando' }} abrir={abrir} />
        </>
      )
    case 2:
      return (
        <>
          <Cabeza i={2} titulo="Todas las persianas, con un botón." />
          <Texto>
            Se acabó tirar de la cinta. Motorizamos persianas nuevas y también las que ya tienes, con pulsador en la pared.
            Es de lo que más nos piden.
          </Texto>
          <button
            type="button"
            onClick={probarMotor}
            className="mt-6 inline-flex h-12 items-center gap-3 rounded-full bg-white/12 pr-5 pl-2 font-medium text-lacado backdrop-blur-md transition-colors hover:bg-white/20"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-tinta" aria-hidden>
              <svg viewBox="0 0 16 16" className="h-4 w-4">
                <path d="M5 6.5 8 3.5l3 3M5 9.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.7" />
              </svg>
            </span>
            Pulsa y mira cómo baja
          </button>
          <FotoObra f={{ nombre: 'persiana-motorizada', alt: 'Persiana motorizada instalada por Isaac, con su pulsador' }} abrir={abrir} />
        </>
      )
    case 3:
      return (
        <>
          <Cabeza i={3} titulo="Tu terraza, también en invierno." />
          <Texto>
            Un toldo para la sombra, una pérgola de lamas que se orientan o una cortina de cristal para cerrarla sin
            quitarte la vista. Lo medimos, lo fabricamos y lo montamos.
          </Texto>
          <FotoObra f={{ nombre: 'cortina-cristal-terraza-mar', alt: 'Terraza cerrada con cortina de cristal y vistas al mar' }} abrir={abrir} />
        </>
      )
    default:
      return (
        <>
          <Cabeza i={4} titulo="¿Qué necesitas en tu casa?" />
          <Texto>
            Dinos qué quieres cambiar y te llega todo a WhatsApp. Sin compromiso, y si hace falta Isaac va a medir.
          </Texto>
          <Botones />
        </>
      )
  }
}

function Panel({ i, activo, abrir }) {
  return (
    <div
      aria-hidden={!activo}
      inert={!activo ? true : undefined}
      className={`absolute inset-x-0 bottom-0 px-5 pb-8 transition-[opacity,translate] ease-out sm:px-8 lg:top-0 lg:right-auto lg:bottom-0 lg:flex lg:w-[46%] lg:max-w-[640px] lg:items-center lg:pb-0 lg:pl-10 xl:pl-16 ${
        activo ? 'translate-y-0 opacity-100 delay-200 duration-500' : 'pointer-events-none translate-y-3 opacity-0 duration-150'
      }`}
    >
      <div className="w-full">{contenido(i, abrir)}</div>
    </div>
  )
}

function Indice({ activo, irA }) {
  return (
    <nav aria-label="Capítulos del recorrido" className="absolute top-1/2 right-4 hidden -translate-y-1/2 rounded-[20px] bg-tinta/55 px-4 py-3 backdrop-blur-md lg:block xl:right-8">
      <ol className="flex flex-col gap-1">
        {capitulos.map((c, i) => (
          <li key={c.id}>
            <button
              onClick={() => irA(i)}
              aria-current={activo === i ? 'step' : undefined}
              className={`group flex w-full items-center justify-end gap-3 py-1.5 text-right text-[13px] transition-colors ${
                activo === i ? 'text-lacado' : 'text-lacado/75 hover:text-lacado'
              }`}
            >
              {c.nombre}
              <span className={`block h-px transition-all duration-300 ${activo === i ? 'w-8 bg-mar-claro' : 'w-4 bg-current'}`} />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Etiquetas que la escena coloca sobre sus puntos 3D. */
function Etiquetas() {
  const lista = [
    ['calor', 'El frío y el ruido se quedan fuera', 'calor'],
    ['toldo', 'Toldo'],
    ['pergola', 'Pérgola de lamas'],
    ['cortina', 'Cortina de cristal'],
  ]
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {lista.map(([id, txt, tipo]) => (
        <div
          key={id}
          ref={(el) => registrarAncla(id, el)}
          className={`absolute top-0 left-0 whitespace-nowrap opacity-0 will-change-transform ${
            tipo === 'calor'
              ? 'rounded-full bg-[#ff7a3d] px-3 py-1.5 text-[13px] font-semibold text-tinta shadow-lg'
              : 'rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-semibold text-tinta shadow-lg backdrop-blur-sm'
          }`}
        >
          {txt}
        </div>
      ))}
    </div>
  )
}

export default function Recorrido() {
  const pista = useRef(null)
  const trigger = useRef(null)
  const activo = useCapitulo()
  const reducida = useReducida()
  const [lista, setLista] = useState(false)
  const [ampliada, setAmpliada] = useState(null)
  // el 3D se descarga cuando el navegador queda libre: primero se pinta el póster y el texto
  const [cargar, setCargar] = useState(false)
  useEffect(() => {
    if (!webgl) return
    const ric = window.requestIdleCallback ?? ((f) => setTimeout(f, 300))
    const cic = window.cancelIdleCallback ?? clearTimeout
    const id = ric(() => setCargar(true), { timeout: 2000 })
    return () => cic(id)
  }, [])

  // al llegar a «Persianas» el motor baja la persiana una vez solo, para que se vea sin buscar el botón
  const motorVisto = useRef(false)
  useEffect(() => {
    if (activo === 2 && !motorVisto.current && !reducida) {
      motorVisto.current = true
      const t = setTimeout(probarMotor, 700)
      return () => clearTimeout(t)
    }
  }, [activo, reducida])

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
        {/* póster: se ve al instante y la escena 3D aparece encima cuando está lista */}
        <picture>
          <source media="(max-width: 767px)" srcSet="/poster-recorrido-movil.webp" />
          <img
            src="/poster-recorrido.webp"
            alt=""
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        {cargar && (
          <div className={`absolute inset-0 transition-opacity duration-700 ${lista ? 'opacity-100' : 'opacity-0'}`} aria-hidden>
            <Suspense fallback={null}>
              <Escena reducida={reducida} onListo={() => setLista(true)} />
            </Suspense>
          </div>
        )}
        {/* velo para que el texto se lea siempre */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-tinta via-tinta/55 to-transparent lg:bg-gradient-to-r lg:from-tinta/90 lg:via-tinta/35 lg:to-transparent" />

        {webgl && <Etiquetas />}

        {capitulos.map((c, i) => (
          <Panel key={c.id} i={i} activo={activo === i} abrir={setAmpliada} />
        ))}

        <Indice activo={activo} irA={irA} />

        <div
          className={`pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-sm text-lacado/75 transition-opacity lg:flex ${
            activo === 0 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <Flecha className="motion-safe:animate-bounce" /> Baja para subir la persiana
        </div>
      </div>
      <Ampliada foto={ampliada} onCerrar={() => setAmpliada(null)} />
    </section>
  )
}
