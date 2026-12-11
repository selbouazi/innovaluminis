import { lazy, Suspense, useEffect, useRef, useState } from 'react'

import { ScrollTrigger } from '../movimiento'
import {
  ACABADOS, APERTURAS, capitulos, HOLD, LIMITES, MATERIALES, mensajeConfig, N, probarMotor, registrarAncla, setConfig,
  setProgress, useCapitulo, useConfig,
} from '../recorrido'
import { foto, negocio, srcset, whatsapp } from '../data'
import { estadoAhora } from './Contacto'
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
function Botones({ principal = 'llamar' }) {
  const llamar = (
    <a
      key="llamar"
      href={negocio.telefonoHref}
      className="sombra-mar inline-flex h-12 items-center justify-center gap-2 rounded-full bg-mar px-6 font-semibold text-white transition-colors hover:bg-mar-oscuro"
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
      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 font-semibold text-tinta transition-colors hover:bg-espuma"
    >
      <WhatsApp /> {principal === 'visita' ? 'Pedir visita por WhatsApp' : 'Escribir por WhatsApp'}
    </a>
  )
  return <div className="mt-7 flex flex-col gap-3 sm:flex-row">{principal === 'visita' ? [wa, llamar] : [llamar, wa]}</div>
}

function Segmentos({ etiqueta, opciones, valor, onCambio }) {
  return (
    <fieldset className="mt-5">
      <legend className="mb-2 text-[13px] text-lacado/75">{etiqueta}</legend>
      <div className="inline-flex flex-wrap gap-1 rounded-full bg-white/10 p-1 backdrop-blur-md">
        {opciones.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={valor === o.id}
            onClick={() => onCambio(o.id)}
            className={`min-h-11 rounded-full px-4 text-[14px] font-medium transition-colors ${
              valor === o.id ? 'bg-white text-tinta' : 'text-lacado hover:bg-white/10'
            }`}
          >
            {o.nombre}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function Medida({ id, etiqueta, valor, min, max, onCambio }) {
  return (
    <label htmlFor={id} className="block">
      <span className="flex items-baseline justify-between text-[13px] text-lacado/75">
        {etiqueta}
        <span className="font-display text-lg font-semibold text-lacado tabular-nums">{valor} mm</span>
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={10}
        value={valor}
        onChange={(e) => onCambio(Number(e.target.value))}
        className="mt-1 w-full accent-[#7cc4f2]"
      />
    </label>
  )
}

/* ---------- capítulos ---------- */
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

function contenido(i, cfg, abrir) {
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
          <Cabeza i={1} titulo="Sube la persiana. Entra la luz." />
          <Texto>
            Persianas de aluminio enrollables, manuales o motorizadas con pulsador. Es lo que más nos piden y lo que más se
            nombra en nuestras reseñas.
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
            Probar el motor
          </button>
          <FotoObra f={{ nombre: 'persiana-motorizada', alt: 'Persiana motorizada instalada por Isaac, con su pulsador' }} abrir={abrir} />
        </>
      )
    case 2:
      return (
        <>
          <Cabeza i={2} titulo="Lo que no se ve es lo que aísla." />
          <Texto>
            El calor y el ruido de fuera chocan con la ventana. En el marco se paran en la rotura de puente térmico, una
            pieza de poliamida que corta el paso entre el aluminio de fuera y el de dentro. En el cristal, la cámara de
            aire del doble vidrio hace lo mismo.
          </Texto>
        </>
      )
    case 3:
      return (
        <>
          <Cabeza i={3} titulo="Elige cómo se abre." />
          <Texto className="hidden sm:block">
            Oscilobatiente para ventilar sin abrir del todo, batiente de toda la vida o corredera para no ocupar espacio.
          </Texto>
          <Segmentos etiqueta="Tipo de apertura" opciones={APERTURAS} valor={cfg.apertura} onCambio={(v) => setConfig({ apertura: v })} />
          <FotoObra f={{ nombre: 'corredera-antracita-luz', alt: 'Corredera antracita instalada por Isaac, con el sol entrando' }} abrir={abrir} />
        </>
      )
    case 4:
      return (
        <>
          <Cabeza i={4} titulo="Mosquiteras que no estorban." />
          <Texto>
            Enrollables, correderas o plisadas. Bajan cuando las necesitas y se recogen en su guía el resto del año.
          </Texto>
        </>
      )
    case 5:
      return (
        <>
          <Cabeza i={5} titulo="Ahora, la tuya." />
          <Texto className="hidden sm:block">Cambia las medidas y el acabado. La ventana de la escena cambia contigo.</Texto>
          <div className="mt-5 grid max-w-md gap-4 rounded-[24px] bg-tinta/55 p-5 backdrop-blur-md">
            <Medida id="cfg-ancho" etiqueta="Ancho del hueco" valor={cfg.ancho} min={LIMITES.ancho[0]} max={LIMITES.ancho[1]} onCambio={(v) => setConfig({ ancho: v })} />
            <Medida id="cfg-alto" etiqueta="Alto del hueco" valor={cfg.alto} min={LIMITES.alto[0]} max={LIMITES.alto[1]} onCambio={(v) => setConfig({ alto: v })} />
            <fieldset>
              <legend className="mb-2 text-[13px] text-lacado/75">
                Acabado: <span className="text-lacado">{ACABADOS.find((a) => a.id === cfg.acabado).nombre}</span>
              </legend>
              <div className="flex gap-2">
                {ACABADOS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    aria-pressed={cfg.acabado === a.id}
                    aria-label={a.nombre}
                    onClick={() => setConfig({ acabado: a.id })}
                    className={`h-9 w-9 rounded-full ring-offset-2 ring-offset-tinta transition-shadow ${
                      cfg.acabado === a.id ? 'ring-2 ring-mar-claro' : 'ring-1 ring-white/30'
                    }`}
                    style={{ background: a.color }}
                  />
                ))}
              </div>
            </fieldset>
            <div className="-mt-5">
              <Segmentos etiqueta="Material" opciones={MATERIALES} valor={cfg.material} onCambio={(v) => setConfig({ material: v })} />
            </div>
          </div>
        </>
      )
    case 6:
      return (
        <>
          <Cabeza i={6} titulo="Y fuera, la terraza." />
          <Texto>
            Toldos para la sombra, pérgolas de lamas que se orientan y cortinas de cristal que cierran la terraza sin
            quitarte el mar.
          </Texto>
          <FotoObra f={{ nombre: 'pergola-bioclimatica', alt: 'Pérgola de lamas blancas con luz LED sobre una terraza' }} abrir={abrir} />
        </>
      )
    default:
      return <Cierre cfg={cfg} />
  }
}

