import { useId, useMemo, useState } from 'react'
import { negocio, servicios } from '../data'
import { Telefono, WhatsApp } from './Iconos'

const CUANDO = ['Lo antes posible', 'En los próximos meses', 'Solo quiero saber el precio']
const MATERIAL = ['Aluminio', 'PVC', 'Me da igual']
const COLOR = ['Blanco', 'Antracita', 'Imitación madera', 'Sin decidir']

/** El mensaje que le llega a Isaac por WhatsApp, con todo lo que necesita para dar precio. */
export function mensajePresupuesto(f) {
  const l = ['Hola Isaac, quería pedir presupuesto.']
  if (f.que.length) l.push(`• Qué: ${f.que.join(', ').toLowerCase()}`)
  l.push(`• Cuántas: ${f.unidades}`)
  l.push(
    f.sabeMedidas && f.ancho && f.alto
      ? `• Medidas: unos ${f.ancho} × ${f.alto} cm`
      : '• Medidas: no las sé, que vengáis a medir',
  )
  if (f.material !== 'Me da igual') l.push(`• Material: ${f.material.toLowerCase()}`)
  if (f.color !== 'Sin decidir') l.push(`• Color: ${f.color.toLowerCase()}`)
  if (f.donde.trim()) l.push(`• Dónde: ${f.donde.trim()}`)
  l.push(`• Para cuándo: ${f.cuando.toLowerCase()}`)
  if (f.nombre.trim()) l.push(`Soy ${f.nombre.trim()}.`)
  return l.join('\n')
}

