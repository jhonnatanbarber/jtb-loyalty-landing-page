import { toBlob } from 'html-to-image';
import type { Sede } from '@/data/sedes';

export interface ReceiptMeta {
  sede: Sede | null;
  /** Fecha ISO (YYYY-MM-DD) de la cita. */
  date: string;
  /** Hora interna ("HH:MM", 24h) de la cita. */
  time: string;
  /** Código corto de referencia (p. ej. "JTB-1234"). */
  code: string;
}

/** Ancho fijo del clon exportado: con pixelRatio 2 arroja ~1080px de imagen final. */
const EXPORT_WIDTH = 540;
/** Mismo valor que --color-night en src/styles/global.css. */
const NIGHT = '#080808';

async function toDataUrl(src: string): Promise<string> {
  const res = await fetch(src);
  const blob = await res.blob();
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Espera a que cada <img> del nodo termine de decodificar (o falle) antes de rasterizar. */
async function waitForImages(root: HTMLElement): Promise<void> {
  const imgs = Array.from(root.querySelectorAll('img'));
  await Promise.all(
    imgs.map(async (img) => {
      if (!img.src) return;
      try {
        // Las fotos de <Image /> de Astro son del mismo origen; si alguna no lo fuera,
        // decode() seguiría funcionando porque el <img> ya tiene los bytes en caché,
        // pero por si acaso se resuelve a dataURL antes para que html-to-image no la pierda.
        if (new URL(img.src, location.href).origin !== location.origin) {
          img.src = await toDataUrl(img.src);
        }
        await img.decode();
      } catch {
        // Si una imagen falla, se exporta igual sin bloquear el resto del comprobante.
      }
    })
  );
}

export function receiptFilename(meta: Pick<ReceiptMeta, 'sede' | 'date' | 'time'>): string {
  const slug = meta.sede?.slug ?? 'sede';
  const hhmm = meta.time.replace(':', '');
  return `reserva-jtb-${slug}-${meta.date}-${hhmm}.png`;
}

/**
 * Clona la tarjeta "Resumen de tu reserva", le agrega (solo en la imagen) el logo
 * arriba y la dirección de la sede + código de reserva abajo, y la rasteriza.
 * Devuelve null si algo falla, sin lanzar (el que llama decide qué mostrar).
 */
export async function buildReceiptBlob(cardEl: HTMLElement, logoSrc: string, meta: ReceiptMeta): Promise<Blob | null> {
  const wrapper = document.createElement('div');
  wrapper.setAttribute('aria-hidden', 'true');
  // Fuera de pantalla pero NUNCA display:none: con eso html-to-image no podría medirlo.
  wrapper.style.position = 'fixed';
  wrapper.style.top = '0';
  wrapper.style.left = '-99999px';
  wrapper.style.width = `${EXPORT_WIDTH}px`;
  wrapper.style.background = NIGHT;
  wrapper.style.padding = '28px 24px';

  const logo = document.createElement('img');
  logo.src = logoSrc;
  logo.alt = '';
  logo.style.display = 'block';
  logo.style.height = '32px';
  logo.style.width = 'auto';
  logo.style.margin = '0 auto 20px';

  const clone = cardEl.cloneNode(true) as HTMLElement;
  clone.removeAttribute('data-receipt-card');
  clone.querySelectorAll('[data-export-ignore]').forEach((n) => n.remove());

  const footer = document.createElement('div');
  footer.className = 'mt-4 text-center text-sm text-cream/60 sm:text-base';
  const direccion = meta.sede?.direccionCorta.join(' · ') ?? '';
  footer.innerHTML = [direccion, meta.code].filter(Boolean).map((line) => `<p>${line}</p>`).join('');

  wrapper.appendChild(logo);
  wrapper.appendChild(clone);
  wrapper.appendChild(footer);
  document.body.appendChild(wrapper);

  try {
    await document.fonts.ready;
    await waitForImages(wrapper);
    return await toBlob(wrapper, {
      pixelRatio: 2,
      backgroundColor: NIGHT,
      width: EXPORT_WIDTH,
    });
  } catch {
    return null;
  } finally {
    wrapper.remove();
  }
}
