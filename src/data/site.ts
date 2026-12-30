export interface NavLink {
  /** Debe coincidir con el id de la sección (para IntersectionObserver y #ancla). */
  id: string;
  label: string;
  href: string;
}

/** Fuente única de enlaces del menú: escritorio y móvil muestran siempre lo mismo. */
export const navLinks: NavLink[] = [
  { id: 'promociones', label: 'Promociones', href: '#promociones' },
  { id: 'fidelizacion', label: 'Beneficios', href: '#fidelizacion' },
  { id: 'galeria', label: 'Galería', href: '#galeria' },
  { id: 'nosotros', label: 'Nosotros', href: '#nosotros' },
  { id: 'ubicacion', label: 'Ubicación', href: '#ubicacion' },
];
