export interface ServiceItem {
  name: string;
  /** Aclaración corta, ej. "(peinado con producto)". */
  note?: string;
  /** Precio en soles (S/). Omitir si es cortesía. */
  price?: number;
  /** "Desde S/ xx". */
  from?: boolean;
  /** Texto en lugar del precio, ej. "Cortesía". */
  label?: string;
}

export interface ServiceCategory {
  id: string;
  title: string;
  subtitle?: string;
  items: ServiceItem[];
}

// Fuente: carta física de la barbería.
export const categories: ServiceCategory[] = [
  {
    id: 'servicios',
    title: 'Nuestros servicios',
    items: [
      { name: 'Corte', price: 25 },
      { name: 'Facial premium', price: 50 },
      { name: 'Barba simple', price: 10 },
      { name: 'Barba completa', price: 15 },
      { name: 'Diseño de cejas', price: 5 },
      { name: 'Masaje relajante', price: 10 },
      { name: 'Lavado capilar', price: 5 },
      { name: 'Styling', note: 'peinado con producto', price: 5 },
    ],
  },
  {
    id: 'colorimetria',
    title: 'Permanente y colorimetría',
    items: [
      { name: 'Ondulación semi-ondulación', price: 80, from: true },
      { name: 'Tinte & mechas', price: 100, from: true },
      { name: 'Alisado', price: 70, from: true },
    ],
  },
  {
    id: 'kids',
    title: 'Kids Barbers',
    subtitle: 'Zona Kids · by Jhonnatan',
    items: [
      { name: 'Cortes de niños', price: 25 },
      { name: 'Mi primer corte', note: 'con mechoncito de cabello y diploma de honor', price: 40 },
    ],
  },
];

export const formatPrice = (item: ServiceItem): string => {
  if (item.label) return item.label;
  if (item.price === undefined) return '';
  return `${item.from ? 'Desde ' : ''}S/ ${item.price}`;
};
