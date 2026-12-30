import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';

import { COMPONENTES } from '@/content/componentes';
import { normalizar, VACIO, type EstadoApp, type Perfil, type SesionEnCurso } from '@/logic/estado';
import { generarMenu, menuVigente, type Menu, type ResultadoMenu, menuCompatible, repararMenu } from '@/logic/menu';
import { hoyISO, semanaDelPrograma, semanaMarcas } from '@/logic/programa';
import { esMarcaPropia, idSesionPropia } from '@/logic/propio';
import type { PreferenciasCocina, RutinaPropia } from '@/logic/tipos';

// Todo se guarda solo en el dispositivo (AsyncStorage; en web, localStorage). No hay cuenta ni servidor.
// El resultado del filtro de seguridad incluye mensajes que nombran la condición: es un dato de salud.
// La forma del estado y su validación están en src/logic/estado.ts.
const CLAVE = 'ruta90-autonoma-v1';

/** Lee el estado guardado; VACIO si no hay nada o si lo guardado no sirve. */
function leer(txt: string | null): EstadoApp {
  if (!txt) return VACIO;
  try {
    return normalizar(JSON.parse(txt));
  } catch {
    return VACIO;
  }
}
/** Lo que queda en el dispositivo para un estado: null si está vacío, porque entonces se elimina la clave. */
const aTexto = (e: EstadoApp): string | null => (e === VACIO ? null : JSON.stringify(e));

export { COCINA_INICIAL, EJERCICIO_INICIAL, normalizar } from '@/logic/estado';
export type { EstadoApp, Perfil } from '@/logic/estado';

const mismoConjunto = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));
/** Solo estos campos cambian qué menú se arma; personas solo escala la lista de compras. */
const afectaMenu = (a: PreferenciasCocina, b: PreferenciasCocina) =>
  a.minutos !== b.minutos || a.patron !== b.patron || !mismoConjunto(a.equipos, b.equipos) || !mismoConjunto(a.exclusiones, b.exclusiones);

type Acciones = {
  guardarPerfil: (p: Perfil) => void;
  actualizarPerfil: (cambios: Partial<Perfil>) => void;
  actualizarCocina: (c: PreferenciasCocina) => void;
  alternarClase: (id: string) => void;
  alternarSesion: (clave: string) => void;
  cambiarCaminata: (semana: number, delta: number, maximo: number) => void;
  nuevaCombinacion: () => void;
  reemplazarMenu: (m: Menu) => void;
  alternarCompra: (clave: string) => void;
  limpiarCompras: (semana: number) => void;
  reiniciarPrograma: () => void;
  borrarTodo: () => void;
  /** Reemplaza todo el estado por uno restaurado desde un código de respaldo (ya validado). */
  restaurarEstado: (e: EstadoApp) => void;
  /** Registra que hoy se creó un código de respaldo. */
  marcarRespaldo: () => void;
  /** Guarda (o descarta, con null) el avance de la sesión de ejercicio que se está haciendo. */
  guardarSesionEnCurso: (s: SesionEnCurso | null) => void;
  /** Guarda o quita (null) la rutina propia y elimina las marcas de sesiones propias que ya no existen. */
  guardarRutina: (r: RutinaPropia | null) => void;
};

type Contexto = { estado: EstadoApp; listo: boolean; /** El último cambio no se pudo guardar en el dispositivo. */ errorGuardado: boolean; semana: number; menuActual: ResultadoMenu | null } & Acciones;

