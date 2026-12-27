import { useEffect, useRef, useState } from 'react'
import { abrirAjustes } from '../consentimiento'
import { negocio } from '../data'

/** Dato que todavía no tenemos: se ve marcado para no publicarlo sin rellenar. */
const Falta = ({ children }) => (
  <mark className="rounded bg-amber-200 px-1 text-tinta">[{children}: pendiente]</mark>
)
const dato = (v, nombre) => v ?? <Falta>{nombre}</Falta>

const H = ({ children }) => <h3 className="font-display mt-8 text-xl font-semibold tracking-[-0.02em]">{children}</h3>
const P = ({ children }) => <p className="mt-3 leading-relaxed text-tinta/80">{children}</p>

const Titular = () => (
  <ul className="mt-3 space-y-1 text-tinta/80">
    <li>Titular: {negocio.razonSocial}</li>
    <li>NIF: {dato(negocio.nif, 'NIF')}</li>
    <li>
      Domicilio: {negocio.calle}, {negocio.ciudad}
    </li>
    <li>Teléfono: {negocio.telefono}</li>
    <li>Correo electrónico: {dato(negocio.email, 'correo')}</li>
    <li>Datos registrales: {dato(negocio.registro, 'Registro Mercantil de Barcelona, tomo, folio, hoja')}</li>
  </ul>
)

const textos = {
  'aviso-legal': {
    titulo: 'Aviso legal',
    cuerpo: (
      <>
        <P>
          En cumplimiento de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico
          (LSSI-CE), estos son los datos del titular de esta web:
        </P>
        <Titular />
        <H>Objeto</H>
        <P>
          Esta web presenta los servicios de carpintería de aluminio y PVC de {negocio.razonSocial} y facilita el contacto
          por teléfono y WhatsApp. El formulario de presupuesto solo prepara una consulta: no es una oferta ni un precio cerrado. El precio
          se da después de medir el hueco.
        </P>
        <H>Propiedad intelectual</H>
        <P>
          Los textos, el logotipo y las fotografías de obras pertenecen a {negocio.razonSocial} o se usan con su permiso.
          No se pueden reproducir sin autorización.
        </P>
        <H>Responsabilidad</H>
        <P>
          Ponemos cuidado en que la información sea correcta, pero puede haber errores o cambios. Los enlaces a otras webs
          (Google Maps, WhatsApp) llevan a servicios de terceros de los que no somos responsables.
        </P>
        <H>Legislación aplicable</H>
        <P>Esta web se rige por la ley española.</P>
      </>
    ),
  },
  privacidad: {
    titulo: 'Política de privacidad',
    cuerpo: (
      <>
        <H>Quién trata tus datos</H>
        <Titular />
        <H>Qué datos y para qué</H>
        <P>
          Esta web no guarda ni envía datos por sí misma. El formulario de presupuesto solo prepara un mensaje que tú
          decides enviar desde tu WhatsApp. Si nos llamas o nos escribes por WhatsApp, usamos tu
          nombre, tu teléfono y lo que nos cuentes (fotos del hueco, medidas, dirección para ir a medir) solo para
          atender tu consulta, darte presupuesto y, si lo aceptas, hacer el trabajo.
        </P>
        <H>Base legal</H>
        <P>
          Tu consentimiento al contactarnos y, si nos encargas el trabajo, la ejecución del contrato y las obligaciones
          fiscales y contables que lo acompañan.
        </P>
        <H>Cuánto tiempo</H>
        <P>
          Lo necesario para responderte. Si hay encargo, durante los plazos que marca la ley para facturas y garantías.
        </P>
        <H>Con quién se comparten</H>
        <P>
          No cedemos tus datos a nadie salvo obligación legal. Si usas WhatsApp, ese servicio lo presta WhatsApp Ireland
          Limited con sus propias condiciones.
        </P>
        <H>Tus derechos</H>
        <P>
          Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a{' '}
          {dato(negocio.email, 'correo')} o en el local. Si crees que no se han respetado, puedes reclamar ante la
          Agencia Española de Protección de Datos (aepd.es).
        </P>
      </>
    ),
  },
  cookies: {
    titulo: 'Política de cookies',
    cuerpo: (
      <>
        <P>
          Esta web no instala cookies propias ni herramientas de analítica o publicidad. Solo guarda en tu navegador tu
          decisión sobre las cookies, para no volver a preguntarte.
        </P>
        <H>Cookies de terceros</H>
        <P>
          El mapa del local está alojado en Google Maps. Solo se carga si lo aceptas y, entonces, Google puede instalar sus
          cookies para que el mapa funcione y para sus propios fines. Puedes consultarlo en policies.google.com.
        </P>
        <H>Cómo cambiar tu decisión</H>
        <P>Puedes aceptar o rechazar en cualquier momento, y también borrar las cookies desde tu navegador.</P>
        <button
          type="button"
          onClick={abrirAjustes}
          className="mt-4 h-11 rounded-full bg-tinta px-5 text-[15px] font-semibold text-white"
        >
          Cambiar mi decisión
        </button>
      </>
    ),
  },
}

/** Los textos legales se abren en una ventana sobre la página con #aviso-legal, #privacidad o #cookies. */
export default function Legal() {
  const [id, setId] = useState(null)
  const ref = useRef(null)

  useEffect(() => {
    const leer = () => {
      const h = location.hash.slice(1)
      setId(textos[h] ? h : null)
    }
    leer()
    addEventListener('hashchange', leer)
    return () => removeEventListener('hashchange', leer)
  }, [])

  useEffect(() => {
    const d = ref.current
    if (id && !d.open) d.showModal()
    if (!id && d.open) d.close()
  }, [id])

  const cerrar = () => {
    history.replaceState(null, '', location.pathname + location.search)
    setId(null)
  }
  const t = id && textos[id]

  return (
    <dialog
      ref={ref}
      onClose={cerrar}
      onClick={(e) => e.target === ref.current && cerrar()}
      aria-labelledby="legal-titulo"
      className="m-auto max-h-[88svh] w-[min(92vw,760px)] rounded-[28px] bg-arena p-0 text-tinta backdrop:bg-tinta/70 backdrop:backdrop-blur-sm"
    >
      {t && (
        <div className="relative px-6 py-8 sm:px-10 sm:py-10">
          <button
            onClick={cerrar}
            aria-label="Cerrar"
            className="sticky top-0 float-right grid h-11 w-11 place-items-center rounded-full bg-white shadow"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
              <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </button>
          <h2 id="legal-titulo" className="font-display text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
            {t.titulo}
          </h2>
          <div className="text-[16px]">{t.cuerpo}</div>
          <p className="mt-8 text-sm text-tinta/60">Última actualización: diciembre de 2026.</p>
        </div>
      )}
    </dialog>
  )
}
