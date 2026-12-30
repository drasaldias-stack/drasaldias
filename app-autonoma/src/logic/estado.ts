import { COMPONENTES } from '../content/componentes';
import { PROGRAMAS } from '../content/ejercicios';
import { menuVigente, type Menu } from './menu';
import { datosValidos, objetivoValido } from './objetivo';
import { claveSesion, semanaDelPrograma, SEMANAS_PROGRAMA } from './programa';
import { normalizarPauta, normalizarRutina } from './propio';
import {
  ACTIVIDADES,
  EQUIPOS,
  EXCLUSIONES,
  MATERIALES,
  MINUTOS_COCINA,
  MINUTOS_EJERCICIO,
  ORIGENES_OBJETIVO,
  PATRONES,
  SEXOS,
  type DatosCalculo,
  type EstadoAcceso,
  type MotivoAlimentacion,
  type MotivoBloqueo,
  type MotivoEjercicio,
  type Objetivo,
  type PautaPropia,
  type PreferenciasCocina,
  type PreferenciasEjercicio,
  type ResultadoSeguridad,
  type RutinaPropia,
} from './tipos';

// Forma del estado que se guarda en el dispositivo y su validación al cargarlo.
// Sin dependencias de React ni de AsyncStorage para poder probarse con Node.

export type Perfil = {
  nombre: string;
  inicio: string;
  seguridad: ResultadoSeguridad;
  confirmaEjercicio: boolean;
  confirmaAlimentacion: boolean;
  cocina: PreferenciasCocina;
  ejercicio: PreferenciasEjercicio;
  /** Pauta de alimentación cargada por la persona (propia o de su profesional), además del menú de la app. */
  pauta: PautaPropia | null;
  /** Rutina de ejercicio cargada por la persona, además del programa de la app. */
  rutina: RutinaPropia | null;
  /** Objetivo diario de energía y proteína con que se dimensiona la minuta; null si no se ha definido. */
  objetivo: Objetivo | null;
  /** Datos corporales usados para calcular la sugerencia; null si nunca se ingresaron. */
  datos: DatosCalculo | null;
  /** La persona eligió seguir sin objetivo: Menú muestra una tarjeta corta en vez del formulario abierto. */
  objetivoOmitido: boolean;
};

/** Avance dentro de una sesión de ejercicio sin terminar, para no perderlo al recargar o salir de la pantalla. */
export type SesionEnCurso = {
  /** Programa, semana y sesión a la que pertenece. */
  clave: string;
  vuelta: number;
  /** Ejercicios marcados, con clave `${vuelta}-${índice}`. */
  hechos: Record<string, boolean>;
  /** Momento de la última marca (milisegundos); pasado un rato se descarta. */
  momento: number;
};
const HORAS_SESION_EN_CURSO = 6;
export const sesionVigente = (s: SesionEnCurso | null, clave: string, ahora: number): SesionEnCurso | null =>
  s !== null && s.clave === clave && ahora - s.momento >= 0 && ahora - s.momento < HORAS_SESION_EN_CURSO * 3600000 ? s : null;

/** Clave de una sesión en curso: el mismo «A» de otro programa o de otra semana es otra sesión. */
export const claveEnCurso = (programa: string, semana: number, sesionId: string) => `${programa}|${claveSesion(semana, sesionId)}`;

/**
 * Semana a la que pertenece una sesión abierta. Casi siempre es la actual; si la semana cambió a medianoche con la sesión
 * a medias, sigue siendo la anterior: lo marcado no desaparece y al terminarla cuenta en la semana en que se empezó.
 * No está a medias la que no tiene ningún ejercicio marcado ni la que ya se había dado por hecha.
 */
export const semanaDeSesion = (
  { sesionEnCurso, sesionesHechas }: Pick<EstadoApp, 'sesionEnCurso' | 'sesionesHechas'>, programa: string, sesionId: string, semana: number, ahora: number,
): number => {
  if (semana <= 1 || sesionesHechas[claveSesion(semana - 1, sesionId)]) return semana;
  const s = sesionVigente(sesionEnCurso, claveEnCurso(programa, semana - 1, sesionId), ahora);
  return s && Object.keys(s.hechos).length > 0 ? semana - 1 : semana;
};