const Ctx = createContext<Contexto | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoApp>(VACIO);
  const [listo, setListo] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState(false);
  // La fecha es un estado y no se lee al dibujar: una app instalada queda días abierta en segundo plano y, sin esto,
  // al volver seguiría en la semana anterior y guardaría ahí las marcas nuevas.
  const [hoy, setHoy] = useState(() => hoyISO());
  const cargado = useRef(false);
  /** El estado que esta copia de la app sabe guardado, como texto; undefined si el último cambio no se pudo guardar. */
  const guardado = useRef<string | null | undefined>(null);
  /** El texto que hay en el dispositivo según lo último que se leyó o escribió (puede venir de una versión anterior). */
  const enDispositivo = useRef<string | null>(null);
  /**
   * Los estados que llegaron de otra copia abierta de la app: esa copia ya los guardó y aquí nunca se escriben. Se reconocen
   * por el objeto y no por el texto, porque pueden llegar dos avisos seguidos antes de que corra el guardado del primero.
   */
  const [adoptados] = useState(() => new WeakSet<EstadoApp>());

  useEffect(() => {
    let vivo = true;
    AsyncStorage.getItem(CLAVE)
      .then((txt) => {
        if (!vivo || !txt) return;
        const inicial = leer(txt);
        // Lo guardado no sirve: se elimina en vez de dejarlo hasta el próximo registro.
        if (inicial === VACIO) AsyncStorage.removeItem(CLAVE).catch(() => undefined);
        guardado.current = aTexto(inicial);
        enDispositivo.current = inicial === VACIO ? null : txt;
        setEstado(inicial);
      })
      .catch(() => undefined)
      .finally(() => {
        cargado.current = true;
        if (vivo) setListo(true);
      });
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    if (!cargado.current || adoptados.has(estado)) return;
    const txt = aTexto(estado);
    if (txt === guardado.current) return;
    guardado.current = txt;
    enDispositivo.current = txt;
    (txt === null ? AsyncStorage.removeItem(CLAVE) : AsyncStorage.setItem(CLAVE, txt))
      .then(() => {
        if (guardado.current === txt) setErrorGuardado(false);
      })
      .catch(() => {
        if (guardado.current === txt) guardado.current = undefined;
        setErrorGuardado(true);
      });
  }, [estado, adoptados]);

  // Dos copias abiertas a la vez (dos pestañas, o la app instalada y el navegador en Android) comparten lo guardado. Sin
  // esto, cada una escribe su propio estado completo y borra lo que se marcó en la otra.
  useEffect(() => {
    const adoptar = (txt: string | null) => {
      // Con un cambio sin guardar no se reemplaza lo que hay en pantalla: es la única copia.
      if (!cargado.current || guardado.current === undefined || txt === enDispositivo.current) return;
      const otro = leer(txt);
      guardado.current = aTexto(otro);
      enDispositivo.current = txt;
      // VACIO es un único objeto, que también usa «Borrar mis datos» en esta copia: marcarlo impediría borrar después.
      if (otro !== VACIO) adoptados.add(otro);
      setEstado(otro);
    };
    const web = Platform.OS === 'web' && typeof window !== 'undefined';
    // La fecha cambia junto con lo releído, nunca antes: si no, el estado viejo rehace el menú de la semana nueva y se
    // escribe encima de lo que guardó la otra copia. El teléfono congela las pestañas en segundo plano y esas no reciben
    // el aviso de cambio; por eso también se relee al volver y cada minuto.
    const ponerAlDia = () => {
      if (!web) return setHoy(hoyISO());
      AsyncStorage.getItem(CLAVE)
        .then(adoptar)
        .catch(() => undefined)
        .then(() => setHoy(hoyISO()));
    };
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') ponerAlDia();
    });
    const reloj = setInterval(ponerAlDia, 60_000);
    // Se relee lo guardado en vez de usar el valor del aviso, que puede llegar atrasado y revivir algo ya borrado.
    const alCambiarOtra = (ev: StorageEvent) => {
      if (ev.key === CLAVE || ev.key === null) ponerAlDia();
    };
    if (web) window.addEventListener('storage', alCambiarOtra);
    return () => {
      sub.remove();
      clearInterval(reloj);
      if (web) window.removeEventListener('storage', alCambiarOtra);
    };
  }, [adoptados]);

  const semana = estado.perfil ? semanaDelPrograma(estado.perfil.inicio, hoy) : 1;

  // El menú se arma por semana. Se rehace si cambió la semana, el catálogo o las preferencias que lo afectan.
  const menuActual = useMemo<ResultadoMenu | null>(() => {
    const p = estado.perfil;
    if (!p) return null;
    const m = estado.menu;
    if (m && m.semana === semana && menuVigente(m.menu, COMPONENTES)) {
      const menu = menuCompatible(m.menu, p.cocina, COMPONENTES) ? m.menu : repararMenu(m.menu, p.cocina, COMPONENTES);
      if (menu) return { ok: true, menu };
    }
    return generarMenu(p.cocina, COMPONENTES, semana * 100 + (m?.semana === semana ? m.regeneracion : 0));
  }, [estado.perfil, estado.menu, semana]);

  useEffect(() => {
    if (!menuActual?.ok) return;
    // Lo que llegó de otra copia se muestra, pero no se reescribe hasta que la persona cambie algo aquí. Si las dos copias
    // no coinciden (en la semana o en la versión de la app), cada una corregiría a la otra sin parar.
    if (adoptados.has(estado)) return;
    const m = estado.menu;
    if (m && m.semana === semana && m.menu === menuActual.menu) return;
    setEstado((e) => ({ ...e, menu: { semana, regeneracion: e.menu?.semana === semana ? e.menu.regeneracion : 0, menu: menuActual.menu } }));
  }, [menuActual, semana, estado, adoptados]);

  const guardarPerfil = useCallback((p: Perfil) => setEstado((e) => ({ ...e, perfil: p, menu: null })), []);
  const actualizarPerfil = useCallback(
    (cambios: Partial<Perfil>) => setEstado((e) => (e.perfil ? { ...e, perfil: { ...e.perfil, ...cambios } } : e)),
    [],
  );
  const actualizarCocina = useCallback(
    (c: PreferenciasCocina) =>
      setEstado((e) => {
        if (!e.perfil) return e;
        const menu = afectaMenu(e.perfil.cocina, c) ? null : e.menu;
        return { ...e, perfil: { ...e.perfil, cocina: c }, menu };
      }),
    [],
  );
  const alternarClase = useCallback(
    (id: string) =>
      setEstado((e) => {
        const vistas = { ...e.clasesVistas };
        if (vistas[id]) delete vistas[id];
        else vistas[id] = hoyISO();
        return { ...e, clasesVistas: vistas };
      }),
    [],
  );
  const alternarSesion = useCallback(
    (clave: string) =>
      setEstado((e) => {
        const hechas = { ...e.sesionesHechas };
        if (hechas[clave]) delete hechas[clave];
        else hechas[clave] = hoyISO();
        return { ...e, sesionesHechas: hechas };
      }),
    [],
  );
  const cambiarCaminata = useCallback(
    (sem: number, delta: number, maximo: number) =>
      setEstado((e) => {
        const k = String(semanaMarcas(sem));
        const actual = e.caminatas[k] ?? 0;
        const nuevo = Math.max(0, Math.min(maximo, actual + delta));
        return { ...e, caminatas: { ...e.caminatas, [k]: nuevo } };
      }),
    [],
  );
  const nuevaCombinacion = useCallback(
    () =>
      setEstado((e) => {
        if (!e.perfil) return e;
        const sem = semanaDelPrograma(e.perfil.inicio);
        const regeneracion = (e.menu?.semana === sem ? e.menu.regeneracion : 0) + 1;
        const r = generarMenu(e.perfil.cocina, COMPONENTES, sem * 100 + regeneracion);
        if (!r.ok) return e;
        return { ...e, menu: { semana: sem, regeneracion, menu: r.menu } };
      }),
    [],
  );
  const reemplazarMenu = useCallback(
    (menu: Menu) =>
      setEstado((e) => {
        if (!e.perfil) return e;
        const sem = semanaDelPrograma(e.perfil.inicio);
        return { ...e, menu: { semana: sem, regeneracion: e.menu?.semana === sem ? e.menu.regeneracion : 0, menu } };
      }),
    [],
  );
  const alternarCompra = useCallback(
    (clave: string) =>
      setEstado((e) => {
        const compras = { ...e.compras };
        if (compras[clave]) delete compras[clave];
        else compras[clave] = true;
        return { ...e, compras };
      }),
    [],
  );
  const limpiarCompras = useCallback(
    (sem: number) =>
      setEstado((e) => {
        const prefijo = `${sem}|`;
        const compras = Object.fromEntries(Object.entries(e.compras).filter(([k]) => !k.startsWith(prefijo)));
        return { ...e, compras };
      }),
    [],
  );
  const reiniciarPrograma = useCallback(
    () =>
      setEstado((e) =>
        e.perfil ? { ...e, perfil: { ...e.perfil, inicio: hoyISO() }, sesionesHechas: {}, caminatas: {}, clasesVistas: {}, menu: null, compras: {}, sesionEnCurso: null } : e,
      ),
    [],
  );
  const guardarSesionEnCurso = useCallback((s: SesionEnCurso | null) => setEstado((e) => ({ ...e, sesionEnCurso: s })), []);
  const borrarTodo = useCallback(() => setEstado(VACIO), []);
  const restaurarEstado = useCallback((e: EstadoApp) => setEstado(e), []);
  const guardarRutina = useCallback(
    (r: RutinaPropia | null) =>
      setEstado((e) => {
        if (!e.perfil) return e;
        const vigentes = new Set((r?.sesiones ?? []).map((s) => idSesionPropia(s.clave)));
        const hechas: Record<string, string> = {};
        for (const [k, v] of Object.entries(e.sesionesHechas)) {
          if (!esMarcaPropia(k) || vigentes.has(k.slice(k.indexOf('-') + 1))) hechas[k] = v;
        }
        // Las marcas de la sesión en curso van por posición: con otros ejercicios quedarían en uno que no se hizo.
        const sesionEnCurso = e.sesionEnCurso && esMarcaPropia(e.sesionEnCurso.clave) ? null : e.sesionEnCurso;
        return { ...e, perfil: { ...e.perfil, rutina: r }, sesionesHechas: hechas, sesionEnCurso };
      }),
    [],
  );
  const marcarRespaldo = useCallback(() => setEstado((e) => (e.respaldo.ultimo === hoyISO() ? e : { ...e, respaldo: { ultimo: hoyISO() } })), []);

  const valor = useMemo<Contexto>(
    () => ({
      estado, listo, errorGuardado, semana, menuActual,
      guardarPerfil, actualizarPerfil, actualizarCocina, alternarClase, alternarSesion, cambiarCaminata,
      nuevaCombinacion, reemplazarMenu, alternarCompra, limpiarCompras, reiniciarPrograma, borrarTodo, restaurarEstado, marcarRespaldo, guardarSesionEnCurso, guardarRutina,
    }),
    [estado, listo, errorGuardado, semana, menuActual, guardarPerfil, actualizarPerfil, actualizarCocina, alternarClase, alternarSesion,
      cambiarCaminata, nuevaCombinacion, reemplazarMenu, alternarCompra, limpiarCompras, reiniciarPrograma, borrarTodo, restaurarEstado, marcarRespaldo, guardarSesionEnCurso, guardarRutina],
  );

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useApp(): Contexto {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp debe usarse dentro de AppStateProvider');
  return c;
}
