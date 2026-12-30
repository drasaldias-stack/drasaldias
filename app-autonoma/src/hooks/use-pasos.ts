import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

const web = Platform.OS === 'web' && typeof window !== 'undefined';

/** Entrada del historial: `id` lo pone Expo Router (uno por pantalla) y `paso`, este archivo (sin él, es el primero). */
type Entrada = { id?: string; paso?: number } | null;
const entradaActual = () => window.history.state as Entrada;

let atender: ((ev: PopStateEvent) => void) | null = null;
let preparado = false;
/**
 * Prepara el historial para los pasos. Se llama al cargar la app, antes que Expo Router, por dos motivos: el navegador avisa
 * de «atrás» por orden de registro, y Expo Router reescribe la entrada actual en varios momentos (al cargar, al cambiar el
 * perfil) dejando solo su identificador. Sin el número de paso no se sabe cuánto hay que retroceder.
 */
export function prepararAtras() {
  if (!web || preparado) return;
  preparado = true;
  const reemplazar = window.history.replaceState.bind(window.history);
  window.history.replaceState = (estado: Entrada, titulo: string, url?: string | URL | null) => {
    const actual = entradaActual();
    const mismaPantalla = !url || new URL(url, window.location.href).pathname === window.location.pathname;
    const conserva = actual?.paso && estado?.id === actual.id && mismaPantalla;
    reemplazar(conserva ? { ...estado, paso: actual.paso } : estado, titulo, url);
  };
  window.addEventListener('popstate', (ev) => {
    if (atender) return atender(ev);
    // El registro ya no está en pantalla y se llegó a uno de sus pasos con «adelante»: se vuelve a la primera entrada.
    const paso = (ev.state as Entrada)?.paso;
    if (!paso) return;
    ev.stopImmediatePropagation();
    window.history.go(-paso);
  });
}

/**
 * Pasos de una misma pantalla (el registro) que responden al botón o gesto «atrás» del teléfono. Sin esto, «atrás» en el
 * tercer paso saca a la persona de la app y pierde todo lo que respondió. En web, cada paso agrega una entrada al historial
 * con la misma dirección y el mismo identificador que usa Expo Router. Los movimientos entre esas entradas se atienden aquí
 * y no llegan a Expo Router, que al verlos reescribe la entrada y borra el número de paso.
 */
export function usePasos<T extends string>(inicial: T) {
  const [pila, setPila] = useState<T[]>([inicial]);
  const actual = useRef(pila);
  const id = useRef<string | undefined>(undefined);
  const alCerrar = useRef<(() => void) | null>(null);

  const poner = useCallback((p: T[]) => {
    actual.current = p;
    setPila(p);
  }, []);

  /** Ya se quitaron las entradas de los pasos: queda solo la primera y se hace lo que estaba esperando. */
  const concluir = useCallback(() => {
    const seguir = alCerrar.current;
    if (!seguir) return;
    alCerrar.current = null;
    actual.current = actual.current.slice(0, 1);
    seguir();
  }, []);

  useEffect(() => {
    if (!web) return;
    // Al recargar a mitad del registro se parte del primer paso: se vuelve también a su entrada, para que «atrás» no
    // tenga que pasar por las de antes sin que cambie nada en la pantalla.
    const recargada = entradaActual();
    if (recargada?.paso) {
      id.current = recargada.id;
      window.history.go(-recargada.paso);
    }

    const alVolver = (ev: PopStateEvent) => {
      const entrada = ev.state as Entrada;
      // Un paso es siempre del registro, aunque se haya visitado antes de recargar.
      if (entrada?.paso) id.current = entrada.id;
      // Otra pantalla: la persona salió de verdad y lo atiende Expo Router.
      if (!id.current || entrada?.id !== id.current) return;
      ev.stopImmediatePropagation();
      if (alCerrar.current) return concluir();
      const llega = entrada.paso ?? 0;
      const esta = actual.current.length - 1;
      if (llega < esta) poner(actual.current.slice(0, llega + 1));
      // «Adelante» no reabre un paso: las respuestas pueden haber cambiado y hay que volver a evaluarlas con «Continuar».
      else if (llega > esta) window.history.go(esta - llega);
    };
    prepararAtras();
    atender = alVolver;
    return () => {
      if (atender === alVolver) atender = null;
    };
  }, [poner, concluir]);

  /** Avanza a un paso; si ya se pasó por él, vuelve hasta él. */
  const ir = useCallback(
    (paso: T) => {
      const p = actual.current;
      const previo = p.indexOf(paso);
      if (alCerrar.current || previo === p.length - 1) return;
      if (previo >= 0) {
        // La pantalla cambia de inmediato y el historial después: con un doble toque, el segundo ya no retrocede de más.
        poner(p.slice(0, previo + 1));
        if (web) window.history.go(previo - (p.length - 1));
        return;
      }
      if (web) {
        id.current = entradaActual()?.id;
        window.history.pushState({ id: id.current, paso: p.length }, '');
      }
      poner([...p, paso]);
    },
    [poner],
  );

  /** Quita del historial las entradas de los pasos y después navega, para que «atrás» no vuelva al registro ya terminado. */
  const cerrar = useCallback(
    (seguir: () => void) => {
      if (alCerrar.current) return;
      const extra = actual.current.length - 1;
      if (!web || extra === 0) return seguir();
      alCerrar.current = seguir;
      window.history.go(-extra);
      // Si el navegador no avisa que retrocedió, se sigue igual: terminar el registro no puede depender de eso.
      setTimeout(concluir, 800);
    },
    [concluir],
  );

  /** Vuelve a empezar desde un paso, sin que «atrás» lleve a los anteriores (por ejemplo, tras borrar los datos). */
  const reiniciar = useCallback((paso: T) => cerrar(() => poner([paso])), [cerrar, poner]);

  return { paso: pila[pila.length - 1], ir, cerrar, reiniciar };
}
