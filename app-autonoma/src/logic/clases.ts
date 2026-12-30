import type { Clase } from './tipos';

const PALABRAS_POR_MINUTO = 200;

/**
 * Duración que se anuncia de una clase. Con video, la del video. Sin video, lo que toma leer el texto que la clase
 * tiene hoy: `minutos` es la duración prevista de la grabación y prometía 8 a 12 minutos por unas pocas líneas.
 */
export function duracionClase(c: Clase): string {
  if (c.videoUrl) return `${c.minutos} min`;
  const palabras = [c.resumen, ...c.puntos].join(' ').split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(palabras / PALABRAS_POR_MINUTO))} min de lectura`;
}