function Chips({ etiqueta, opciones, activo, onToggle, multiple = false }) {
  return (
    <fieldset>
      <legend className="text-[15px] font-semibold text-tinta">{etiqueta}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {opciones.map((o) => {
          const on = multiple ? activo.includes(o) : activo === o
          return (
            <button
              key={o}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(o)}
              className={`min-h-11 rounded-full px-4 text-[15px] font-medium transition-colors ${
                on ? 'bg-tinta text-white' : 'bg-white text-tinta ring-1 ring-tinta/12 hover:ring-tinta/30'
              }`}
            >
              {o}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

const campo =
  'mt-2 h-12 w-full rounded-2xl border-0 bg-white px-4 text-[16px] text-tinta ring-1 ring-tinta/12 placeholder:text-tinta/40 focus:ring-2 focus:ring-mar focus:outline-none'

/** Vista previa del chat: es lo que verá Isaac en su móvil. */
function Chat({ texto }) {
  return (
    <div className="sombra overflow-hidden rounded-[28px] bg-[#efeae2]">
      <div className="flex items-center gap-3 bg-tinta px-5 py-4 text-white">
        <img src="/favicon-192.png" alt="" width="40" height="40" className="h-10 w-10 rounded-full bg-white" />
        <div>
          <p className="font-semibold">Isaac Innovaluminis</p>
          <p className="text-[13px] text-white/70">WhatsApp · {negocio.telefono}</p>
        </div>
      </div>
      <div className="min-h-[300px] p-5">
        <div className="ml-auto max-w-[92%] rounded-[18px] rounded-tr-md bg-[#d9fdd3] px-4 py-3 text-[15px] leading-relaxed whitespace-pre-line text-[#111b21] shadow-sm">
          {texto}
        </div>
        <p className="mt-4 text-center text-[13px] text-[#54656f]">Si tienes fotos del hueco, mándalas en el mismo chat.</p>
      </div>
    </div>
  )
}

export default function Presupuesto() {
  const id = useId()
  const [f, setF] = useState({
    que: [],
    unidades: 1,
    sabeMedidas: false,
    ancho: '',
    alto: '',
    material: 'Me da igual',
    color: 'Sin decidir',
    donde: '',
    cuando: CUANDO[0],
    nombre: '',
  })
  const pon = (parcial) => setF((x) => ({ ...x, ...parcial }))
  const texto = useMemo(() => mensajePresupuesto(f), [f])
  const enlace = `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(texto)}`

  return (
    <section id="presupuesto" aria-labelledby={`${id}-t`} className="bg-espuma py-[clamp(5rem,10vw,8rem)]">
      <div className="mx-auto max-w-[1300px] px-5 sm:px-8 lg:px-12">
        <p className="font-display text-[15px] font-medium text-mar">Te lleva un minuto</p>
        <h2 id={`${id}-t`} className="font-display mt-3 max-w-[18ch] text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.98] font-semibold tracking-[-0.045em]">
          Pide tu presupuesto sin llamar.
        </h2>
        <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-tinta/75">
          Marca lo que necesitas y se abre WhatsApp con el mensaje ya escrito. Isaac te contesta con lo que hace falta para
          darte precio o queda contigo para ir a medir.
        </p>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <form className="grid gap-9" onSubmit={(e) => e.preventDefault()}>
            <Chips
              etiqueta="¿Qué necesitas?"
              opciones={servicios.map((s) => s.nombre)}
              activo={f.que}
              multiple
              onToggle={(o) => pon({ que: f.que.includes(o) ? f.que.filter((x) => x !== o) : [...f.que, o] })}
            />

            <div>
              <p className="text-[15px] font-semibold text-tinta" id={`${id}-u`}>
                ¿Cuántas ventanas, puertas o piezas?
              </p>
              <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-tinta/12" role="group" aria-labelledby={`${id}-u`}>
                <button type="button" aria-label="Una menos" onClick={() => pon({ unidades: Math.max(1, f.unidades - 1) })} className="grid h-11 w-11 place-items-center rounded-full text-xl hover:bg-espuma">
                  −
                </button>
                <output aria-live="polite" className="font-display w-12 text-center text-xl font-semibold tabular-nums">
                  {f.unidades}
                </output>
                <button type="button" aria-label="Una más" onClick={() => pon({ unidades: Math.min(30, f.unidades + 1) })} className="grid h-11 w-11 place-items-center rounded-full text-xl hover:bg-espuma">
                  +
                </button>
              </div>
            </div>

            <div>
              <Chips
                etiqueta="¿Sabes las medidas?"
                opciones={['No, que venga Isaac a medir', 'Sí, más o menos']}
                activo={f.sabeMedidas ? 'Sí, más o menos' : 'No, que venga Isaac a medir'}
                onToggle={(o) => pon({ sabeMedidas: o === 'Sí, más o menos' })}
              />
              {f.sabeMedidas && (
                <div className="mt-4 grid max-w-sm grid-cols-2 gap-3">
                  <label className="text-[14px] text-tinta/75">
                    Ancho (cm)
                    <input inputMode="numeric" value={f.ancho} onChange={(e) => pon({ ancho: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="120" className={campo} />
                  </label>
                  <label className="text-[14px] text-tinta/75">
                    Alto (cm)
                    <input inputMode="numeric" value={f.alto} onChange={(e) => pon({ alto: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="140" className={campo} />
                  </label>
                </div>
              )}
            </div>

            <div className="grid gap-9 sm:grid-cols-2">
              <Chips etiqueta="Material" opciones={MATERIAL} activo={f.material} onToggle={(o) => pon({ material: o })} />
              <Chips etiqueta="Color" opciones={COLOR} activo={f.color} onToggle={(o) => pon({ color: o })} />
            </div>

            <Chips etiqueta="¿Para cuándo?" opciones={CUANDO} activo={f.cuando} onToggle={(o) => pon({ cuando: o })} />

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-[15px] font-semibold text-tinta">
                ¿En qué pueblo es la obra?
                <input value={f.donde} onChange={(e) => pon({ donde: e.target.value.slice(0, 60) })} placeholder="Cubelles" autoComplete="address-level2" className={`${campo} font-normal`} />
              </label>
              <label className="text-[15px] font-semibold text-tinta">
                Tu nombre <span className="font-normal text-tinta/70">(opcional)</span>
                <input value={f.nombre} onChange={(e) => pon({ nombre: e.target.value.slice(0, 40) })} placeholder="Laura" autoComplete="given-name" className={`${campo} font-normal`} />
              </label>
            </div>
          </form>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <Chat texto={texto} />
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a
                href={enlace}
                target="_blank"
                rel="noreferrer"
                className="sombra-mar inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-mar px-6 text-[17px] font-semibold text-white transition-colors hover:bg-mar-oscuro"
              >
                <WhatsApp /> Enviar por WhatsApp
              </a>
              <a
                href={negocio.telefonoHref}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-white px-6 font-semibold text-tinta ring-1 ring-tinta/12"
              >
                <Telefono /> Mejor llamo
              </a>
            </div>
            <p className="mt-4 text-[13px] leading-relaxed text-tinta/65">
              Esta web no guarda nada: solo prepara el mensaje y eres tú quien lo envía desde tu WhatsApp. Es una consulta,
              no un compromiso; el precio cerrado te lo da Isaac.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
