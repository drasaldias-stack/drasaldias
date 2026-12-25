// Avance dentro de una sesión de ejercicio: a qué ejercicio pasar después de marcar uno como hecho.

/**
 * Índice del siguiente ejercicio pendiente después de `desde`; si no queda ninguno más adelante, el primero
 * pendiente de la vuelta (uno que se haya saltado); null si ya están todos hechos.
 */
export function siguientePendiente(hechos: readonly boolean[], desde: number): number | null {
  for (let i = desde + 1; i < hechos.length; i++) if (!hechos[i]) return i;
  for (let i = 0; i < hechos.length && i <= desde; i++) if (!hechos[i]) return i;
  return null;
}

/** Lo marcado en una sesión en curso, para retomarla si el teléfono recarga la página o la persona sale un momento. */
export type ProgresoSesion = {
  /** `${semana}-${sesión}`, la misma clave con que se marca la sesión terminada. */
  clave: string;
  /** Día (AAAA-MM-DD) en que se marcó: al día siguiente la sesión parte de cero. */
  fecha: string;
  vuelta: number;
  /** Ejercicios hechos, con clave `${vuelta}-${posición}`. */
  hechos: Record<string, boolean>;
};

/** Valida lo guardado; null si no sirve, es de otra sesión o es de otro día. */
export function leerProgreso(crudo: unknown, clave: string, fecha: string): ProgresoSesion | null {
  if (typeof crudo !== 'object' || crudo === null) return null;
  const p = crudo as Partial<ProgresoSesion>;
  if (p.clave !== clave || p.fecha !== fecha || !Number.isInteger(p.vuelta) || (p.vuelta as number) < 1) return null;
  if (typeof p.hechos !== 'object' || p.hechos === null) return null;
  const hechos = Object.fromEntries(Object.entries(p.hechos).filter(([k, v]) => /^\d+-\d+$/.test(k) && v === true));
  return { clave, fecha, vuelta: p.vuelta as number, hechos };
}
