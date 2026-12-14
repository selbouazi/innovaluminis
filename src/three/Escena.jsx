import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ACABADOS, alDespertar, anclas, fase, HOLD, recorrido, useConfig } from '../recorrido'

/*
 * Unidades: 1 = 10 cm. Una balconera vista desde dentro de una habitación; fuera, una terraza
 * y el mar. Las medidas del hueco salen del configurador.
 */
const Y0 = 1 // altura del alféizar
const PERFIL = 0.7 // ancho visto del marco
const LAMA = 0.45
const T_HOJA = 0.85

const clamp01 = (t) => Math.min(Math.max(t, 0), 1)
const smooth = (t) => t * t * (3 - 2 * t)
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const lerp = (a, b, t) => a + (b - a) * t
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const lerp3 = (a, b, t, out) => {
  for (let i = 0; i < 3; i++) out[i] = lerp(a[i], b[i], t)
  return out
}

/* Planos de cámara por capítulo: [posición, objetivo]. yc = centro de la ventana. */
const planos = (yc) => [
  [
    [0, yc - 0.6, 31],
    [0, yc, 0],
  ], // portada: persiana casi cerrada, a contraluz
  [
    [17, yc + 2.5, 25],
    [-1, yc - 0.5, -2],
  ], // sin frío ni ruido: el frío choca con la ventana y no entra
  [
    [-7, yc - 0.4, 24],
    [1, yc - 0.2, 0],
  ], // persianas con motor
  [
    [38, 21, -60],
    [-6, 7, -11],
  ], // terraza, desde el mar
  [
    [56, 32, -82],
    [-5, 9, -11],
  ], // cierre, plano general de la fachada
]

/** Todo lo que la escena necesita para un punto del scroll. Hacia atrás deshace lo mismo. */
function estadoEn(progress, reloj, cfg, reducida) {
  const { index, local, transition: t } = fase(progress)
  const s = {
    persiana: 0,
    despiece: 0,
    oscila: 0,
    bate: 0,
    desliza: 0,
    mosquitera: 0,
    cotas: 0,
    etiquetas: 0,
    calor: 0,
    luz: 1,
    toldo: 0,
    pergola: 0,
    lamas: 0,
    cortina: 0,
    terraza: 0,
    exterior: 0,
  }
  const h = clamp01(local / HOLD)
  if (index === 0) {
    s.persiana = lerp(0.8, 0, ease(t))
    s.luz = lerp(0.12, 1, smooth(t))
  } else if (index === 1) {
    // el frío y el ruido de fuera llegan, chocan con la ventana y se quedan fuera
    s.calor = smooth(seg(h, 0, 0.25)) * (1 - smooth(seg(t, 0, 0.4)))
  } else if (index === 2) {
    // la hoja se abre para salir a la terraza
    const abre = smooth(seg(t, 0.1, 0.4))
    if (cfg.apertura === 'corredera') s.desliza = abre
    else s.bate = abre
    s.exterior = smooth(seg(t, 0.3, 1))
  } else {
    s.exterior = 1
    if (cfg.apertura === 'corredera') s.desliza = 1
    else s.bate = 1
    const k = index === 3 ? h : 1
    s.toldo = smooth(seg(k, 0.02, 0.3))
    s.pergola = smooth(seg(k, 0.28, 0.55))
    s.lamas = smooth(seg(k, 0.5, 0.7))
    s.cortina = smooth(seg(k, 0.68, 0.98))
    s.terraza = index === 3 ? 1 - smooth(seg(t, 0, 0.4)) : 0
  }

  // pulsador del motor: baja la persiana y la vuelve a subir
  // el motor solo se ve en su capítulo: al seguir bajando se cancela
  if (recorrido.motor > 0 && (index !== 2 || t > 0.05)) recorrido.motor = -1
  if (recorrido.motor > 0) {
    const d = (performance.now() - recorrido.motor) / 1000
    const m = d < 1.8 ? smooth(d / 1.8) * 0.85 : d < 2.6 ? 0.85 : d < 4.4 ? (1 - smooth((d - 2.6) / 1.8)) * 0.85 : 0
    s.persiana = Math.max(s.persiana, m)
    if (d > 4.4) recorrido.motor = -1
  }
  return s
}

const tmp = { a: [0, 0, 0], b: [0, 0, 0] }
function camaraEn(progress, P, yc, out) {
  const { index, transition } = fase(progress)
  const a = P[index]
  const b = P[Math.min(index + 1, P.length - 1)]
  const t = ease(transition)
  out.paso = 0
  if (index === 2 && transition > 0) {
    // de dentro a fuera: pasa por el hueco abierto
    const dentro = [0, yc, 7]
    const fuera = [0, yc + 0.4, -5]
    const mira = [0, yc - 1, -30]
    out.paso = t < 0.4 ? smooth(t / 0.4) : t > 0.65 ? 1 - smooth((t - 0.65) / 0.35) : 1
    if (t < 0.4) {
      const k = smooth(t / 0.4)
      lerp3(a[0], dentro, k, out.pos)
      lerp3(a[1], mira, k, out.look)
    } else if (t < 0.65) {
      lerp3(dentro, fuera, smooth((t - 0.4) / 0.25), out.pos)
      lerp3(mira, mira, 0, out.look)
    } else {
      const k = smooth((t - 0.65) / 0.35)
      lerp3(fuera, b[0], k, out.pos)
      lerp3(mira, b[1], k, out.look)
    }
    return out
  }
  lerp3(a[0], b[0], t, out.pos)
  lerp3(a[1], b[1], t, out.look)
  return out
}