export type EstadoApp = {
  version: 1;
  perfil: Perfil | null;
  clasesVistas: Record<string, string>;
  sesionesHechas: Record<string, string>;
  /** Días de caminata cumplidos por semana (clave: semana desde el inicio; sigue contando después de la 12). */
  caminatas: Record<string, number>;
  menu: { semana: number; regeneracion: number; menu: Menu } | null;
  /** Ítems marcados en la lista de compras, con clave `${semana}|${item}`. */
  compras: Record<string, boolean>;
  /** Fecha (AAAA-MM-DD) del último código de respaldo creado, o null. Viaja dentro del código. */
  respaldo: { ultimo: string | null };
  sesionEnCurso: SesionEnCurso | null;
};

export const VACIO: EstadoApp = { version: 1, perfil: null, clasesVistas: {}, sesionesHechas: {}, caminatas: {}, menu: null, compras: {}, respaldo: { ultimo: null }, sesionEnCurso: null };

export const COCINA_INICIAL: PreferenciasCocina = { personas: 1, minutos: 90, equipos: ['horno', 'microondas'], patron: 'omnivoro', exclusiones: [] };
export const EJERCICIO_INICIAL: PreferenciasEjercicio = { programa: 'desde_cero', minutos: 20, materiales: ['silla'] };

const esObjeto = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const esString = (v: unknown): v is string => typeof v === 'string';
const esNumero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const esTrue = (v: unknown): v is boolean => v === true;
const esFechaISO = (v: unknown): v is string => esString(v) && /^\d{4}-\d{2}-\d{2}$/.test(v);

const registro = <T,>(x: unknown, valor: (v: unknown) => v is T): Record<string, T> => {
  if (!esObjeto(x)) return {};
  const out: Record<string, T> = {};
  for (const [k, v] of Object.entries(x)) if (valor(v)) out[k] = v;
  return out;
};
/** Un valor de una lista cerrada; si no está en la lista, el inicial. */
const uno = <T,>(v: unknown, permitidos: readonly T[], inicial: T): T => (permitidos.includes(v as T) ? (v as T) : inicial);
/** Una lista de valores de una lista cerrada; se descartan los desconocidos. Si no es una lista, la inicial. */
const varios = <T,>(v: unknown, permitidos: readonly T[], inicial: readonly T[]): T[] =>
  Array.isArray(v) ? (Array.from(new Set(v.filter((x) => permitidos.includes(x)))) as T[]) : [...inicial];

const PERSONAS = [1, 2, 3, 4] as const;
const ACCESOS: readonly EstadoAcceso[] = ['ok', 'requiere_confirmacion', 'bloqueado'];
const MOTIVOS_EJERCICIO: readonly MotivoEjercicio[] = ['sintomas', 'enfermedad', 'insulina', 'conducta'];
const MOTIVOS_ALIMENTACION: readonly MotivoAlimentacion[] = ['insulina'];
const MOTIVOS_BLOQUEO: readonly MotivoBloqueo[] = ['edad', 'embarazo', 'conducta'];

export function normalizarCocina(c: unknown): PreferenciasCocina {
  const o = esObjeto(c) ? c : {};
  return {
    personas: uno(o.personas, PERSONAS, COCINA_INICIAL.personas),
    minutos: uno(o.minutos, MINUTOS_COCINA, COCINA_INICIAL.minutos),
    equipos: varios(o.equipos, EQUIPOS, COCINA_INICIAL.equipos),
    patron: uno(o.patron, PATRONES, COCINA_INICIAL.patron),
    exclusiones: varios(o.exclusiones, EXCLUSIONES, COCINA_INICIAL.exclusiones),
  };
}

export function normalizarEjercicio(e: unknown): PreferenciasEjercicio {
  const o = esObjeto(e) ? e : {};
  return {
    programa: uno(o.programa, Object.keys(PROGRAMAS) as PreferenciasEjercicio['programa'][], EJERCICIO_INICIAL.programa),
    minutos: uno(o.minutos, MINUTOS_EJERCICIO, EJERCICIO_INICIAL.minutos),
    materiales: varios(o.materiales, MATERIALES, EJERCICIO_INICIAL.materiales),
  };
}

export function normalizarObjetivo(o: unknown): Objetivo | null {
  if (!esObjeto(o) || !objetivoValido(o.kcal, o.proteina)) return null;
  return { kcal: Math.round(o.kcal as number), proteina: Math.round(o.proteina as number), origen: uno(o.origen, ORIGENES_OBJETIVO, 'profesional') };
}

export function normalizarDatos(d: unknown): DatosCalculo | null {
  if (!esObjeto(d)) return null;
  const candidato = { sexo: uno(d.sexo, SEXOS, 'mujer'), edad: d.edad, pesoKg: d.pesoKg, tallaCm: d.tallaCm, actividad: uno(d.actividad, ACTIVIDADES, 'baja') };
  return datosValidos(candidato) ? candidato : null;
}

