import type { ImageMetadata } from 'astro';

/**
 * Convención de archivos en src/assets/team/ (fuente de verdad del equipo):
 *   Nombre_Sede_Sede1[_Sede2].jpeg
 * Ejemplos: Carlos_Sede_Pinar.jpeg · Jhonnatan_Sede_Pinar_Alamo.jpeg
 * El id único es el nombre de archivo sin extensión (así "Sebastian_Sede_Alamo"
 * y "Sebastian_Sede_Pinar" no chocan aunque compartan nombre visible).
 * Agregar personal = subir una foto con el nombre correcto; el cargo se ajusta
 * abajo en `overrides` solo si no es el valor por defecto ("Barbero"). Se
 * muestran siempre en orden alfabético por nombre: nadie encabeza la lista.
 */

export type SedeCode = 'Pinar' | 'Alamo';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  sedes: SedeCode[];
  photo: ImageMetadata;
  alt: string;
}

const SEDE_LABELS: Record<SedeCode, string> = {
  Pinar: 'Pinar',
  Alamo: 'Álamo',
};

interface Override {
  role?: string;
}

const overrides: Record<string, Override> = {
  Jhonnatan_Sede_Pinar_Alamo: { role: 'Master Barber' },
};

export const sedeFilters: { id: 'todos' | SedeCode; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'Pinar', label: 'Sede Pinar' },
  { id: 'Alamo', label: 'Sede Álamo' },
];

export function sedeLabel(sedes: SedeCode[]): string {
  return sedes.map((s) => SEDE_LABELS[s] ?? s).join(' · ');
}

/**
 * Ancho de tarjeta (2/3/4 por fila) y gap de la grilla de equipo. Se
 * comparten entre la sección "Nosotros" y el paso 2 de la reserva para que
 * las tarjetas de barbero nunca se desfasen entre una pantalla y otra.
 */
export const TEAM_CARD_BASIS =
  'shrink-0 grow-0 basis-[calc((100%-16px)/2)] sm:basis-[calc((100%-48px)/3)] lg:basis-[calc((100%-96px)/4)]';
export const TEAM_GRID_GAP = 'gap-x-[16px] gap-y-[20px] sm:gap-x-[24px] sm:gap-y-[28px] lg:gap-x-[32px] lg:gap-y-[40px]';

const photoModules = import.meta.glob<{ default: ImageMetadata }>('../assets/team/*.{jpeg,jpg,png,webp}', {
  eager: true,
});

function getTeam(): TeamMember[] {
  const members: TeamMember[] = Object.entries(photoModules).map(([path, mod]) => {
    const id = path.split('/').pop()!.replace(/\.[^.]+$/, '');
    const segments = id.split('_');
    const sedeIdx = segments.indexOf('Sede');
    const name = segments.slice(0, sedeIdx === -1 ? 1 : sedeIdx).join(' ');
    const sedes = (sedeIdx === -1 ? [] : segments.slice(sedeIdx + 1)) as SedeCode[];
    const override = overrides[id] ?? {};
    const role = override.role ?? 'Barbero';

    return {
      id,
      name,
      role,
      sedes,
      photo: mod.default,
      alt: `${name}, ${role} de Jhonnatan The Barber, sede ${sedeLabel(sedes)}`,
    };
  });

  members.sort((a, b) => a.name.localeCompare(b.name, 'es'));

  return members;
}

export { getTeam };
