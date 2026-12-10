import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { fase, HOLD, recorrido } from '../recorrido'

/*
 * Unidades: 1 = 10 cm. La ventana es una balconera oscilobatiente de 1,0 × 1,35 m
 * vista desde dentro de una habitación; fuera, el mar del Garraf a media tarde.
 */
const HUECO = { w: 10, h: 13.5, y0: 1 } // hueco en el muro
const Y_C = HUECO.y0 + HUECO.h / 2
const PERFIL = 0.7 // ancho visto del marco
const HOJA = { w: HUECO.w - PERFIL * 2 + 0.2, h: HUECO.h - PERFIL * 2 + 0.2, t: 0.85 }
const LAMA = 0.45

const clamp01 = (t) => Math.min(Math.max(t, 0), 1)
const smooth = (t) => t * t * (3 - 2 * t)
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const lerp = (a, b, t) => a + (b - a) * t
const seg = (t, a, b) => clamp01((t - a) / (b - a))

/* Planos de cámara por capítulo: [posición, objetivo] */
const PLANOS = [
  [[0, 6.4, 31], [0, 7.2, 0]], // portada: dentro de casa, a contraluz
  [[-9, 5.2, 27], [1, 5.2, 4]], // persianas: la luz cae en el suelo
  [[25, 12, 24], [0, 6.8, 4.5]], // despiece en tres cuartos
  [[12, 7, 25], [0, 7.2, 1]], // apertura
  [[4, 8.5, 19], [0, 7.6, 0]], // mosquitera
  [[0, 8.6, 40], [0, 8, 0]], // medidas, plano general
]

/** Todo lo que la escena necesita saber para un punto del scroll. Hacia atrás deshace lo mismo. */
function estadoEn(progress) {
  const { index, local, transition: t } = fase(progress)
  const s = { persiana: 0, despiece: 0, oscila: 0, bate: 0, mosquitera: 0, cotas: 0, etiquetas: 0, luz: 1 }
  if (index === 0) {
    s.persiana = lerp(0.92, 0, ease(t))
    s.luz = lerp(0.22, 1, smooth(t))
  } else if (index === 1) {
    s.despiece = ease(t)
  } else if (index === 2) {
    s.despiece = 1 - ease(t)
    s.etiquetas = 1 - smooth(seg(t, 0, 0.35))
  } else if (index === 3) {
    // Durante la lectura la hoja oscila y luego bate; en la transición se cierra y baja la mosquitera.
    const h = clamp01(local / HOLD)
    const cierre = 1 - smooth(seg(t, 0, 0.45))
    s.oscila = smooth(seg(h, 0.05, 0.4)) * (1 - smooth(seg(h, 0.55, 0.72))) * cierre
    s.bate = smooth(seg(h, 0.62, 1)) * cierre
    s.mosquitera = ease(seg(t, 0.4, 1))
  } else if (index === 4) {
    s.mosquitera = 1 - ease(seg(t, 0, 0.6))
    s.cotas = smooth(seg(t, 0.5, 1))
  } else {
    s.cotas = 1
  }
  return s
}

function camaraEn(progress, out) {
  const { index, transition } = fase(progress)
  const a = PLANOS[index]
  const b = PLANOS[Math.min(index + 1, PLANOS.length - 1)]
  const t = ease(transition)
  for (let i = 0; i < 3; i++) {
    out.pos[i] = lerp(a[0][i], b[0][i], t)
    out.look[i] = lerp(a[1][i], b[1][i], t)
  }
  return out
}

/* ---------- materiales ---------- */
function useMateriales() {
  return useMemo(() => {
    const antracita = new THREE.MeshStandardMaterial({ color: '#383e42', metalness: 0.55, roughness: 0.42 })
    const antracitaInt = new THREE.MeshStandardMaterial({ color: '#41474b', metalness: 0.5, roughness: 0.5 })
    const poliamida = new THREE.MeshStandardMaterial({ color: '#c9772b', metalness: 0.0, roughness: 0.6, emissive: '#5a2a05', emissiveIntensity: 0 })
    const junta = new THREE.MeshStandardMaterial({ color: '#111315', roughness: 0.9 })
    const separador = new THREE.MeshStandardMaterial({ color: '#c4c8cc', metalness: 0.9, roughness: 0.3 })
    // Sin brillo especular: el vidrio solo tiñe un poco lo que hay detrás.
    const vidrio = new THREE.MeshBasicMaterial({ color: '#d7ecf2', transparent: true, opacity: 0.07, depthWrite: false })
    const lama = new THREE.MeshStandardMaterial({ color: '#4a5054', metalness: 0.45, roughness: 0.5 })
    const muro = new THREE.MeshStandardMaterial({ color: '#e9e5de', roughness: 0.95 })
    const cota = new THREE.MeshBasicMaterial({ color: '#f2b544', transparent: true, opacity: 0, toneMapped: false })
    return { antracita, antracitaInt, poliamida, junta, separador, vidrio, lama, muro, cota }
  }, [])
}

