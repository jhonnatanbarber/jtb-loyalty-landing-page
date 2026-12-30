import { getTeam } from '@/data/team';
import { categories, formatPrice } from '@/data/services';
import { promotions } from '@/data/promotions';
import { WHATSAPP_NUMBER } from '@/data/contact';
import { formatHoraReserva } from '@/utils/time';

// ---------------------------------------------------------------------------
// API de disponibilidad (por crear)
//
// Cuando la API exista, pega su URL aquí. El formulario hará:
//
//   GET {AVAILABILITY_API}?barber=<id>&date=YYYY-MM-DD
//
// y espera las citas YA TOMADAS de ese barbero ese día, como rangos de tiempo:
//
//   { "busy": [ { "start": "10:00", "end": "10:30" }, { "start": "14:00", "end": "15:00" } ] }
//
// - <id> es el "id" de cada barbero en la lista `barbers` (ver más abajo).
// - Horas en formato "HH:MM", en el horario de la barbería.
// - También se acepta la forma simple { "busy": ["10:00", "14:30"] }: cada hora
//   se toma como una cita de SLOT_MINUTES.
// - Si la URL está vacía o la API falla, se usa una disponibilidad SIMULADA.
// ---------------------------------------------------------------------------
export const AVAILABILITY_API = ''; // TODO: URL de tu API

/**
 * Horario de atención: fuente única para toda la web (selector de horas de la
 * reserva, "horario" de las sedes, etc.). Mismo horario completo para los dos
 * locales y los siete barberos: no hay turnos ni cierres distintos por sede o
 * por persona.
 */
export const BUSINESS_HOURS = { open: '10:00', close: '21:00', slotMinutes: 30 } as const;
export const OPEN_HOUR = Number(BUSINESS_HOURS.open.slice(0, 2));
export const CLOSE_HOUR = Number(BUSINESS_HOURS.close.slice(0, 2));
/** Cada cuántos minutos se ofrece una hora de inicio (30 = 10:00, 10:30, 11:00…). */
export const SLOT_MINUTES: number = BUSINESS_HOURS.slotMinutes;
export const DAYS_AHEAD = 14;

const formatHour12 = (hhmm: string): string => {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const period = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
};

/** "10:00 AM – 9:00 PM": texto para mostrar el horario de atención en toda la web. */
export const BUSINESS_HOURS_LABEL = `${formatHour12(BUSINESS_HOURS.open)} – ${formatHour12(BUSINESS_HOURS.close)}`;

// TODO: duración real de cada servicio, en minutos (valores de EJEMPLO).
export const DEFAULT_MINUTES = 30;
export const SERVICE_MINUTES: Record<string, number> = {
  Corte: 30,
  'Facial premium': 60,
  'Barba simple': 30,
  'Barba completa': 30,
  'Diseño de cejas': 30,
  'Kiss express': 30,
  'Polvo texturizador': 30,
  'Masaje relajante': 30,
  'Lavado capilar': 30,
  Styling: 30,
  'Básic Pro': 60,
  'The Barber Premium': 90,
  'The Barber VIP': 120,
};

/** Minutos que dura un servicio (por defecto, un corte). */
export const serviceMinutes = (name?: string): number => (name && SERVICE_MINUTES[name]) || DEFAULT_MINUTES;

export const formatDuration = (min: number): string => {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};

export interface Barber {
  id: string;
  name: string;
  role: string;
}

/** El "id" coincide con el nombre de archivo (sin extensión) en src/assets/team/. */
export const barbers: Barber[] = getTeam().map((m) => ({ id: m.id, name: m.name, role: m.role }));

const pad = (n: number) => String(n).padStart(2, '0');

export const toMinutes = (t: string): number => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
export const fromMinutes = (m: number): string => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

/** Horas de inicio ofrecidas durante el día. */
export const allSlots = (): string[] => {
  const out: string[] = [];
  for (let m = OPEN_HOUR * 60; m < CLOSE_HOUR * 60; m += SLOT_MINUTES) out.push(fromMinutes(m));
  return out;
};

/** Fecha local en formato YYYY-MM-DD. */
export const toISODate = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseISODate = (iso: string): Date => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const formatDateEs = (iso: string): string =>
  parseISODate(iso).toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });

// --- Disponibilidad ---------------------------------------------------------
/** Cita ya tomada, en minutos desde las 00:00. */
export interface BusyRange {
  start: number;
  end: number;
}

/**
 * ¿Se puede empezar a las `time` un servicio de `duration` minutos? Todos los
 * horarios de atención (10:00 a 20:30) se pueden reservar con cualquier
 * servicio: la duración elegida nunca bloquea un turno por sí sola, solo se
 * usa para no cruzarse con citas ya tomadas (cuando exista la API real).
 */
export const isSlotFree = (time: string, duration: number, busy: BusyRange[]): boolean => {
  const start = toMinutes(time);
  const end = start + duration;
  return busy.every((b) => end <= b.start || start >= b.end);
};

// --- Disponibilidad real (preparada para la API) -----------------------------
/** Un horario de inicio y si está libre para ese barbero, esa sede y esa fecha. */
export interface Slot {
  time: string;
  free: boolean;
}

type ApiBusy = string | { start: string; end: string };

/**
 * Disponibilidad de horarios de un barbero, en una sede, en una fecha.
 *
 * Hoy no existe AVAILABILITY_API, así que devuelve todos los horarios LIBRES
 * (no hay ocupados de ejemplo). Cuando la API exista, esta es la ÚNICA función
 * que hay que tocar: debe seguir devolviendo un Slot por cada hora de
 * allSlots(), con `free` según las citas ya tomadas que traiga la API.
 */
