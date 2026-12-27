// Datos reales de la ficha de Google Maps (consultada el 10/12/2026)
export const negocio = {
  nombre: 'Isaac Innovaluminis',
  razonSocial: 'ISAAC INNOVALUMINIS S.L.U.',
  // Datos legales que la ficha de Google no da: hay que pedírselos a Isaac antes de publicar.
  nif: null,
  email: null,
  registro: null,
  categoria: 'Carpintería metálica y de aluminio',
  calle: 'Carrer de Gallifa, 63, local',
  ciudad: '08880 Cubelles, Barcelona',
  telefono: '652 08 74 68',
  telefonoHref: 'tel:+34652087468',
  whatsapp: '34652087468',
  nota: '5,0',
  resenas: 274,
  fotos: 934,
  maps: 'https://www.google.com/maps/place/ISAAC+INNOVALUMINIS+S.L.U/@41.209826,1.676867,17z',
  comoLlegar: 'https://www.google.com/maps/dir/?api=1&destination=41.209826,1.676867',
  mapaEmbed: 'https://www.google.com/maps?q=41.209826,1.676867&z=16&output=embed',
  horario: [
    ['Lunes', '8:00 – 16:00'],
    ['Martes', '8:00 – 16:00'],
    ['Miércoles', '8:00 – 16:00'],
    ['Jueves', '8:00 – 16:00'],
    ['Viernes', '8:00 – 14:00'],
    ['Sábado', 'Cerrado'],
    ['Domingo', 'Cerrado'],
  ],
}

export const whatsapp = (texto = 'Hola Isaac, quería pedir presupuesto para ') =>
  `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(texto)}`

/** Fotos reales de la ficha de Google. `ancho/alto` del archivo de 1200 px. */
export const foto = (nombre, w = 1200) => `/fotos/${nombre}-${w}.webp`
export const srcset = (nombre) => `/fotos/${nombre}-640.webp 640w, /fotos/${nombre}-1200.webp 1200w`

/** Medidas del archivo de 1200 px de cada foto (para reservar el hueco y evitar saltos). */
export const medidas = {
  'corredera-antracita-luz': [1080, 1080], 'ventana-antracita-piscina': [1200, 1500], 'ventana-antracita-ladrillo': [1200, 1500],
  'balconera-antracita': [1200, 1600], 'cerramiento-vistas-mar': [1200, 1499], 'cortina-cristal-terraza-mar': [1200, 1500],
  'cerramiento-galeria': [1200, 1600], 'pergola-bioclimatica': [1200, 1600], 'pergola-led': [1200, 1600], 'pergola-blanca': [1200, 1600],
  'toldo-rayas': [1200, 900], 'toldo-vertical-azul': [1200, 1500], 'toldo-naranja': [1200, 1600], 'persiana-blanca': [1200, 1500],
  'persiana-garaje': [1080, 1080], 'persiana-motorizada': [720, 720], 'puerta-entrada-arco': [1200, 1600],
  'puerta-entrada-antracita': [1200, 1600], 'puerta-entrada-doble': [1200, 1600], 'puerta-patio-lamas': [1200, 1500],
  'puerta-peatonal-lamas': [1200, 1600], 'valla-lamas': [1200, 1500], 'mampara-negra': [1200, 1600], 'mampara-corredera': [1200, 1500],
  'mampara-angular': [1200, 1599], 'ballesta-blanca': [1200, 1600], 'ballesta-corredera': [1200, 1600], 'equipo-rotulo': [1200, 900],
  'equipo-mampara': [1200, 1500], 'equipo-instalando': [1200, 1500], 'equipo-pergola': [1200, 900], 'furgoneta-fachada': [1200, 1600],
  'exposicion-local': [1200, 1600], 'equipo-persiana': [1080, 1080], 'local-cubelles': [1200, 675],
}

