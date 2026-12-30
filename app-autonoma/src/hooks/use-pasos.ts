import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

const web = Platform.OS === 'web' && typeof window !== 'undefined';

/**
 * Pasos de una misma pantalla (el registro) que responden al botón o gesto «atrás» del teléfono. Sin esto, «atrás» en el
 * tercer paso saca a la persona de la app y pierde todo lo que respondió. En web, cada paso agrega una entrada al historial
 * del navegador con la misma dirección y el mismo identificador que usa Expo Router, que así no la toma por una navegación.
 */
export function usePasos<T extends string>(inicial: T) {
  const [pila, setPila] = useState<T[]>([inicial]);
  const actual = useRef(pila);
  const poner = useCallback((p: T[]) => {
    actual.current = p;
    setPila(p);
  }, []);
  const alCerrar = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!web) return;
    // Al recargar a mitad del registro se parte del primer paso: la entrada actual deja de valer por el que tenía.
    if (window.history.state?.paso) window.history.replaceState({ ...window.history.state, paso: 0 }, '');
    const alVolver = (ev: PopStateEvent) => {
      if (alCerrar.current) {
        const seguir = alCerrar.current;
        alCerrar.current = null;
        // Ya no quedan entradas propias: un segundo toque no debe retroceder otra vez y sacar a la persona de la app.
        actual.current = actual.current.slice(0, 1);
        // Después de que Expo Router atienda este mismo evento; si no, repondría la pantalla que se está dejando.
        setTimeout(seguir, 0);
        return;
      }
      const n = Number((ev.state as { paso?: number } | null)?.paso ?? 0);
      // «Adelante» no reabre un paso: solo se retrocede.
      if (n + 1 < actual.current.length) poner(actual.current.slice(0, n + 1));
    };
    window.addEventListener('popstate', alVolver);
    return () => window.removeEventListener('popstate', alVolver);
  }, [poner]);

  /** Avanza a un paso; si ya se pasó por él, vuelve hasta él. */
  const ir = useCallback(
    (paso: T) => {
      const p = actual.current;
      const previo = p.indexOf(paso);
      if (previo === p.length - 1) return;
      if (previo >= 0) {
        // La pantalla cambia de inmediato y el historial después: con un doble toque, el segundo ya no retrocede de más.
        poner(p.slice(0, previo + 1));
        if (web) window.history.go(previo - (p.length - 1));
        return;
      }
      if (web) window.history.pushState({ ...window.history.state, paso: p.length }, '');
      poner([...p, paso]);
    },
    [poner],
  );

  /** Quita del historial las entradas de los pasos y después navega, para que «atrás» no vuelva al registro ya terminado. */
  const cerrar = useCallback((seguir: () => void) => {
    if (alCerrar.current) return;
    const extra = actual.current.length - 1;
    if (!web || extra === 0) return seguir();
    alCerrar.current = seguir;
    window.history.go(-extra);
  }, []);

  /** Vuelve a empezar desde un paso, sin que «atrás» lleve a los anteriores (por ejemplo, tras borrar los datos). */
  const reiniciar = useCallback((paso: T) => cerrar(() => poner([paso])), [cerrar, poner]);

  return { paso: pila[pila.length - 1], ir, cerrar, reiniciar };
}