/* ---------- materiales ---------- */
function useMateriales() {
  return useMemo(() => {
    const perfil = new THREE.MeshStandardMaterial({
      color: '#383e42',
      metalness: 0.6,
      roughness: 0.35,
    })
    const perfilInt = new THREE.MeshStandardMaterial({
      color: '#41474b',
      metalness: 0.55,
      roughness: 0.42,
    })
    const poliamida = new THREE.MeshStandardMaterial({
      color: '#c9772b',
      metalness: 0,
      roughness: 0.6,
      emissive: '#7a3a08',
      emissiveIntensity: 0,
    })
    const separador = new THREE.MeshStandardMaterial({
      color: '#c4c8cc',
      metalness: 0.9,
      roughness: 0.3,
    })
    const vidrio = new THREE.MeshPhysicalMaterial({
      color: '#e6f3f7',
      metalness: 0,
      roughness: 0.04,
      transparent: true,
      opacity: 0.12,
      envMapIntensity: 1.4,
      depthWrite: false,
    })
    const lama = new THREE.MeshStandardMaterial({
      color: '#4a5054',
      metalness: 0.45,
      roughness: 0.45,
    })
    const muro = new THREE.MeshStandardMaterial({
      color: '#ece8e1',
      roughness: 0.92,
    })
    const fachada = new THREE.MeshStandardMaterial({
      color: '#f1ede6',
      roughness: 0.9,
    })
    const cota = new THREE.MeshBasicMaterial({
      color: '#7cc4f2',
      transparent: true,
      opacity: 0,
      toneMapped: false,
    })
    const calor = new THREE.MeshBasicMaterial({
      color: '#ff7a3d',
      transparent: true,
      opacity: 0,
      toneMapped: false,
      depthWrite: false,
    })
    const ruido = new THREE.MeshBasicMaterial({
      color: '#a8d4f5',
      transparent: true,
      opacity: 0,
      toneMapped: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    const estructura = new THREE.MeshStandardMaterial({
      color: '#3a4045',
      metalness: 0.5,
      roughness: 0.4,
    })
    const barandilla = new THREE.MeshPhysicalMaterial({
      color: '#dff0f5',
      roughness: 0.05,
      transparent: true,
      opacity: 0.05,
      depthWrite: false,
    })
    const blancoLacado = new THREE.MeshStandardMaterial({
      color: '#f2f3f1',
      metalness: 0.3,
      roughness: 0.35,
    })
    return {
      perfil,
      perfilInt,
      poliamida,
      separador,
      vidrio,
      lama,
      muro,
      fachada,
      cota,
      calor,
      ruido,
      estructura,
      blancoLacado,
      barandilla,
    }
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
function lienzo(w, h, dibujar) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  dibujar(c.getContext('2d'))
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  return tex
}

function useTexturas() {
  const { gl } = useThree()
  return useMemo(() => {
    const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy())
    const cielo = lienzo(2048, 1024, (g) => {
      const hz = 600
      const c = g.createLinearGradient(0, 0, 0, hz)
      c.addColorStop(0, '#4f86b3')
      c.addColorStop(0.5, '#8fbcd6')
      c.addColorStop(0.82, '#f2d4a2')
      c.addColorStop(1, '#f7bd73')
      g.fillStyle = c
      g.fillRect(0, 0, 2048, hz)
      const sol = g.createRadialGradient(1120, 524, 8, 1120, 524, 420)
      sol.addColorStop(0, 'rgba(255,250,232,1)')
      sol.addColorStop(0.1, 'rgba(255,238,190,0.95)')
      sol.addColorStop(0.4, 'rgba(255,205,130,0.35)')
      sol.addColorStop(1, 'rgba(255,205,130,0)')
      g.fillStyle = sol
      g.fillRect(0, 0, 2048, hz)
      const mar = g.createLinearGradient(0, hz, 0, 1024)
      mar.addColorStop(0, '#5b88a3')
      mar.addColorStop(0.15, '#3c6d8a')
      mar.addColorStop(1, '#1b3d55')
      g.fillStyle = mar
      g.fillRect(0, hz, 2048, 424)
      // brillos del sol en el agua: trazos suaves, más anchos que un píxel para no crear moiré
      // se pintan todos en otra capa y se difuminan de una sola pasada (difuminar cada trazo bloqueaba el móvil)
      const capa = document.createElement('canvas')
      capa.width = 2048
      capa.height = 1024
      const cg = capa.getContext('2d')
      for (let i = 0; i < 160; i++) {
        const y = hz + 6 + Math.pow(Math.random(), 1.7) * 400
        const k = 1 - (y - hz) / 430
        const w = 30 + Math.random() * 220 * k
        cg.fillStyle = `rgba(255,218,160,${0.45 * k})`
        cg.fillRect(1120 - w / 2 + (Math.random() - 0.5) * 260 * (1.2 - k), y, w, 4)
      }
      g.filter = 'blur(1.5px)'
      g.drawImage(capa, 0, 0)
      g.filter = 'none'
    })
    cielo.anisotropy = aniso

    const malla = lienzo(256, 256, (g) => {
      g.clearRect(0, 0, 256, 256)
      g.strokeStyle = 'rgba(38,42,46,0.8)'
      g.lineWidth = 3
      g.filter = 'blur(0.7px)'
      for (let i = 0; i <= 256; i += 32) {
        g.beginPath()
        g.moveTo(i, 0)
        g.lineTo(i, 256)
        g.stroke()
        g.beginPath()
        g.moveTo(0, i)
        g.lineTo(256, i)
        g.stroke()
      }
    })
    malla.colorSpace = THREE.NoColorSpace
    malla.wrapS = malla.wrapT = THREE.RepeatWrapping
    malla.anisotropy = aniso

    const suelo = lienzo(1024, 1024, (g) => {
      const tonos = ['#b48c62', '#a98159', '#bb946a', '#a47b54', '#b08861']
      for (let row = 0; row < 16; row++) {
        let x = -(row % 3) * 120
        while (x < 1024) {
          const w = 280 + Math.random() * 240
          g.fillStyle = tonos[Math.floor(Math.random() * tonos.length)]
          g.fillRect(x, row * 64, w, 64)
          g.fillStyle = 'rgba(60,40,20,0.3)'
          g.fillRect(x, row * 64, 2, 64)
          x += w
        }
        g.fillStyle = 'rgba(60,40,20,0.35)'
        g.fillRect(0, row * 64, 1024, 2)
      }
    })
    suelo.wrapS = suelo.wrapT = THREE.RepeatWrapping
    suelo.repeat.set(4, 4)
    suelo.anisotropy = aniso

    const baldosa = lienzo(512, 512, (g) => {
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
          const v = 214 + Math.floor(Math.random() * 14)
          g.fillStyle = `rgb(${v},${v - 8},${v - 20})`
          g.fillRect(x * 128, y * 128, 128, 128)
        }
      g.fillStyle = 'rgba(120,105,90,0.55)'
      for (let i = 0; i <= 512; i += 128) {
        g.fillRect(i - 1.5, 0, 3, 512)
        g.fillRect(0, i - 1.5, 512, 3)
      }
    })
    baldosa.wrapS = baldosa.wrapT = THREE.RepeatWrapping
    baldosa.repeat.set(12, 7)
    baldosa.anisotropy = aniso

    const lona = lienzo(512, 64, (g) => {
      for (let i = 0; i < 16; i++) {
        g.fillStyle = i % 2 ? '#f4f1ea' : '#1f6a9a'
        g.fillRect(i * 32, 0, 32, 64)
      }
    })
    lona.anisotropy = aniso
    return { cielo, malla, suelo, baldosa, lona }
  }, [gl])
}

/* ---------- piezas ---------- */
function Muro({ m, W, H }) {
  const AN = 80
  const AL = 34
  const D = 1.4
  const lado = (AN - W) / 2
  return (
    <group>
      <mesh position={[-(W / 2 + lado / 2), AL / 2, 0]} material={m.muro} castShadow receiveShadow>
        <boxGeometry args={[lado, AL, D]} />
      </mesh>
      <mesh position={[W / 2 + lado / 2, AL / 2, 0]} material={m.muro} castShadow receiveShadow>
        <boxGeometry args={[lado, AL, D]} />
      </mesh>
      <mesh position={[0, Y0 / 2, 0]} material={m.muro} castShadow receiveShadow>
        <boxGeometry args={[W, Y0, D]} />
      </mesh>
      <mesh position={[0, (Y0 + H + AL) / 2, 0]} material={m.muro} castShadow receiveShadow>
        <boxGeometry args={[W, AL - Y0 - H, D]} />
      </mesh>
      {/* cara exterior de la fachada, un poco más cálida */}
      <mesh position={[0, AL / 2, -0.71]} rotation-y={Math.PI} material={m.fachada} receiveShadow>
        <shapeGeometry args={[useMemo(() => fachadaForma(AN, AL, W, H), [W, H])]} />
      </mesh>
    </group>
  )
}

function fachadaForma(AN, AL, W, H) {
  const s = new THREE.Shape()
  s.moveTo(-AN / 2, -AL / 2)
  s.lineTo(AN / 2, -AL / 2)
  s.lineTo(AN / 2, AL / 2)
  s.lineTo(-AN / 2, AL / 2)
  s.lineTo(-AN / 2, -AL / 2)
  const hueco = new THREE.Path()
  const y0 = Y0 - AL / 2
  hueco.moveTo(-W / 2, y0)
  hueco.lineTo(-W / 2, y0 + H)
  hueco.lineTo(W / 2, y0 + H)
  hueco.lineTo(W / 2, y0)
  hueco.lineTo(-W / 2, y0)
  s.holes.push(hueco)
  return s
}

/** Flechas de calor y ondas de ruido que llegan de fuera y se paran en la ventana. */
function Aislamiento({ m, W, H, vis }) {
  const flechas = useRef()
  const ondas = useRef()
  const puntos = useMemo(
    () => [
      [-W / 2 + PERFIL / 2, H * 0.22, 'marco'],
      [W / 2 - PERFIL / 2, -H * 0.12, 'marco'],
      [-W * 0.18, H / 2 - PERFIL / 2, 'marco'],
      [W * 0.15, H * 0.05, 'vidrio'],
      [-W * 0.12, -H * 0.25, 'vidrio'],
    ],
    [W, H],
  )
  useFrame(({ clock }) => {
    const v = vis.current
    m.calor.opacity = v * 0.95
    m.ruido.opacity = v * 0.5
    flechas.current.visible = ondas.current.visible = v > 0.01
    if (v < 0.01) return
    const e = vis.despiece
    flechas.current.children.forEach((f, i) => {
      const [, , tipo] = puntos[i]
      const tope = tipo === 'marco' ? e * 1.6 - 0.9 : e * 5.6 - 0.9
      const k = (clock.elapsedTime * 0.45 + i * 0.21) % 1
      const z = lerp(-14, tope, Math.min(k / 0.8, 1))
      f.position.z = z
      // al llegar se aplasta contra la pieza: el calor no pasa
      const golpe = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1
      f.scale.set(golpe, golpe, golpe)
    })
    ondas.current.children.forEach((o, i) => {
      const k = (clock.elapsedTime * 0.35 + i / 3) % 1
      o.position.z = lerp(-12, -0.9, k)
      const r = 1 + k * 2.4
      o.scale.set(r, r, 1)
    })
  })
  return (
    <group>
      <group ref={flechas}>
        {puntos.map(([x, y]) => (
          <group key={`${x}-${y}`} position={[x, y, -10]}>
            <mesh rotation-x={Math.PI / 2} position={[0, 0, -1.1]} material={m.calor}>
              <cylinderGeometry args={[0.16, 0.16, 2.2, 8]} />
            </mesh>
            <mesh rotation-x={Math.PI / 2} material={m.calor}>
              <coneGeometry args={[0.55, 1, 14]} />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={ondas} position={[0, H * 0.32, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} material={m.ruido}>
            <ringGeometry args={[0.95, 1, 48]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Ventana({ m, tx, cfg, s, W, H }) {
  const yc = Y0 + H / 2
  const hojaW = W - PERFIL * 2 + 0.2
  const hojaH = H - PERFIL * 2 + 0.2
  const vidW = hojaW - T_HOJA * 2 + 0.3
  const vidH = hojaH - T_HOJA * 2 + 0.3
  const nLamas = Math.ceil((H + 0.6) / LAMA)

  const r = {
    marcoExt: useRef(),
    rotura: useRef(),
    marcoInt: useRef(),
    desliza: useRef(),
    bate: useRef(),
    oscila: useRef(),
    vidrioExt: useRef(),
    camara: useRef(),
    vidrioInt: useRef(),
    hojaAro: useRef(),
    lamas: useRef(),
    mosquitera: useRef(),
    cotas: useRef(),
  }
  const vis = useRef(0)

  const mallaMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2a2e32',
        alphaMap: tx.malla,
        transparent: true,
        opacity: 0.9,
        roughness: 1,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [tx.malla],
  )
  useEffect(() => {
    tx.malla.repeat.set((W - 0.3) / 0.8, H / 0.8)
  }, [tx.malla, W, H])

  useFrame(() => {
    const e = s.current.despiece
    const st = s.current
    r.rotura.current.position.z = e * 1.6
    r.marcoInt.current.position.z = 0.22 + e * 3.2
    r.vidrioExt.current.position.z = -0.14 + e * 4.4
    r.camara.current.position.z = e * 5.6
    r.vidrioInt.current.position.z = 0.14 + e * 6.8
    r.hojaAro.current.position.z = e * 8.4
    m.poliamida.emissiveIntensity = e * 1.4
    vis.current = st.calor
    vis.despiece = e

    r.oscila.current.rotation.x = st.oscila * 0.2
    r.bate.current.rotation.y = -st.bate * 1.2
    r.desliza.current.position.x = -st.desliza * hojaW * 0.62

    const top = Y0 + H
    const bajada = st.persiana * (H + 0.3)
    r.lamas.current.children.forEach((lama, i) => {
      const y = top - bajada + i * LAMA + LAMA / 2
      lama.position.y = y
      lama.visible = y < top
    })

    const mz = st.mosquitera * H
    r.mosquitera.current.scale.y = Math.max(mz, 0.001) / H
    r.mosquitera.current.position.y = top - mz / 2
    r.mosquitera.current.visible = mz > 0.01

    m.cota.opacity = st.cotas
    r.cotas.current.visible = st.cotas > 0.01
  })

  return (
    <group position={[0, yc, 0]}>
      <group ref={r.marcoExt} position-z={-0.22}>
        <Aro w={W} h={H} t={PERFIL} d={0.36} material={m.perfil} />
      </group>
      <group ref={r.rotura}>
        <Aro w={W - 0.1} h={H - 0.1} t={PERFIL - 0.2} d={0.12} material={m.poliamida} />
      </group>
      <group ref={r.marcoInt}>
        <Aro w={W} h={H} t={PERFIL} d={0.36} material={m.perfilInt} />
      </group>

      {/* hoja: desliza, bate sobre el lateral izquierdo u oscila sobre el travesaño inferior */}
      <group ref={r.desliza}>
        <group position={[-hojaW / 2, 0, 0.3]} ref={r.bate}>
          <group position={[hojaW / 2, -hojaH / 2, 0]}>
            <group ref={r.oscila}>
              <group position={[0, hojaH / 2, 0]}>
                <group ref={r.hojaAro}>
                  <Aro w={hojaW} h={hojaH} t={T_HOJA} d={0.55} material={m.perfilInt} />
                  {cfg.apertura !== 'corredera' && (
                    <mesh position={[hojaW / 2 - T_HOJA / 2, 0, 0.42]} material={m.perfil} castShadow>
                      <boxGeometry args={[0.18, 1.6, 0.25]} />
                    </mesh>
                  )}
                </group>
                <mesh ref={r.vidrioExt} material={m.vidrio} renderOrder={2}>
                  <boxGeometry args={[vidW, vidH, 0.06]} />
                </mesh>
                <group ref={r.camara}>
                  <Aro w={vidW - 0.1} h={vidH - 0.1} t={0.16} d={0.2} material={m.separador} cast={false} />
                </group>
                <mesh ref={r.vidrioInt} material={m.vidrio} renderOrder={2}>
                  <boxGeometry args={[vidW, vidH, 0.06]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* persiana por fuera y su cajón */}
      <group position={[0, -yc, -1.05]} ref={r.lamas}>
        {Array.from({ length: nLamas }).map((_, i) => (
          <mesh key={i} material={m.lama} castShadow receiveShadow>
            <boxGeometry args={[W + 0.4, LAMA - 0.05, 0.14]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, H / 2 + 0.9, -1.1]} material={m.fachada} castShadow>
        <boxGeometry args={[W + 0.6, 1.8, 0.9]} />
      </mesh>

      {/* mosquitera enrollable en la guía */}
      <group position={[0, -yc, -0.72]}>
        <mesh ref={r.mosquitera} material={mallaMat}>
          <planeGeometry args={[W - 0.3, H]} />
        </mesh>
      </group>

      <Aislamiento m={m} W={W} H={H} vis={vis} />

      <group ref={r.cotas}>
        <mesh position={[0, H / 2 + 2.6, 0.9]} material={m.cota}>
          <boxGeometry args={[W, 0.07, 0.07]} />
        </mesh>
        <mesh position={[-W / 2 - 1.4, 0, 0.9]} material={m.cota}>
          <boxGeometry args={[0.07, H, 0.07]} />
        </mesh>
        {[-1, 1].map((k) => (
          <mesh key={`a${k}`} position={[(k * W) / 2, H / 2 + 2.6, 0.9]} material={m.cota}>
            <boxGeometry args={[0.07, 0.8, 0.07]} />
          </mesh>
        ))}
        {[-1, 1].map((k) => (
          <mesh key={`h${k}`} position={[-W / 2 - 1.4, (k * H) / 2, 0.9]} material={m.cota}>
            <boxGeometry args={[0.8, 0.07, 0.07]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Habitacion({ m, tx, W, H }) {
  const cielo = useRef()
  const suelo = useRef()
  useFrame(() => {
    // del amanecer del inicio a la luz dorada del final
    const p = recorrido.progress
    const c = cielo.current.color
    if (p < 0.3) c.setRGB(lerp(0.78, 1.25, p / 0.3), lerp(0.74, 1.2, p / 0.3), lerp(0.9, 1.15, p / 0.3))
    else c.setRGB(1.25, lerp(1.2, 1.12, (p - 0.3) / 0.7), lerp(1.15, 0.98, (p - 0.3) / 0.7))
  })
  return (
    <group>
      <Muro m={m} W={W} H={H} />
      <mesh position={[0, Y0 - 0.1, 0.9]} castShadow receiveShadow>
        <boxGeometry args={[W + 1.2, 0.2, 0.9]} />
        <meshStandardMaterial color="#d8d2c8" roughness={0.5} />
      </mesh>
      <mesh ref={suelo} rotation-x={-Math.PI / 2} position={[0, 0, 22]} receiveShadow>
        <planeGeometry args={[80, 44]} />
        <meshStandardMaterial map={tx.suelo} roughness={0.55} envMapIntensity={0.6} />
      </mesh>
      <mesh position={[0, 10, -150]}>
        <planeGeometry args={[640, 320]} />
        <meshBasicMaterial ref={cielo} map={tx.cielo} toneMapped={false} fog={false} />
      </mesh>
    </group>
  )
}

/** La terraza de fuera: toldo, pérgola de lamas y cortina de cristal, que aparecen por turnos. */
function Terraza({ m, tx, W, H, s }) {
  const g = useRef()
  const toldo = useRef()
  const brazos = useRef()
  const pergola = useRef()
  const lamas = useRef()
  const cortina = useRef()
  const SALIDA = 9
  const topY = Y0 + H + 3

  useFrame(() => {
    const st = s.current
    g.current.visible = st.exterior > 0.01
    if (!g.current.visible) return
    // toldo: la lona sale del cofre y baja un poco al extenderse
    const ext = Math.max(st.toldo, 0.02)
    toldo.current.scale.y = ext
    toldo.current.visible = st.toldo > 0.01
    brazos.current.children.forEach((b) => {
      b.scale.z = Math.max(st.toldo, 0.01)
      b.visible = st.toldo > 0.01
    })
    // pérgola: crece desde el suelo y luego giran las lamas
    pergola.current.scale.y = Math.max(st.pergola, 0.001)
    pergola.current.visible = st.pergola > 0.01
    lamas.current.children.forEach((l) => (l.rotation.x = lerp(0, 1.25, st.lamas)))
    // cortina: los paños se deslizan hasta cerrar el frente
    cortina.current.visible = st.cortina > 0.01
    cortina.current.children.forEach((p, i) => {
      p.position.x = lerp(18, 18 - i * 3.6, st.cortina)
    })
  })

  const pendiente = Math.atan2(3.5, SALIDA)
  const LARGO = Math.hypot(SALIDA, 3.5)
  return (
    <group ref={g}>
      {/* suelo de baldosa y barandilla de vidrio */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, -13]} receiveShadow>
        <planeGeometry args={[60, 25]} />
        <meshStandardMaterial map={tx.baldosa} roughness={0.7} />
      </mesh>
      <mesh position={[0, 5, -25.4]} material={m.barandilla}>
        <boxGeometry args={[60, 10, 0.12]} />
      </mesh>
      <mesh position={[0, 10.1, -25.4]} material={m.blancoLacado} castShadow>
        <boxGeometry args={[60, 0.25, 0.5]} />
      </mesh>

      {/* toldo de brazo invisible sobre la ventana */}
      <mesh position={[0, topY, -1.2]} material={m.blancoLacado} castShadow>
        <boxGeometry args={[W + 6, 0.8, 0.9]} />
      </mesh>
      <group position={[0, topY - 0.3, -1.6]} rotation-x={Math.PI / 2 - pendiente}>
        <group ref={toldo}>
          <mesh position={[0, -LARGO / 2, 0]} castShadow>
            <planeGeometry args={[W + 5.6, LARGO]} />
            <meshStandardMaterial map={tx.lona} side={THREE.DoubleSide} roughness={0.9} />
          </mesh>
        </group>
      </group>
      <group ref={brazos} position={[0, topY - 0.6, -1.4]}>
        {[-1, 1].map((k) => (
          <group key={k} position={[k * (W / 2 + 2.2), 0, 0]} rotation-x={-pendiente}>
            <mesh position={[0, 0, -SALIDA / 2]} material={m.blancoLacado}>
              <boxGeometry args={[0.18, 0.18, SALIDA]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* pérgola de lamas orientables a la izquierda */}
      <group position={[-17, 0, -11]}>
        <group ref={pergola}>
          {[
            [-7, -6],
            [7, -6],
            [-7, 6],
            [7, 6],
          ].map(([x, z]) => (
            <mesh key={`${x}${z}`} position={[x, 6, z]} material={m.blancoLacado} castShadow>
              <boxGeometry args={[0.6, 12, 0.6]} />
            </mesh>
          ))}
          {[-6, 6].map((z) => (
            <mesh key={z} position={[0, 12, z]} material={m.blancoLacado} castShadow>
              <boxGeometry args={[14.6, 0.9, 0.6]} />
            </mesh>
          ))}
          {[-7, 7].map((x) => (
            <mesh key={x} position={[x, 12, 0]} material={m.blancoLacado} castShadow>
              <boxGeometry args={[0.6, 0.9, 12.6]} />
            </mesh>
          ))}
          <group ref={lamas} position={[0, 12, 0]}>
            {Array.from({ length: 11 }).map((_, i) => (
              <mesh key={i} position={[0, 0, -5.4 + i * 1.08]} material={m.blancoLacado} castShadow>
                <boxGeometry args={[13.8, 0.12, 1.0]} />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      {/* cortina de cristal: paños que se deslizan por el carril hasta cerrar el lateral derecho */}
      <group position={[0, 0, -24.8]}>
        <mesh position={[9, 10.4, 0]} material={m.estructura}>
          <boxGeometry args={[19, 0.3, 0.4]} />
        </mesh>
        <group ref={cortina}>
          {Array.from({ length: 5 }).map((_, i) => (
            <group key={i} position={[18, 0, (i % 2) * 0.18]}>
              <mesh position={[0, 5.2, 0]} material={m.vidrio} renderOrder={3}>
                <boxGeometry args={[3.6, 10.2, 0.08]} />
              </mesh>
              <mesh position={[1.75, 5.2, 0]} material={m.estructura}>
                <boxGeometry args={[0.06, 10.2, 0.1]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}

function Luces({ s }) {
  const sol = useRef()
  const amb = useRef()
  const rebote = useRef()
  const relleno = useRef()
  const { scene } = useThree()
  const fondo = useMemo(() => new THREE.Color(), [])
  const oscuro = useMemo(() => new THREE.Color('#15191d'), [])
  const claro = useMemo(() => new THREE.Color('#3e3a35'), [])
  const exterior = useMemo(() => new THREE.Color('#9fc1d8'), [])
  const albaSol = useMemo(() => new THREE.Color('#ffb592'), [])
  const tardeSol = useMemo(() => new THREE.Color('#ffd49a'), [])

  useEffect(() => {
    sol.current.target.position.set(0, 0, 10)
    sol.current.target.updateMatrixWorld()
  }, [])

  useFrame(() => {
    const { luz, exterior: ex } = s.current
    const p = recorrido.progress
    sol.current.intensity = 2.4 + 3.2 * luz
    sol.current.color.copy(albaSol).lerp(tardeSol, smooth(clamp01(p * 2.5)))
    amb.current.intensity = 0.08 + 0.35 * luz + 0.12 * ex
    rebote.current.intensity = 0.2 + 0.7 * luz + 0.25 * ex
    relleno.current.intensity = 12 + 120 * luz * (1 - ex)
    scene.environmentIntensity = 0.25 + 0.45 * luz
    fondo.copy(oscuro).lerp(claro, luz).lerp(exterior, ex)
    scene.background = fondo
    scene.fog.color.copy(fondo)
    scene.fog.near = lerp(40, 160, ex)
    scene.fog.far = lerp(95, 420, ex)
  })

  return (
    <>
      <fog attach="fog" args={['#14171a', 40, 95]} />
      <directionalLight
        ref={sol}
        position={[-9, 26, -30]}
        castShadow
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={32}
        shadow-camera-bottom={-24}
        shadow-camera-near={6}
        shadow-camera-far={110}
      />
      <ambientLight ref={amb} color="#c9d4dc" />
      <pointLight ref={relleno} position={[4, 12, 26]} color="#ffe2b8" distance={60} decay={1.6} />
      <hemisphereLight ref={rebote} args={['#f6d9a8', '#6b4f36', 0.4]} />
    </>
  )
}

/** Proyecta cada etiqueta HTML sobre su punto 3D. */
const PUNTOS = new Map()
function Etiquetas() {
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    PUNTOS.forEach(({ pos, op }, id) => {
      const el = anclas.get(id)
      if (!el) return
      const o = op()
      if (o < 0.01) {
        el.style.opacity = '0'
        return
      }
      v.set(...pos()).project(camera)
      const detras = v.z > 1
      el.style.opacity = detras ? '0' : String(o)
      // centrada en su punto, pero sin salirse nunca de la pantalla
      const w = el.offsetWidth
      const x = Math.min(Math.max(((v.x + 1) / 2) * size.width - w / 2, 8), size.width - w - 8)
      el.style.transform = `translate3d(${x}px, ${((1 - v.y) / 2) * size.height}px, 0) translateY(-50%)`
    })
  })
  return null
}

const movimiento = { camara: 1 }

/**
 * Dibujo bajo demanda: la escena solo se redibuja mientras la cámara se mueve, hay una animación
 * en bucle a la vista (despiece con flechas, apertura) o el motor está en marcha. Quieta, no gasta.
 */
function Ritmo({ reducida }) {
  const invalidate = useThree((st) => st.invalidate)
  useEffect(() => {
    alDespertar(() => invalidate())
    return () => alDespertar(null)
  }, [invalidate])
  useEffect(() => {
    const f = () => invalidate()
    addEventListener('resize', f)
    return () => removeEventListener('resize', f)
  }, [invalidate])
  useFrame(() => {
    const { index } = fase(recorrido.progress)
    const bucle = !reducida && index === 1
    if (movimiento.camara > 0.002 || bucle || recorrido.motor > 0) invalidate()
    // prioridad 0: una prioridad positiva le quitaría a R3F el dibujo automático (sin efectos no se vería nada)
  })
  return null
}

function Camara({ reducida, P, yc }) {
  const { camera, size } = useThree()
  const look = useRef(new THREE.Vector3(0, 7, 0))
  const target = useRef({ pos: [0, 0, 0], look: [0, 0, 0], paso: 0 })
  const iniciado = useRef(false)

  useFrame((_, dt) => {
    camaraEn(recorrido.progress, P, yc, target.current)
    const ancho = size.width >= 1024
    const [lx, ly, lz] = target.current.look
    // en pantallas estrechas la cámara se aleja para que quepan las piezas y las etiquetas
    const lejos = ancho ? 1 : lerp(1.28, 1, target.current.paso)
    const px = lx + (target.current.pos[0] - lx) * lejos
    const py = ly + (target.current.pos[1] - ly) * lejos
    const pz = lz + (target.current.pos[2] - lz) * lejos
    const k = reducida || !iniciado.current ? 1 : 1 - Math.exp(-dt * 6)
    iniciado.current = true
    // cuánto le falta a la cámara para llegar: mientras se mueva, se sigue dibujando
    movimiento.camara =
      Math.abs(px - camera.position.x) +
      Math.abs(py - camera.position.y) +
      Math.abs(pz - camera.position.z) +
      Math.abs(lx - look.current.x) +
      Math.abs(ly - look.current.y) +
      Math.abs(lz - look.current.z)
    camera.position.x += (px - camera.position.x) * k
    camera.position.y += (py - camera.position.y) * k
    camera.position.z += (pz - camera.position.z) * k
    look.current.x += (lx - look.current.x) * k
    look.current.y += (ly - look.current.y) * k
    look.current.z += (lz - look.current.z) * k
    camera.lookAt(look.current)

    // En pantallas anchas la escena se desplaza a la derecha para dejar sitio al texto.
    if (ancho) camera.setViewOffset(size.width, size.height, -size.width * 0.16, 0, size.width, size.height)
    else camera.setViewOffset(size.width, size.height, 0, size.height * 0.14, size.width, size.height)
    camera.fov = ancho ? 34 : 48
    camera.updateProjectionMatrix()
  })
  return null
}

function Mundo({ reducida, cfg }) {
  const m = useMateriales()
  const tx = useTexturas()
  const W = cfg.ancho / 100
  const H = cfg.alto / 100
  const yc = Y0 + H / 2
  const P = useMemo(() => planos(yc), [yc])
  const s = useRef(estadoEn(0, 0, cfg, reducida))
  const cfgRef = useRef(cfg)
  cfgRef.current = cfg

  // acabado y material de los perfiles
  useEffect(() => {
    const color = ACABADOS.find((a) => a.id === cfg.acabado).color
    const pvc = cfg.material === 'pvc'
    m.perfil.color.set(color)
    m.perfilInt.color.set(color).offsetHSL(0, 0, cfg.acabado === 'blanco' ? -0.03 : 0.03)
    for (const mat of [m.perfil, m.perfilInt]) {
      mat.metalness = pvc ? 0.05 : 0.6
      mat.roughness = pvc ? 0.55 : 0.35
    }
  }, [cfg.acabado, cfg.material, m])

  useFrame(({ clock }) => {
    s.current = estadoEn(recorrido.progress, clock.elapsedTime, cfgRef.current, reducida)
  }, -1)

  // puntos de las etiquetas, en coordenadas del mundo
  useEffect(() => {
    const st = () => s.current
    const z = (k) => k * st().despiece
    const lab = (o) => st().etiquetas * st().despiece * o
    PUNTOS.clear()
    PUNTOS.set('marco-ext', {
      pos: () => [W / 2 + 0.6, yc + H / 2 - 1, -0.2],
      op: () => lab(1),
    })
    PUNTOS.set('rotura', {
      pos: () => [W / 2 + 0.6, yc + H / 2 - 3, z(1.6)],
      op: () => lab(1),
    })
    PUNTOS.set('marco-int', {
      pos: () => [W / 2 + 0.6, yc + H / 2 - 5, 0.22 + z(3.2)],
      op: () => lab(1),
    })
    PUNTOS.set('vidrio', {
      pos: () => [W / 2 - 1, yc - 1.2, z(5.6)],
      op: () => lab(1),
    })
    PUNTOS.set('hoja', {
      pos: () => [W / 2 - 1, yc - 4, z(8.4)],
      op: () => lab(1),
    })
    PUNTOS.set('calor', {
      pos: () => [-W / 2 - 1.5, yc + H * 0.15, -7],
      op: () => st().calor,
    })
    PUNTOS.set('cota-ancho', {
      pos: () => [0, yc + H / 2 + 3.5, 0.9],
      op: () => st().cotas,
    })
    PUNTOS.set('cota-alto', {
      pos: () => [-W / 2 - 3.6, yc, 0.9],
      op: () => st().cotas,
    })
    PUNTOS.set('toldo', {
      pos: () => [0, Y0 + H + 1.2, -7],
      op: () => st().terraza * st().toldo,
    })
    PUNTOS.set('pergola', {
      pos: () => [-17, 13.5, -11],
      op: () => st().terraza * st().lamas,
    })
    PUNTOS.set('cortina', {
      pos: () => [10, 7, -24.8],
      op: () => st().terraza * st().cortina,
    })
  }, [W, H, yc])

  return (
    <>
      <Camara reducida={reducida} P={P} yc={yc} />
      <Ritmo reducida={reducida} />
      <Luces s={s} />
      <Habitacion m={m} tx={tx} W={W} H={H} />
      <Ventana m={m} tx={tx} cfg={cfg} s={s} W={W} H={H} />
      <Terraza m={m} tx={tx} W={W} H={H} s={s} />
      <Etiquetas />
    </>
  )
}

export default function Escena({ reducida = false, onListo }) {
  const cfg = useConfig()
  const escritorio = typeof window !== 'undefined' && window.innerWidth >= 1024
  const efectos = escritorio && !reducida
  return (
    <Canvas
      frameloop="demand"
      style={{ position: 'absolute', inset: 0 }}
      shadows={escritorio}
      dpr={escritorio ? [1, 1.75] : [1, 1.5]}
      gl={{
        antialias: !efectos,
        toneMapping: THREE.ACESFilmicToneMapping,
        powerPreference: 'high-performance',
      }}
      camera={{ position: [0, 7, 31], fov: 34, near: 0.1, far: 700 }}
      onCreated={({ gl }) => {
        gl.shadowMap.type = THREE.PCFShadowMap
        onListo?.()
      }}
    >
      <Mundo reducida={reducida} cfg={cfg} />
      {/* entorno de luz suave para que el aluminio y el vidrio tengan reflejos creíbles */}
      {escritorio && (
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={3} color="#ffd9a8" position={[-6, 10, -20]} scale={[30, 12, 1]} />
          <Lightformer
            form="rect"
            intensity={1.2}
            color="#bcd8ee"
            position={[0, 30, 0]}
            rotation-x={Math.PI / 2}
            scale={[60, 60, 1]}
          />
          <Lightformer form="rect" intensity={0.5} color="#f3e6d6" position={[0, 8, 30]} scale={[40, 20, 1]} />
        </Environment>
      )}
      {efectos && (
        <EffectComposer multisampling={4} enableNormalPass={false}>
          <Bloom luminanceThreshold={0.95} luminanceSmoothing={0.2} intensity={0.55} mipmapBlur />
          <Vignette offset={0.32} darkness={0.55} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
