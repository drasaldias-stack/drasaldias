// Lectura de los números que la persona escribe, con las costumbres de Chile: coma decimal y punto de miles.

/** Número con coma o punto decimal («78,5»); null si está vacío o no es un número. */
export function leerDecimal(t: string): number | null {
  const limpio = t.trim().replace(',', '.');
  if (limpio === '') return null;
  const n = Number(limpio);
  return Number.isFinite(n) ? n : null;
}

/** Cantidad que puede llevar separador de miles («1.500» son mil quinientos, no uno y medio) y decimales («1.500,5»). */
export function leerConMiles(t: string): number | null {
  const limpio = t.trim();
  const partes = /^(\d{1,3}(?:[.\s]\d{3})+),(\d+)$/.exec(limpio);
  if (partes) return Number(`${partes[1].replace(/\D/g, '')}.${partes[2]}`);
  return /^\d{1,3}([.,\s]\d{3})+$/.test(limpio) ? Number(limpio.replace(/\D/g, '')) : leerDecimal(limpio);
}

/** Talla en centímetros; si se escribe en metros («1,65»), la convierte. */
export function leerTallaCm(t: string): number | null {
  const n = leerDecimal(t);
  return n !== null && n >= 1 && n < 3 ? Math.round(n * 1000) / 10 : n;
}
