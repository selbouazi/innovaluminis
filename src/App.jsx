import AvisoCookies from './components/AvisoCookies'
import Cabecera from './components/Cabecera'
import Legal from './components/Legal'
import Pie from './components/Pie'
import Presupuesto from './components/Presupuesto'
import Contacto from './components/Contacto'
import Como from './components/Como'
import Opiniones from './components/Opiniones'
import Recorrido from './components/Recorrido'
import Trabajos from './components/Trabajos'

export default function App() {
  return (
    <>
      <a
        href="#trabajos"
        className="fixed top-3 left-3 z-50 -translate-y-24 rounded-sm bg-mar px-3 py-2 text-sm font-semibold text-white focus:translate-y-0"
      >
        Saltar el recorrido
      </a>
      <Cabecera />
      <main>
        <Recorrido />
        <Presupuesto />
        <Trabajos />
        <Como />
        <Opiniones />
        <Contacto />
      </main>
      <Pie />
      <Legal />
      <AvisoCookies />
    </>
  )
}
