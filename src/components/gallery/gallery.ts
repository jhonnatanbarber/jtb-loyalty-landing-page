import type { ImageMetadata } from 'astro';
import fachada from '@/assets/gallery/fachada.jpg';
import interior from '@/assets/gallery/interior.jpg';

/** Tamaño de celda en el collage. Controla el span en la grilla (ver GalleryCollage.astro). */
export type CellSize = 'feature' | 'tall' | 'wide' | 'square';

export interface GalleryPhoto {
  img: ImageMetadata;
  /** Zoom + punto focal: mismo encuadre que usaba el carrusel. */
  zoom: number;
  origin: string;
  title: string;
  subtitle: string;
  alt: string;
  size: CellSize;
  /** Rotación sutil del toque "álbum", en grados. Solo 2-3 fotos deben tenerla. */
  tilt?: number;
}

// El orden importa: con grid-auto-flow: dense, esta secuencia de tamaños
// (feature, wide, wide, tall, tall, tall, tall) llena la grilla de 4
// columnas en escritorio sin huecos. Para agregar fotos nuevas, respeta ese
// patrón o verifica visualmente que no queden huecos.
export const galleryPhotos: GalleryPhoto[] = [
  {
    img: fachada,
    zoom: 1,
    origin: '50% 50%',
    title: 'La fachada',
    subtitle: 'Jhonnatan The Barber · Desde 2015',
    alt: 'Fachada de Jhonnatan The Barber con su letrero negro y el local iluminado por dentro',
    size: 'feature',
  },
  {
    img: interior,
    zoom: 1,
    origin: '50% 50%',
    title: 'Dentro del local',
    subtitle: 'Barberos atendiendo bajo luces hexagonales',
    alt: 'Interior de la barbería con barberos atendiendo a clientes',
    size: 'wide',
    tilt: -1.2,
  },
  {
    img: interior,
    zoom: 2,
    origin: '48% 44%',
    title: 'Manos a la obra',
    subtitle: 'Profesionales en cada detalle',
    alt: 'Barberos trabajando en el corte de cabello de sus clientes',
    size: 'wide',
  },
  {
    img: interior,
    zoom: 2,
    origin: '72% 14%',
    title: 'Luces hexagonales',
    subtitle: 'Un ambiente moderno y luminoso',
    alt: 'Techo del local con luces LED en forma de hexágonos',
    size: 'tall',
  },
  {
    img: fachada,
    zoom: 1.7,
    origin: '50% 22%',
    title: 'El letrero',
    subtitle: 'Nuestra marca, desde 2015',
    alt: 'Letrero de Jhonnatan The Barber con las letras blancas y la inscripción Since 2015',
    size: 'tall',
    tilt: 1,
  },
  {
    img: interior,
    zoom: 1.9,
    origin: '24% 74%',
    title: 'Sillones dorados',
    subtitle: 'Comodidad y estilo en cada corte',
    alt: 'Sillón de barbero dorado con un cliente siendo atendido',
    size: 'tall',
    tilt: -0.8,
  },
  {
    img: fachada,
    zoom: 2.2,
    origin: '86% 62%',
    title: 'Productos y perfumes',
    subtitle: 'Cuidado personal en el mismo lugar',
    alt: 'Vitrina de productos y perfumes dentro de la barbería',
    size: 'tall',
  },
];
