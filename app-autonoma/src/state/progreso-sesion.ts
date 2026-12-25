import AsyncStorage from '@react-native-async-storage/async-storage';

import { leerProgreso, type ProgresoSesion } from '@/logic/avance';

// Avance dentro de la sesión de ejercicio en curso. Va en su propia clave, aparte del estado de la app, porque solo sirve
// ese día y no debe viajar en el código de respaldo.
const CLAVE = 'ruta90-sesion-v1';

export const cargarProgresoSesion = (clave: string, fecha: string): Promise<ProgresoSesion | null> =>
  AsyncStorage.getItem(CLAVE)
    .then((txt) => (txt ? leerProgreso(JSON.parse(txt), clave, fecha) : null))
    .catch(() => null);

export const guardarProgresoSesion = (p: ProgresoSesion) => {
  AsyncStorage.setItem(CLAVE, JSON.stringify(p)).catch(() => undefined);
};

export const borrarProgresoSesion = () => {
  AsyncStorage.removeItem(CLAVE).catch(() => undefined);
};
