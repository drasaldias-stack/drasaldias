import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { normalizarRegistro, registrarIntento, type RegistroCurso, type ResultadoModulo } from '@/logic/curso';
import { hoyISO } from '@/logic/programa';

// Resultados de las evaluaciones del curso de menopausia. Se guardan solo en el dispositivo, en una clave
// propia para no alterar la forma del estado principal ni el código de respaldo.
const CLAVE = 'ruta90-curso-menopausia-v1';

async function leer(): Promise<RegistroCurso> {
  try {
    const txt = await AsyncStorage.getItem(CLAVE);
    return txt ? normalizarRegistro(JSON.parse(txt)) : {};
  } catch {
    return {};
  }
}

/** Registro del curso, recargado cada vez que la pantalla vuelve a tener el foco. */
export function useRegistroCurso() {
  const [registro, setRegistro] = useState<RegistroCurso>({});
  useFocusEffect(
    useCallback(() => {
      let vivo = true;
      leer().then((r) => vivo && setRegistro(r));
      return () => {
        vivo = false;
      };
    }, []),
  );
  const guardar = useCallback(async (id: string, r: ResultadoModulo) => {
    const nuevo = registrarIntento(await leer(), id, r, hoyISO());
    setRegistro(nuevo);
    await AsyncStorage.setItem(CLAVE, JSON.stringify(nuevo)).catch(() => undefined);
  }, []);
  return { registro, guardar };
}