/** Trabajos reales de la ficha de Google, agrupados por tipo. La primera foto es la principal. */
export const servicios = [
  {
    nombre: 'Ventanas y balconeras',
    texto: 'Correderas, oscilobatientes y con fijo, en aluminio o PVC. Mucho antracita, también blanco o el color de tu fachada.',
    fotos: [
      ['ventana-antracita-piscina', 'Ventana antracita de dos hojas con vistas a una piscina'],
      ['corredera-antracita-luz', 'Corredera de tres hojas en antracita abierta a una terraza, con el sol entrando en la habitación'],
      ['ventana-antracita-ladrillo', 'Ventana antracita oscilobatiente en una fachada de ladrillo visto'],
    ],
  },
  {
    nombre: 'Cerramientos y cortinas de cristal',
    texto: 'Convertimos la terraza en una habitación más sin perder las vistas. Perfilería de aluminio, paños correderos o cortinas de cristal que se recogen.',
    fotos: [
      ['cerramiento-vistas-mar', 'Terraza cerrada con aluminio blanco y grandes cristales mirando al mar'],
      ['cortina-cristal-terraza-mar', 'Terraza con cortina de cristal y techo blanco frente al mar'],
      ['cerramiento-galeria', 'Galería cerrada con ventanas y puerta de aluminio blanco'],
    ],
  },
  {
    nombre: 'Pérgolas',
    texto: 'Pérgolas de lamas orientables y estructuras de aluminio para terrazas y áticos, con luz LED integrada si la quieres.',
    fotos: [
      ['pergola-bioclimatica', 'Pérgola de lamas blancas con luz LED sobre una terraza de barro'],
      ['pergola-led', 'Pérgola de lamas iluminada en azul al anochecer'],
      ['pergola-blanca', 'Pérgola blanca de lamas cubriendo una terraza amplia'],
    ],
  },
  {
    nombre: 'Toldos',
    texto: 'Toldos de brazo, verticales y de punto recto para balcones y terrazas, con la lona que elijas.',
    fotos: [
      ['toldo-rayas', 'Toldo de rayas amarillas y grises extendido sobre un balcón'],
      ['toldo-vertical-azul', 'Toldo vertical azul en un balcón con barandilla blanca'],
      ['toldo-naranja', 'Toldo naranja visto desde abajo con el cielo de fondo'],
    ],
  },
  {
    nombre: 'Persianas y mosquiteras',
    texto: 'Persianas de aluminio manuales o motorizadas, persianas de garaje y mosquiteras enrollables o correderas.',
    fotos: [
      ['persiana-blanca', 'Persiana enrollable blanca sobre una ventana corredera'],
      ['persiana-garaje', 'Persiana enrollable de garaje en gris antracita'],
      ['persiana-motorizada', 'Ventana con persiana motorizada y pulsador de pared'],
    ],
  },
  {
    nombre: 'Puertas de entrada',
    texto: 'Puertas de calle en aluminio, lisas o con arco, con tirador de barra y buenos cierres.',
    fotos: [
      ['puerta-entrada-arco', 'Puerta de entrada antracita de dos hojas con forma de arco'],
      ['puerta-entrada-antracita', 'Puerta de entrada lisa en antracita con tirador vertical'],
      ['puerta-entrada-doble', 'Puerta doble de aluminio negro bajo un arco de piedra'],
    ],
  },
  {
    nombre: 'Puertas de patio y vallas',
    texto: 'Puertas correderas y peatonales, vallas y cierres de lamas para patios, jardines y accesos.',
    fotos: [
      ['puerta-patio-lamas', 'Puerta corredera de lamas verde oscuro en la entrada de una casa'],
      ['puerta-peatonal-lamas', 'Puerta peatonal de lamas antracita con tirador de barra'],
      ['valla-lamas', 'Valla de lamas de aluminio a lo largo de un pasillo exterior'],
    ],
  },
  {
    nombre: 'Mamparas de baño',
    texto: 'Mamparas de ducha a medida: correderas, abatibles o angulares, con perfil negro o cromado.',
    fotos: [
      ['mampara-negra', 'Mampara de ducha de cristal con perfil negro en un baño de tonos claros'],
      ['mampara-corredera', 'Mampara corredera de perfil negro con grifería negra'],
      ['mampara-angular', 'Mampara angular con cristal serigrafiado'],
    ],
  },
  {
    nombre: 'Rejas y ballestas',
    texto: 'Ballestas extensibles y rejas para proteger puertas y ventanas sin renunciar a la luz.',
    fotos: [
      ['ballesta-blanca', 'Ballesta extensible blanca cerrando una puerta de terraza'],
      ['ballesta-corredera', 'Ballesta extensible detrás de una puerta corredera'],
    ],
  },
]

export const equipo = [
  ['equipo-instalando', 'Instalador de Innovaluminis ajustando una mampara junto a una escalera'],
  ['equipo-pergola', 'Instalador montando la estructura de una pérgola en un patio'],
  ['furgoneta-fachada', 'Furgoneta de Innovaluminis aparcada frente a un edificio con toldos y barandillas nuevas'],
  ['equipo-mampara', 'Instalador fijando una mampara en un baño'],
  ['equipo-rotulo', 'Colocando el rótulo de Innovaluminis en el local'],
  ['equipo-persiana', 'Instalador trabajando en una persiana desde el interior'],
]

/** Reseñas públicas de Google (extractos literales, nombre abreviado). */
export const resenas = [
  {
    nombre: 'Daniel F.',
    cuando: 'Reseña en Google, 2026',
    texto:
      'Un trabajo muy profesional, empezando por el trato, el asesoramiento, dando opciones y explicando todo de manera muy clara. La instalación perfecta, estamos muy contentos.',
  },
  {
    nombre: 'Isabel L.',
    cuando: 'Reseña en Google, 2026',
    texto:
      'He vuelto a confiar en Isaac, sé que no me falla. Colocaron todas las persianas y mosquiteras del piso, han quedado perfectas. Son grandes profesionales, tienen buenos materiales y precio razonable.',
  },
  {
    nombre: 'María Rosa P.',
    cuando: 'Reseña en Google, 2026',
    texto:
      'El Sr. Isaac llegó muy puntual a su cita a casa a tomar medidas de los toldos que quería poner. Calidad de toldos buenísima y el trato muy bueno.',
  },
]

/** Temas que Google detecta en las reseñas y en cuántas aparecen. */
export const temas = [
  ['persiana', 17],
  ['materiales', 16],
  ['eficiente', 16],
  ['rapidez', 12],
  ['puerta', 8],
  ['mosquiteras', 7],
  ['puntual', 6],
  ['montaje', 6],
  ['instalación', 5],
  ['PVC', 5],
]

export const frasesDestacadas = [
  'Rapidez, profesionalidad, serios, buena relación calidad precio.',
  'Buenos profesionales, puntuales y limpios.',
  'Hora del montaje, puntualidad exacta otra vez.',
]