function Cierre({ cfg }) {
  const [estado, setEstado] = useState(null)
  useEffect(() => setEstado(estadoAhora()), [])
  const filas = [
    ['Apertura', APERTURAS.find((a) => a.id === cfg.apertura).nombre],
    ['Material', MATERIALES.find((a) => a.id === cfg.material).nombre],
    ['Acabado', ACABADOS.find((a) => a.id === cfg.acabado).nombre],
    ['Medidas', `${cfg.ancho} × ${cfg.alto} mm`],
  ]
  return (
    <>
      <Cabeza i={7} titulo="Tu ventana, lista para pedir." />
      <dl className="mt-5 grid max-w-md grid-cols-2 gap-x-6 gap-y-3 rounded-[24px] bg-tinta/55 p-5 backdrop-blur-md">
        {filas.map(([k, v]) => (
          <div key={k}>
            <dt className="text-[13px] text-lacado/75">{k}</dt>
            <dd className="font-display text-lg font-semibold text-lacado">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href={`https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(mensajeConfig(cfg))}`}
          target="_blank"
          rel="noreferrer"
          className="sombra-mar inline-flex h-12 items-center justify-center gap-2 rounded-full bg-mar px-6 font-semibold text-white transition-colors hover:bg-mar-oscuro"
        >
          <WhatsApp /> Pedir presupuesto con esta configuración
        </a>
        <a
          href={negocio.telefonoHref}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 font-medium text-lacado backdrop-blur-md transition-colors hover:bg-white/20"
        >
          <Telefono /> Llamar
        </a>
      </div>
      <p className="mt-4 max-w-md text-[13px] leading-relaxed text-lacado/75">
        Es una orientación para empezar a hablar, no un presupuesto: Isaac va a medir y te da el precio cerrado.
        {estado && ` ${estado.texto}`}
      </p>
    </>
  )
}

function Panel({ i, activo, cfg, abrir }) {
  return (
    <div
      aria-hidden={!activo}
      inert={!activo ? true : undefined}
      className={`absolute inset-x-0 bottom-0 px-5 pb-8 transition-[opacity,translate] ease-out sm:px-8 lg:top-0 lg:right-auto lg:bottom-0 lg:flex lg:w-[46%] lg:max-w-[640px] lg:items-center lg:pb-0 lg:pl-10 xl:pl-16 ${
        activo ? 'translate-y-0 opacity-100 delay-200 duration-500' : 'pointer-events-none translate-y-3 opacity-0 duration-150'
      }`}
    >
      <div className="w-full">{contenido(i, cfg, abrir)}</div>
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
function Etiquetas({ cfg }) {
  const hoja = APERTURAS.find((a) => a.id === cfg.apertura).nombre
  const lista = [
    ['marco-ext', 'Marco exterior'],
    ['rotura', 'Rotura de puente térmico'],
    ['marco-int', 'Marco interior'],
    ['vidrio', 'Doble vidrio con cámara'],
    ['hoja', `Hoja ${hoja.toLowerCase()}`],
    ['calor', 'Calor y ruido: se quedan fuera', 'calor'],
    ['cota-ancho', `${cfg.ancho} mm`, 'cota'],
    ['cota-alto', `${cfg.alto} mm`, 'cota'],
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
            tipo === 'cota'
              ? 'font-display text-xl font-semibold text-mar-claro tabular-nums [text-shadow:0_2px_12px_rgba(0,0,0,0.6)]'
              : tipo === 'calor'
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
  const cfg = useConfig()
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

        {webgl && <Etiquetas cfg={cfg} />}

        {capitulos.map((c, i) => (
          <Panel key={c.id} i={i} activo={activo === i} cfg={cfg} abrir={setAmpliada} />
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
