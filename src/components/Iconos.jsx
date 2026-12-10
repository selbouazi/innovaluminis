/* Iconos propios en SVG, trazo de 1.6 px */
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }

export const Telefono = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden {...p}>
    <path {...base} d="M5 4h3.5l1.6 4-2.2 1.4a11 11 0 0 0 6.7 6.7l1.4-2.2 4 1.6V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
)

export const WhatsApp = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden {...p}>
    <path {...base} d="M4 20l1.3-4A8.5 8.5 0 1 1 8.4 19L4 20Z" />
    <path {...base} d="M9 8.6c0 3.4 3 6.4 6.4 6.4l.9-1.6-2-1-.9.8a4.5 4.5 0 0 1-2.6-2.6l.8-.9-1-2-1.6.9Z" />
  </svg>
)

export const Pin = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden {...p}>
    <path {...base} d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
    <circle {...base} cx="12" cy="10" r="2.3" />
  </svg>
)

export const Estrella = ({ className = '' }) => (
  <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden className={className}>
    <path fill="currentColor" d="m10 1.8 2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.8l-5.1 2.6 1-5.6-4.1-4 5.7-.8L10 1.8Z" />
  </svg>
)

export const Flecha = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden {...p}>
    <path {...base} d="M12 5v14m0 0-5-5m5 5 5-5" />
  </svg>
)
