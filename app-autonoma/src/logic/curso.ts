// Tipos y corrección del curso para pacientes en perimenopausia y menopausia.
// Sin dependencias de React ni de AsyncStorage para poder probarse con Node.

/** Fuente primaria verificada en PubMed. `pmid` y `doi` se comprobaron al redactar el módulo. */
export type FuenteCurso = {
  id: string;
  /** Cita corta: primer autor, año, revista. */
  cita: string;
  titulo: string;
  pmid: string;
  doi: string;
  /** Qué tipo de evidencia es, para que la paciente sepa cuánto pesa. */
  tipo: 'Declaración de sociedad' | 'Guía clínica' | 'Metaanálisis' | 'Ensayo aleatorizado' | 'Estudio de cohorte' | 'Estudio transversal' | 'Revisión';
};

export type PreguntaCurso = {
  enunciado: string;
  opciones: string[];
  /** Índice de la opción correcta en `opciones`. */
  correcta: number;
  /** Retroalimentación que se muestra después de responder, acierte o no. */
  explicacion: string;
};

export type SeccionCurso = { titulo: string; parrafos: string[] };

export type ModuloCurso = {
  id: string;
  numero: number;
  titulo: string;
  minutos: number;
  /** Una frase: qué podrá hacer la paciente al terminar. */
  objetivo: string;
  secciones: SeccionCurso[];
  /** Acciones concretas para la semana. */
  acciones: string[];
  /** Lo que la evidencia respalda con razonable seguridad. */
  establecido: string[];
  /** Lo que aún no se sabe o donde los estudios no coinciden. */
  incierto: string[];
  /** Señales para consultar a un profesional. */
  consultar: string[];
  evaluacion: PreguntaCurso[];
  /** Ids de FUENTES_CURSO que respaldan el módulo. */
  fuentes: string[];
};

/** Proporción mínima de respuestas correctas para aprobar un módulo. */
export const UMBRAL_APROBACION = 2 / 3;

export type ResultadoModulo = { correctas: number; total: number; aprobado: boolean };

/**
 * Corrige una evaluación. `respuestas[i]` es el índice elegido para la pregunta i, o null si quedó sin responder
 * (una pregunta sin responder cuenta como incorrecta).
 */
export function corregir(preguntas: readonly PreguntaCurso[], respuestas: readonly (number | null)[]): ResultadoModulo {
  const total = preguntas.length;
  const correctas = preguntas.reduce((n, p, i) => (respuestas[i] === p.correcta ? n + 1 : n), 0);
  return { correctas, total, aprobado: total > 0 && correctas / total >= UMBRAL_APROBACION - 1e-9 };
}

/** Resultado guardado en el dispositivo para cada módulo (el mejor intento). */
export type RegistroCurso = Record<string, { correctas: number; total: number; fecha: string }>;

/** Conserva el mejor intento: más correctas; a igual puntaje, el más reciente. */
export function registrarIntento(reg: RegistroCurso, id: string, r: ResultadoModulo, fecha: string): RegistroCurso {
  const previo = reg[id];
  if (previo && previo.total === r.total && previo.correctas > r.correctas) return reg;
  return { ...reg, [id]: { correctas: r.correctas, total: r.total, fecha } };
}

export const aprobado = (reg: RegistroCurso, id: string) => {
  const r = reg[id];
  return Boolean(r && r.total > 0 && r.correctas / r.total >= UMBRAL_APROBACION - 1e-9);
};

/** Valida lo leído desde el almacenamiento; descarta entradas con forma inesperada. */
export function normalizarRegistro(x: unknown): RegistroCurso {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return {};
  const out: RegistroCurso = {};
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) {
    if (typeof v !== 'object' || v === null) continue;
    const { correctas, total, fecha } = v as Record<string, unknown>;
    if (
      Number.isInteger(correctas) && Number.isInteger(total) && (total as number) > 0 &&
      (correctas as number) >= 0 && (correctas as number) <= (total as number) &&
      typeof fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fecha)
    ) {
      out[k] = { correctas: correctas as number, total: total as number, fecha };
    }
  }
  return out;
}
