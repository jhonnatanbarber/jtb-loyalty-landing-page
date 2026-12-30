export interface Promotion {
  name: string;
  /** Precio en soles (S/). */
  price: number;
  /** Lo que incluye el paquete. */
  includes: string[];
  /** Resalta visualmente el paquete. */
  featured?: boolean;
}

// Fuente: carta física de promociones.
export const promotions: Promotion[] = [
  {
    name: 'Básic Pro',
    price: 25,
    includes: ['Lavado', 'Asesoría', 'Corte', 'Peinado'],
  },
  {
    name: 'The Barber Premium',
    price: 45,
    includes: [
      'Lavado',
      'Asesoría',
      'Corte',
      'Styling (peinado con producto)',
      'Diseño de cejas',
      'Masaje relajante',
      'Bebida (gaseosa o agua)',
    ],
  },
  {
    name: 'The Barber VIP',
    price: 80,
    featured: true,
    includes: [
      'Todo lo Premium',
      'Tratamiento con productos premium',
      'Uso de vaporizador facial',
      'Limpieza profunda (exfoliante, mascarilla y tónico para el cuidado de la piel)',
    ],
  },
];
