/**
 * Formatea una hora interna ("HH:MM", 24h) para mostrarla/enviarla al cliente:
 * antes de las 12:00 → 12 horas con "AM" (sin cero a la izquierda en la hora);
 * desde las 12:00 → 24 horas con "Hrs". Los minutos siempre van con dos dígitos.
 * No toca el valor interno: solo el texto que se muestra/envía.
 */
export function formatHoraReserva(hora: string): string {
  const [hStr, mStr = '00'] = hora.split(':');
  const h = Number(hStr);
  const m = mStr.padStart(2, '0');
  if (h < 12) return `${h}:${m} AM`;
  return `${String(h).padStart(2, '0')}:${m} Hrs`;
}