export async function getAvailability(sede: string, barber: string, date: string): Promise<Slot[]> {
  if (AVAILABILITY_API) {
    try {
      const res = await fetch(
        `${AVAILABILITY_API}?sede=${encodeURIComponent(sede)}&barber=${encodeURIComponent(barber)}&date=${encodeURIComponent(date)}`
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.busy)) {
          const busy: BusyRange[] = (data.busy as ApiBusy[]).map((b) =>
            typeof b === 'string'
              ? { start: toMinutes(b), end: toMinutes(b) + SLOT_MINUTES }
              : { start: toMinutes(b.start), end: toMinutes(b.end) }
          );
          return allSlots().map((time) => ({ time, free: isSlotFree(time, SLOT_MINUTES, busy) }));
        }
      }
    } catch {
      // Si la API falla, se cae a "todo libre".
    }
  }
  return allSlots().map((time) => ({ time, free: true }));
}

// --- Servicios para elegir (combobox del paso de fecha/datos) ---------------
export interface ServiceOption {
  name: string;
  /** "S/ 25", "Desde S/ 80", "Cortesía"… según formatPrice/el precio del paquete. */
  price?: string;
  minutes: number;
}

export interface ServiceOptionGroup {
  group: string;
  items: ServiceOption[];
}

export const serviceOptions = (): ServiceOptionGroup[] => [
  {
    group: 'Promociones',
    items: promotions.map((p) => ({ name: p.name, price: `S/ ${p.price}`, minutes: serviceMinutes(p.name) })),
  },
  {
    group: 'Servicios',
    items: (categories.find((c) => c.id === 'servicios')?.items ?? []).map((i) => ({
      name: i.name,
      price: formatPrice(i) || undefined,
      minutes: serviceMinutes(i.name),
    })),
  },
];

// --- Mensaje de WhatsApp -----------------------------------------------------
export interface BookingData {
  sede: string;
  barber: string;
  date: string;
  time: string;
  /** Minutos que dura el servicio elegido. */
  minutes: number;
  service?: string;
  name: string;
  phone: string;
}

export const buildMessage = (d: BookingData): string =>
  [
    `Hola, soy *${d.name}* y quiero agendar mi cita en Jhonnatan The Barber. Estos son los datos de mi reserva:`,
    '',
    `*Sede:* ${d.sede}`,
    `*Barbero:* ${d.barber}`,
    `*Fecha:* ${formatDateEs(d.date)}`,
    `*Hora:* ${formatHoraReserva(d.time)}`,
    `*Servicio:* ${d.service || 'Lo decido en la barbería'}`,
    `*Mi teléfono:* ${d.phone}`,
    '',
    'Quedo atento a su confirmación. ¡Gracias!',
  ].join('\n');

export const bookingUrl = (text: string): string => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

// ---------------------------------------------------------------------------
// API para ENVIAR la reserva (por crear)
//
// El cliente NO ve WhatsApp: al enviar, la página hace
//
//   POST {BOOKING_API}   (Content-Type: application/json)
//
// con este cuerpo:
//
//   {
//     "barber":  { "id": "jhonnatan", "name": "Jhonnatan" },
//     "date":    "2026-11-13",          // YYYY-MM-DD
//     "time":    "17:00",               // hora de inicio
//     "minutes": 30,                    // duración que se reserva
//     "service": "The Barber VIP",      // puede venir vacío
//     "name":    "Nombre del cliente",
//     "phone":   "9XXXXXXXX",
//     "message": "*Reserva de cita* ..." // texto ya armado, listo para reenviar
//   }
//
// Tu API debe guardar la cita y avisar al dueño (WhatsApp Business API, Twilio,
// etc.) al número 902424399. Debe responder 2xx si todo salió bien.
//
// Mientras BOOKING_API esté vacío, se usa el plan B: se abre WhatsApp con el
// mensaje listo hacia el número del dueño (el cliente debe pulsar "Enviar").
// ---------------------------------------------------------------------------
export const BOOKING_API = ''; // TODO: URL de tu API

export interface BookingPayload extends BookingData {
  barberId: string;
}

/** Envía la reserva a la API. Devuelve true si se registró correctamente. */
export async function submitBooking(d: BookingPayload): Promise<boolean> {
  try {
    const res = await fetch(BOOKING_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sede: d.sede,
        barber: { id: d.barberId, name: d.barber },
        date: d.date,
        time: d.time,
        minutes: d.minutes,
        service: d.service ?? '',
        name: d.name,
        phone: d.phone,
        message: buildMessage(d),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Aviso automático al dueño por WhatsApp, SIN servidor propio (CallMeBot)
//
// 1. Desde el WhatsApp del dueño (902424399), envía el mensaje
//      I allow callmebot to send me messages
//    al número de CallMeBot que indica https://www.callmebot.com/blog/free-api-whatsapp-messages/
// 2. CallMeBot responde con una "apikey". Pégala aquí abajo.
//
// Con la apikey, al reservar, la página envía el mensaje al WhatsApp del dueño
// y el cliente solo ve la confirmación. Limitaciones: es un servicio gratuito no
// oficial de WhatsApp y su respuesta no se puede leer desde el navegador, así que
// no se puede confirmar que el mensaje llegó.
// ---------------------------------------------------------------------------
export const CALLMEBOT_APIKEY = ''; // TODO: apikey que te da CallMeBot

/** Envía el mensaje al WhatsApp del dueño. true = se despachó (no garantiza entrega). */
export async function sendViaCallMeBot(text: string): Promise<boolean> {
  try {
    const url = `https://api.callmebot.com/whatsapp.php?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(
      text
    )}&apikey=${encodeURIComponent(CALLMEBOT_APIKEY)}`;
    await fetch(url, { mode: 'no-cors' });
    return true;
  } catch {
    return false;
  }
}