/** Una versión anterior guardaba en la semana 12 todo lo hecho después: por su fecha, cada marca vuelve a su semana. */
function marcasEnSuSemana(hechas: Record<string, string>, inicio: string | undefined): Record<string, string> {
  if (!inicio) return hechas;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(hechas)) {
    const real = k.startsWith(`${SEMANAS_PROGRAMA}-`) && esFechaISO(v) ? semanaDelPrograma(inicio, v) : 0;
    out[real > SEMANAS_PROGRAMA ? claveSesion(real, k.slice(k.indexOf('-') + 1)) : k] = v;
  }
  return out;
}

function normalizarSesionEnCurso(s: unknown): SesionEnCurso | null {
  if (!esObjeto(s) || !esString(s.clave) || !esNumero(s.vuelta) || s.vuelta < 1 || !esNumero(s.momento)) return null;
  return { clave: s.clave, vuelta: Math.floor(s.vuelta), hechos: registro(s.hechos, esTrue), momento: s.momento };
}

/**
 * Valida lo guardado antes de usarlo. Un perfil sin fecha de inicio o sin resultado de seguridad
 * vuelve al estado inicial; cualquier otro campo inválido vuelve a su valor inicial sin perder el resto.
 * Un menú con forma inválida se descarta solo (se vuelve a generar).
 */
export function normalizar(crudo: unknown): EstadoApp {
  if (!esObjeto(crudo) || crudo.version !== 1) return VACIO;
  let perfil: Perfil | null = null;
  if (crudo.perfil != null) {
    const p = crudo.perfil;
    if (!esObjeto(p) || !esString(p.inicio) || !/^\d{4}-\d{2}-\d{2}$/.test(p.inicio) || !esObjeto(p.seguridad)) return VACIO;
    const s = p.seguridad;
    const motivos = esObjeto(s.motivos) ? s.motivos : {};
    const bloqueos = esObjeto(s.bloqueos) ? s.bloqueos : {};
    perfil = {
      nombre: esString(p.nombre) ? p.nombre : '',
      inicio: p.inicio,
      seguridad: {
        apta: s.apta !== false,
        alimentacion: uno(s.alimentacion, ACCESOS, 'ok'),
        ejercicio: uno(s.ejercicio, ACCESOS, 'ok'),
        motivos: {
          ejercicio: varios(motivos.ejercicio, MOTIVOS_EJERCICIO, []),
          alimentacion: varios(motivos.alimentacion, MOTIVOS_ALIMENTACION, []),
        },
        bloqueos: {
          ejercicio: varios(bloqueos.ejercicio, MOTIVOS_BLOQUEO, []),
          alimentacion: varios(bloqueos.alimentacion, MOTIVOS_BLOQUEO, []),
        },
        mensajes: Array.isArray(s.mensajes) ? s.mensajes.filter(esString) : [],
      },
      confirmaEjercicio: p.confirmaEjercicio === true,
      confirmaAlimentacion: p.confirmaAlimentacion === true,
      cocina: normalizarCocina(p.cocina),
      ejercicio: normalizarEjercicio(p.ejercicio),
      pauta: normalizarPauta(p.pauta),
      rutina: normalizarRutina(p.rutina),
      objetivo: normalizarObjetivo(p.objetivo),
      datos: normalizarDatos(p.datos),
      objetivoOmitido: p.objetivoOmitido === true,
    };
  }
  const m = crudo.menu;
  const menu =
    esObjeto(m) && esNumero(m.semana) && esNumero(m.regeneracion) && menuVigente(m.menu, COMPONENTES)
      ? { semana: m.semana, regeneracion: m.regeneracion, menu: m.menu }
      : null;
  return {
    version: 1,
    perfil,
    clasesVistas: registro(crudo.clasesVistas, esString),
    sesionesHechas: marcasEnSuSemana(registro(crudo.sesionesHechas, esString), perfil?.inicio),
    caminatas: registro(crudo.caminatas, esNumero),
    menu,
    compras: registro(crudo.compras, esTrue),
    respaldo: { ultimo: esObjeto(crudo.respaldo) && esFechaISO(crudo.respaldo.ultimo) ? crudo.respaldo.ultimo : null },
    sesionEnCurso: normalizarSesionEnCurso(crudo.sesionEnCurso),
  };
}
