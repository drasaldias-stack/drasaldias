import { Stack } from 'expo-router';
import { Linking, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { AVISO_BORRADOR, fechaDocumento, type DocumentoLegal } from '@/content/legal';
import { Aviso, Boton, Etiqueta, Pantalla, Pequeno, Subtitulo, Tarjeta, Texto, Titulo } from '@/ui/kit';

/** Muestra la política de privacidad o las condiciones de uso. Se puede abrir sin haber completado el registro. */
export function VistaDocumentoLegal({ doc }: { doc: DocumentoLegal }) {
  return (
    <Pantalla conBarra={false}>
      <Stack.Screen options={{ title: doc.titulo }} />
      <View style={{ gap: Spacing.s }}>
        <Etiqueta>
          Ruta 90 · versión {doc.version}, {fechaDocumento(doc.fecha)}
        </Etiqueta>
        <Titulo>{doc.titulo}</Titulo>
      </View>
      {doc.borrador ? (
        <Aviso tipo="alerta">
          <Pequeno tono="normal">{AVISO_BORRADOR}</Pequeno>
        </Aviso>
      ) : null}
      {doc.secciones.map((s) => (
        <View key={s.titulo} style={{ gap: Spacing.s }}>
          <Subtitulo>{s.titulo}</Subtitulo>
          {s.bloques.map((b, i) =>
            b.tipo === 'parrafo' ? (
              <Texto key={i}>{b.texto}</Texto>
            ) : (
              <View key={i} style={{ gap: Spacing.s }}>
                {b.items.map((item) => (
                  <View key={item} style={{ flexDirection: 'row', gap: Spacing.s }}>
                    <Texto>•</Texto>
                    <View style={{ flex: 1 }}>
                      <Texto>{item}</Texto>
                    </View>
                  </View>
                ))}
              </View>
            ),
          )}
        </View>
      ))}
      {doc.fuentes.length > 0 ? (
        <Tarjeta>
          <Subtitulo>Fuentes</Subtitulo>
          {doc.fuentes.map((f) => (
            <View key={f.url} style={{ gap: Spacing.xs }}>
              <Pequeno>{f.texto}</Pequeno>
              <Boton titulo="Abrir la fuente" variante="secundario" icono="open-outline" onPress={() => Linking.openURL(f.url).catch(() => undefined)} />
            </View>
          ))}
        </Tarjeta>
      ) : null}
    </Pantalla>
  );
}