/** Un marco rectangular de cuatro perfiles. */
function Aro({ w, h, t, d, material, cast = true }) {
  return (
    <group>
      <mesh position={[0, h / 2 - t / 2, 0]} material={material} castShadow={cast} receiveShadow>
        <boxGeometry args={[w, t, d]} />
      </mesh>
      <mesh position={[0, -h / 2 + t / 2, 0]} material={material} castShadow={cast} receiveShadow>
        <boxGeometry args={[w, t, d]} />
      </mesh>
      <mesh position={[-w / 2 + t / 2, 0, 0]} material={material} castShadow={cast} receiveShadow>
        <boxGeometry args={[t, h - t * 2, d]} />
      </mesh>
      <mesh position={[w / 2 - t / 2, 0, 0]} material={material} castShadow={cast} receiveShadow>
        <boxGeometry args={[t, h - t * 2, d]} />
      </mesh>
    </group>
  )
}

/* ---------- texturas generadas ---------- */
function useCieloTextura() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 1024
    c.height = 512
    const g = c.getContext('2d')
    const horizonte = 300
    const cielo = g.createLinearGradient(0, 0, 0, horizonte)
    cielo.addColorStop(0, '#5f8fb3')
    cielo.addColorStop(0.55, '#9cc3d5')
    cielo.addColorStop(0.85, '#f3d29a')
    cielo.addColorStop(1, '#f6b867')
    g.fillStyle = cielo
    g.fillRect(0, 0, 1024, horizonte)
    // sol
    const sol = g.createRadialGradient(560, 262, 4, 560, 262, 200)
    sol.addColorStop(0, 'rgba(255,248,225,1)')
    sol.addColorStop(0.12, 'rgba(255,236,180,0.95)')
    sol.addColorStop(0.4, 'rgba(255,200,120,0.35)')
    sol.addColorStop(1, 'rgba(255,200,120,0)')
    g.fillStyle = sol
    g.fillRect(0, 0, 1024, horizonte)
    // mar
    const mar = g.createLinearGradient(0, horizonte, 0, 512)
    mar.addColorStop(0, '#3f6f8c')
    mar.addColorStop(1, '#1d3f57')
    g.fillStyle = mar
    g.fillRect(0, horizonte, 1024, 212)
    for (let i = 0; i < 70; i++) {
      const y = horizonte + 4 + Math.pow(Math.random(), 1.6) * 200
      const w = 20 + Math.random() * 120 * (1 - (y - horizonte) / 260)
      g.fillStyle = `rgba(255,214,150,${0.5 * (1 - (y - horizonte) / 220)})`
      g.fillRect(560 - w / 2 + (Math.random() - 0.5) * 120, y, w, 2)
    }
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])
}

function useMallaTextura() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')
    g.clearRect(0, 0, 64, 64)
    g.strokeStyle = 'rgba(30,33,36,0.9)'
    g.lineWidth = 2
    for (let i = 0; i <= 64; i += 8) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke()
      g.beginPath(); g.moveTo(0, i); g.lineTo(64, i); g.stroke()
    }
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(26, 34)
    tex.anisotropy = 8
    return tex
  }, [])
}

function useSueloTextura() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 512
    const g = c.getContext('2d')
    const tonos = ['#b48c62', '#a98159', '#bb946a', '#a47b54', '#b08861']
    for (let row = 0; row < 16; row++) {
      let x = -(row % 3) * 60
      while (x < 512) {
        const w = 140 + Math.random() * 120
        g.fillStyle = tonos[Math.floor(Math.random() * tonos.length)]
        g.fillRect(x, row * 32, w, 32)
        g.fillStyle = 'rgba(60,40,20,0.35)'
        g.fillRect(x, row * 32, 1.5, 32)
        x += w
      }
      g.fillStyle = 'rgba(60,40,20,0.4)'
      g.fillRect(0, row * 32, 512, 1.5)
    }
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(4, 4)
    tex.anisotropy = 8
    return tex
  }, [])
}

