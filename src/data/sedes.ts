import type { ImageMetadata } from 'astro';
import { whatsappUrl } from './contact';
import { OPEN_HOUR, CLOSE_HOUR } from './booking';
import type { SedeCode } from './team';

export interface SedePhoto {
  img: ImageMetadata;
  alt: string;
}

export interface Sede {
  id: SedeCode;
  /** Carpeta en src/assets/sedes/ y valor de los data-attribute del DOM. */
  slug: string;
  eyebrow?: string;
  nombre: string;
  direccion: string[];
  /** Versión corta de la dirección (2 líneas), para el footer. */
  direccionCorta: string[];
  referencia?: string;
  horario: string;
  mapsQuery: string;
  mapEmbedUrl: string;
  mapsDirUrl: string;
  whatsapp: string;
  cover?: SedePhoto;
  /** Portada primero, luego el resto (para miniaturas y el lightbox). */
  photos: SedePhoto[];
}

const formatHour = (h: number): string => {
  const period = h < 12 ? 'a. m.' : 'p. m.';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:00 ${period}`;
};
/** Mismo horario de atención que usa el formulario de reserva (OPEN_HOUR/CLOSE_HOUR). */
const horario = `${formatHour(OPEN_HOUR)} – ${formatHour(CLOSE_HOUR)}`;

const mapEmbedUrl = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
const mapsDirUrl = (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;

const photoModules = import.meta.glob<{ default: ImageMetadata }>('../assets/sedes/*/*.{jpg,jpeg,png,webp}', {
  eager: true,
});

function loadPhotos(slug: string): { img: ImageMetadata }[] {
  return Object.entries(photoModules)
    .filter(([path]) => path.includes(`/sedes/${slug}/`))
    .sort(([a], [b]) => {
      const an = a.split('/').pop() ?? '';
      const bn = b.split('/').pop() ?? '';
      const aCover = /fachada/i.test(an);
      const bCover = /fachada/i.test(bn);
      if (aCover !== bCover) return aCover ? -1 : 1;
      return an.localeCompare(bn, 'es');
    })
    .map(([, mod]) => ({ img: mod.default }));
}

interface SedeInput {
  id: SedeCode;
  slug: string;
  eyebrow?: string;
  nombre: string;
  direccion: string[];
  direccionCorta: string[];
  referencia?: string;
  mapsQuery: string;
}

const sedeInputs: SedeInput[] = [
  {
    id: 'Pinar',
    slug: 'pinar',
    eyebrow: 'Sede principal',
    nombre: 'Sede Pinar',
    direccion: ['Los Pinos 1449', 'Comas 15316', 'Lima, Perú'],
    direccionCorta: ['Los Pinos 1449', 'Comas, Lima'],
    mapsQuery: 'Los Pinos 1449, Comas 15316, Lima, Perú',
  },
  {
    id: 'Alamo',
    slug: 'alamo',
    nombre: 'Sede Álamo',
    direccion: ['Av. Collique 237', 'Comas 15314', 'Lima, Perú'],
    direccionCorta: ['Av. Collique 237', 'Comas, Lima'],
    mapsQuery: 'Av. Collique 237, Comas 15314, Lima, Perú',
  },
];

export const sedes: Sede[] = sedeInputs.map((s) => {
  const raw = loadPhotos(s.slug);
  const photos: SedePhoto[] = raw.map((p, i) => ({
    img: p.img,
    alt: `${s.nombre}, foto ${i + 1} de ${raw.length}`,
  }));

  return {
    id: s.id,
    slug: s.slug,
    eyebrow: s.eyebrow,
    nombre: s.nombre,
    direccion: s.direccion,
    direccionCorta: s.direccionCorta,
    referencia: s.referencia,
    horario,
    mapsQuery: s.mapsQuery,
    mapEmbedUrl: mapEmbedUrl(s.mapsQuery),
    mapsDirUrl: mapsDirUrl(s.mapsQuery),
    whatsapp: whatsappUrl(`Hola, quiero reservar una cita en la ${s.nombre}`),
    cover: photos[0],
    photos,
  };
});

export const getSede = (id: SedeCode): Sede | undefined => sedes.find((s) => s.id === id);
