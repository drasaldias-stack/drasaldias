import { useRef } from 'react';
import { Platform, type ScrollView, type View } from 'react-native';

import { Spacing } from '@/constants/theme';

/**
 * Desplaza la pantalla hasta un bloque registrado con una clave. Cada bloque se mide en el momento de desplazarse (no
 * al montarse), porque lo que cambia en pantalla corre los bloques siguientes.
 */
export function useIrA() {
  const scrollRef = useRef<ScrollView>(null);
  const bloques = useRef<Record<string, View | null>>({});
  const registrar = (clave: string) => (nodo: View | null) => {
    bloques.current[clave] = nodo;
  };
  /** Con `enfocar`, en web el foco del teclado pasa a la primera opción del bloque. */
  const irA = (clave: string, enfocar = false) => {
    // Un instante después, para que el estado nuevo ya esté pintado.
    setTimeout(() => {
      const nodo = bloques.current[clave];
      const scroll = scrollRef.current;
      if (!nodo || !scroll) return;
      if (enfocar && Platform.OS === 'web') (nodo as unknown as HTMLElement).querySelector<HTMLElement>('[role="radio"]')?.focus({ preventScroll: true });
      const contenido = scroll.getInnerViewNode?.() ?? scroll;
      nodo.measureLayout(contenido, (_x, y) => scroll.scrollTo({ y: Math.max(0, y - Spacing.s), animated: true }), () => undefined);
    }, 60);
  };
  return { scrollRef, registrar, irA };
}