/* ---------- piezas ---------- */
function Muro({ m }) {
  const W = 80
  const H = 34
  const D = 1.4
  const izq = (W - HUECO.w) / 2
  return (
    <group>
      <mesh position={[-(HUECO.w / 2 + izq / 2), H / 2, 0]} material={m.muro} castShadow receiveShadow>
        <boxGeometry args={[izq, H, D]} />
      </mesh>
      <mesh position={[HUECO.w / 2 + izq / 2, H / 2, 0]} material={m.muro} castShadow receiveShadow>
        <boxGeometry args={[izq, H, D]} />
      </mesh>
      <mesh position={[0, HUECO.y0 / 2, 0]} material={m.muro} castShadow receiveShadow>
        <boxGeometry args={[HUECO.w, HUECO.y0, D]} />
      </mesh>
      <mesh position={[0, (HUECO.y0 + HUECO.h + H) / 2, 0]} material={m.muro} castShadow receiveShadow>
        <boxGeometry args={[HUECO.w, H - HUECO.y0 - HUECO.h, D]} />
      </mesh>
    </group>
  )
}

function Etiqueta({ position, children, refs, i }) {
  return (
    <Html position={position} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
      <div
        ref={(el) => (refs.current[i] = el)}
        className="whitespace-nowrap rounded-sm bg-antracita-900/85 px-2 py-1 text-[12px] font-medium text-lacado opacity-0 shadow-lg backdrop-blur-sm"
      >
        {children}
      </div>
    </Html>
  )
}

