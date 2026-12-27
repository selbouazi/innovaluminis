# Innovaluminis

Web de Isaac Innovaluminis, carpintería de aluminio y PVC en Cubelles (Barcelona).

Empieza con un recorrido corto en 3D (ventana, persiana con motor y terraza) y sigue con un formulario que prepara la petición de presupuesto y la abre en WhatsApp. Debajo están los trabajos con fotos reales de obras, cómo se trabaja, las reseñas de Google y el contacto con horario y mapa.

## Tecnologías

- React + Vite
- Tailwind CSS v4
- Three.js con React Three Fiber y Drei
- GSAP ScrollTrigger

## Arrancar

```bash
npm install
npm run dev
```

Para generar la versión de producción:

```bash
npm run build
```

## Antes de publicarla

Ahora es una versión de muestra y no sale en los buscadores. Cuando el cliente la apruebe:

1. Rellenar `nif`, `email` y `registro` en `src/data.js`.
2. Cambiar `innovaluminis.vercel.app` por el dominio definitivo en `index.html` y `public/sitemap.xml`.
3. Quitar la etiqueta `noindex` de `index.html`.
4. Añadir la línea `Sitemap:` en `public/robots.txt`.
