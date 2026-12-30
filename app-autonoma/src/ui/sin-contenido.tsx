import { router, type Href } from 'expo-router';

import { Boton, Pantalla, Texto, Titulo } from '@/ui/kit';

/** Pantalla abierta por enlace o por historial que no tiene qué mostrar: dice por qué y ofrece una salida. */
export function SinContenido({ titulo, texto, boton, ruta }: { titulo: string; texto: string; boton: string; ruta: Href }) {
  return (
    <Pantalla conBarra={false}>
      <Titulo>{titulo}</Titulo>
      <Texto>{texto}</Texto>
      <Boton titulo={boton} variante="secundario" onPress={() => router.replace(ruta)} />
    </Pantalla>
  );
}