function Ventana({ m }) {
  const marcoExt = useRef()
  const rotura = useRef()
  const marcoInt = useRef()
  const bate = useRef()
  const oscila = useRef()
  const vidrioExt = useRef()
  const camara = useRef()
  const vidrioInt = useRef()
  const hojaAro = useRef()
  const lamas = useRef()
  const mosquitera = useRef()
  const cotas = useRef()
  const etiquetas = useRef([])
  const cotaRefs = useRef([])
  const malla = useMallaTextura()
  const nLamas = Math.ceil((HUECO.h + 0.6) / LAMA)

  const mallaMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: malla, transparent: true, opacity: 0.85, roughness: 1, side: THREE.DoubleSide, depthWrite: false }),
    [malla],
  )

  useFrame(() => {
    const s = estadoEn(recorrido.progress)
    const e = s.despiece
    // despiece hacia el interior de la habitación (+z)
    marcoExt.current.position.z = -0.22
    rotura.current.position.z = e * 1.6
    marcoInt.current.position.z = 0.22 + e * 3.2
    vidrioExt.current.position.z = -0.14 + e * 4.4
    camara.current.position.z = e * 5.6
    vidrioInt.current.position.z = 0.14 + e * 6.8
    hojaAro.current.position.z = e * 8.4
    m.poliamida.emissiveIntensity = e * 1.2
    etiquetas.current.forEach((el) => el && (el.style.opacity = String(s.etiquetas * e)))

    oscila.current.rotation.x = s.oscila * 0.2
    bate.current.rotation.y = -s.bate * 1.15

    // persiana: un paño de lamas que sube y se esconde en el cajón
    const top = HUECO.y0 + HUECO.h
    const bajada = s.persiana * (HUECO.h + 0.3)
    lamas.current.children.forEach((lama, i) => {
      const y = top - bajada + i * LAMA + LAMA / 2
      lama.position.y = y
      lama.visible = y < top
    })

    const mz = s.mosquitera * HUECO.h
    mosquitera.current.scale.y = Math.max(mz, 0.001) / HUECO.h
    mosquitera.current.position.y = top - mz / 2
    mosquitera.current.visible = mz > 0.01

    m.cota.opacity = s.cotas
    cotas.current.visible = s.cotas > 0.01
    cotaRefs.current.forEach((el) => el && (el.style.opacity = String(s.cotas)))
  })

  const hojaW = HOJA.w
  const hojaH = HOJA.h
  const vidW = hojaW - HOJA.t * 2 + 0.3
  const vidH = hojaH - HOJA.t * 2 + 0.3
  return (
    <group position={[0, Y_C, 0]}>
      {/* marco fijo, partido para ver la rotura de puente térmico */}
      <group ref={marcoExt}>
        <Aro w={HUECO.w} h={HUECO.h} t={PERFIL} d={0.36} material={m.antracita} />
      </group>
      <group ref={rotura}>
        <Aro w={HUECO.w - 0.1} h={HUECO.h - 0.1} t={PERFIL - 0.2} d={0.12} material={m.poliamida} />
      </group>
      <group ref={marcoInt}>
        <Aro w={HUECO.w} h={HUECO.h} t={PERFIL} d={0.36} material={m.antracitaInt} />
      </group>

      {/* hoja: bate sobre el lateral izquierdo, oscila sobre el travesaño inferior */}
      <group position={[-hojaW / 2, 0, 0.3]} ref={bate}>
        <group position={[hojaW / 2, -hojaH / 2, 0]}>
          <group ref={oscila}>
            <group position={[0, hojaH / 2, 0]}>
              <group ref={hojaAro}>
                <Aro w={hojaW} h={hojaH} t={HOJA.t} d={0.55} material={m.antracitaInt} />
                <mesh position={[hojaW / 2 - HOJA.t / 2, 0, 0.42]} material={m.antracita} castShadow>
                  <boxGeometry args={[0.18, 1.6, 0.25]} />
                </mesh>
              </group>
              <mesh ref={vidrioExt} material={m.vidrio} renderOrder={2}>
                <boxGeometry args={[vidW, vidH, 0.06]} />
              </mesh>
              <group ref={camara}>
                <Aro w={vidW - 0.1} h={vidH - 0.1} t={0.16} d={0.2} material={m.separador} cast={false} />
              </group>
              <mesh ref={vidrioInt} material={m.vidrio} renderOrder={2}>
                <boxGeometry args={[vidW, vidH, 0.06]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      {/* persiana por fuera */}
      <group position={[0, -Y_C, -1.05]} ref={lamas}>
        {Array.from({ length: nLamas }).map((_, i) => (
          <mesh key={i} material={m.lama} castShadow receiveShadow>
            <boxGeometry args={[HUECO.w + 0.4, LAMA - 0.05, 0.14]} />
          </mesh>
        ))}
      </group>
      {/* cajón exterior de la persiana */}
      <mesh position={[0, HUECO.h / 2 + 0.9, -1.1]} material={m.muro} castShadow>
        <boxGeometry args={[HUECO.w + 0.6, 1.8, 0.9]} />
      </mesh>

      {/* mosquitera enrollable en la guía, entre persiana y cristal */}
      <group position={[0, -Y_C, -0.72]}>
        <mesh ref={mosquitera} material={mallaMat}>
          <planeGeometry args={[HUECO.w - 0.3, HUECO.h]} />
        </mesh>
      </group>

      {/* etiquetas del despiece */}
      {[
        ['Marco exterior', [HUECO.w / 2 + 0.5, HUECO.h / 2 - 1, -0.2]],
        ['Rotura de puente térmico', [HUECO.w / 2 + 0.5, HUECO.h / 2 - 3, 1.6]],
        ['Marco interior', [HUECO.w / 2 + 0.5, HUECO.h / 2 - 5, 3.4]],
        ['Doble vidrio con cámara', [hojaW / 2, -1, 5.6]],
        ['Hoja oscilobatiente', [hojaW / 2, -4, 8.6]],
      ].map(([txt, pos], i) => (
        <Etiqueta key={txt} position={pos} refs={etiquetas} i={i}>
          {txt}
        </Etiqueta>
      ))}

      {/* cotas */}
      <group ref={cotas}>
        <mesh position={[0, HUECO.h / 2 + 2.6, 0.9]} material={m.cota}>
          <boxGeometry args={[HUECO.w, 0.06, 0.06]} />
        </mesh>
        <mesh position={[-HUECO.w / 2 - 1.4, 0, 0.9]} material={m.cota}>
          <boxGeometry args={[0.06, HUECO.h, 0.06]} />
        </mesh>
        {[
          ['1000 mm', [0, HUECO.h / 2 + 3.4, 0.9]],
          ['1350 mm', [-HUECO.w / 2 - 3.4, 0, 0.9]],
        ].map(([txt, pos], i) => (
          <group key={txt} position={pos}>
            <Html center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
              <div
                ref={(el) => (cotaRefs.current[i] = el)}
                className="font-display font-narrow whitespace-nowrap text-lg font-semibold tracking-tight text-luz opacity-0"
              >
                {txt}
              </div>
            </Html>
          </group>
        ))}
      </group>
    </group>
  )
}

function Habitacion({ m }) {
  const cielo = useCieloTextura()
  const suelo = useSueloTextura()
  return (
    <group>
      <Muro m={m} />
      {/* alféizar */}
      <mesh position={[0, HUECO.y0 - 0.1, 0.9]} castShadow receiveShadow>
        <boxGeometry args={[HUECO.w + 1.2, 0.2, 0.9]} />
        <meshStandardMaterial color="#d8d2c8" roughness={0.6} />
      </mesh>
      {/* suelo de parquet */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 22]} receiveShadow>
        <planeGeometry args={[80, 44]} />
        <meshStandardMaterial map={suelo} roughness={0.75} />
      </mesh>
      {/* fuera: el mar */}
      <mesh position={[0, 4, -45]}>
        <planeGeometry args={[180, 90]} />
        <meshBasicMaterial map={cielo} toneMapped={false} fog={false} />
      </mesh>
    </group>
  )
}

function Luces() {
  const sol = useRef()
  const amb = useRef()
  const rebote = useRef()
  const relleno = useRef()
  const { scene } = useThree()
  const fondo = useMemo(() => new THREE.Color(), [])
  const oscuro = useMemo(() => new THREE.Color('#1c1f22'), [])
  const claro = useMemo(() => new THREE.Color('#4a453d'), [])

  useEffect(() => {
    sol.current.target.position.set(0, 0, 14)
    sol.current.target.updateMatrixWorld()
  }, [])

  useFrame(() => {
    const { luz } = estadoEn(recorrido.progress)
    sol.current.intensity = 0.4 + 5.5 * luz
    amb.current.intensity = 0.35 + 0.55 * luz
    rebote.current.intensity = 0.35 + 0.9 * luz
    relleno.current.intensity = 40 + 160 * luz
    fondo.copy(oscuro).lerp(claro, luz)
    scene.background = fondo
    scene.fog.color.copy(fondo)
  })

  return (
    <>
      <fog attach="fog" args={['#14171a', 40, 95]} />
      <directionalLight
        ref={sol}
        position={[-9, 26, -30]}
        color="#ffd9a0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={30}
        shadow-camera-bottom={-12}
        shadow-camera-near={10}
        shadow-camera-far={90}
      />
      <ambientLight ref={amb} color="#c9d4dc" />
      {/* luz rebotada de la propia habitación, desde detrás de la cámara */}
      <pointLight ref={relleno} position={[4, 12, 26]} color="#ffe2b8" distance={60} decay={1.6} />
      <hemisphereLight ref={rebote} args={['#f6d9a8', '#6b4f36', 0.4]} />
    </>
  )
}

function Camara({ reducida }) {
  const { camera, size } = useThree()
  const look = useRef(new THREE.Vector3(0, 7, 0))
  const target = useRef({ pos: [0, 0, 0], look: [0, 0, 0] })
  const iniciado = useRef(false)

  useFrame((_, dt) => {
    camaraEn(recorrido.progress, target.current)
    const [px, py, pz] = target.current.pos
    const [lx, ly, lz] = target.current.look
    const k = reducida || !iniciado.current ? 1 : 1 - Math.exp(-dt * 5)
    iniciado.current = true
    camera.position.x += (px - camera.position.x) * k
    camera.position.y += (py - camera.position.y) * k
    camera.position.z += (pz - camera.position.z) * k
    look.current.x += (lx - look.current.x) * k
    look.current.y += (ly - look.current.y) * k
    look.current.z += (lz - look.current.z) * k
    camera.lookAt(look.current)

    // En pantallas anchas la ventana se desplaza a la derecha para dejar sitio al texto.
    const ancho = size.width >= 1024
    if (ancho) camera.setViewOffset(size.width, size.height, -size.width * 0.16, 0, size.width, size.height)
    else camera.setViewOffset(size.width, size.height, 0, size.height * 0.12, size.width, size.height)
    camera.fov = ancho ? 34 : 46
    camera.updateProjectionMatrix()
  })
  return null
}

export default function Escena({ reducida = false, onListo }) {
  const m = useMateriales()
  return (
    <Canvas
      style={{ position: "absolute", inset: 0 }}
      shadows
      dpr={[1, 1.75]}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, powerPreference: 'high-performance' }}
      camera={{ position: [0, 6.2, 27], fov: 34, near: 0.1, far: 300 }}
      onCreated={() => onListo?.()}
    >
      <Camara reducida={reducida} />
      <Luces />
      <Habitacion m={m} />
      <Ventana m={m} />
    </Canvas>
  )
}
