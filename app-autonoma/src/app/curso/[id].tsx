import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { fuenteCursoPorId, moduloCursoPorId, REVISION_CURSO } from '@/content/curso-menopausia';
import { corregir, type ResultadoModulo } from '@/logic/curso';
import { usePaleta } from '@/hooks/use-paleta';
import { useRegistroCurso } from '@/state/curso-state';
import { Aviso, Boton, Etiqueta, Opciones, Pantalla, Pequeno, Separador, Subtitulo, Tarjeta, Texto, Titulo } from '@/ui/kit';

function Lista({ items }: { items: string[] }) {
  return (
    <View style={{ gap: Spacing.s }}>
      {items.map((t) => (
        <Texto key={t}>{`•  ${t}`}</Texto>
      ))}
    </View>
  );
}

export default function ModuloCurso() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const modulo = moduloCursoPorId(String(id));
  const p = usePaleta();
  const { registro, guardar } = useRegistroCurso();
  const [respuestas, setRespuestas] = useState<(number | null)[]>(() => (modulo ? modulo.evaluacion.map(() => null) : []));
  const [resultado, setResultado] = useState<ResultadoModulo | null>(null);

  if (!modulo) {
    return (
      <Pantalla conBarra={false}>
        <Texto>No encontramos este módulo.</Texto>
      </Pantalla>
    );
  }

  const completas = respuestas.every((r) => r !== null);
  const previo = registro[modulo.id];
  const responder = (i: number, v: number) => {
    if (resultado) return;
    setRespuestas((rs) => rs.map((r, j) => (j === i ? v : r)));
  };
  const enviar = () => {
    const r = corregir(modulo.evaluacion, respuestas);
    setResultado(r);
    guardar(modulo.id, r);
  };
  const reintentar = () => {
    setResultado(null);
    setRespuestas(modulo.evaluacion.map(() => null));
  };

  return (
    <Pantalla conBarra={false}>
      <Stack.Screen options={{ title: `Módulo ${modulo.numero}` }} />
      {REVISION_CURSO.estado === 'pendiente' ? (
        <Aviso tipo="alerta">
          <Texto>Contenido en revisión, pendiente de aprobación médica.</Texto>
        </Aviso>
      ) : null}
      <View style={{ gap: Spacing.s }}>
        <Etiqueta>Módulo {modulo.numero} · {modulo.minutos} min de lectura</Etiqueta>
        <Titulo>{modulo.titulo}</Titulo>
        <Texto tono="suave">{modulo.objetivo}</Texto>
      </View>

      {modulo.secciones.map((s) => (
        <View key={s.titulo} style={{ gap: Spacing.m }}>
          <Subtitulo>{s.titulo}</Subtitulo>
          {s.parrafos.map((t) => (
            <Texto key={t}>{t}</Texto>
          ))}
        </View>
      ))}

      <Tarjeta>
        <Subtitulo>Para esta semana</Subtitulo>
        <Lista items={modulo.acciones} />
      </Tarjeta>

      <View style={{ gap: Spacing.m }}>
        <Subtitulo>Lo que se sabe</Subtitulo>
        <Lista items={modulo.establecido} />
        <Subtitulo>Lo que aún no se sabe</Subtitulo>
        <Lista items={modulo.incierto} />
      </View>

      <Aviso tipo="info" icono="medkit-outline">
        <Texto style={{ fontWeight: '600' }}>Consulta a tu equipo de salud si</Texto>
        {modulo.consultar.map((t) => (
          <Texto key={t}>{`•  ${t}`}</Texto>
        ))}
      </Aviso>

      <Separador />
      <View style={{ gap: Spacing.s }}>
        <Subtitulo>Evaluación</Subtitulo>
        <Pequeno>
          {modulo.evaluacion.length} preguntas. Se aprueba con {Math.ceil((modulo.evaluacion.length * 2) / 3)} correctas.
          {previo ? ` Tu mejor resultado: ${previo.correctas} de ${previo.total}.` : ''}
        </Pequeno>
      </View>
      {modulo.evaluacion.map((q, i) => {
        const elegida = respuestas[i];
        const acierto = elegida === q.correcta;
        return (
          <View key={q.enunciado} style={{ gap: Spacing.s }}>
            <Opciones<number>
              etiqueta={`${i + 1}. ${q.enunciado}`}
              opciones={q.opciones.map((texto, k) => ({ valor: k, texto }))}
              valor={elegida === null ? [] : elegida}
              onCambio={(v) => responder(i, v as number)}
            />
            {resultado ? (
              <Aviso tipo={acierto ? 'ok' : 'alerta'}>
                <Texto style={{ fontWeight: '600' }}>
                  {acierto ? 'Correcto.' : `La respuesta es: ${q.opciones[q.correcta]}.`}
                </Texto>
                <Texto>{q.explicacion}</Texto>
              </Aviso>
            ) : null}
          </View>
        );
      })}
      {resultado ? (
        <>
          <Aviso tipo={resultado.aprobado ? 'ok' : 'alerta'}>
            <Texto>
              {resultado.correctas} de {resultado.total} correctas.{' '}
              {resultado.aprobado ? 'Aprobaste este módulo.' : 'Repasa el módulo y vuelve a intentarlo.'}
            </Texto>
          </Aviso>
          <Boton titulo="Responder de nuevo" variante="secundario" icono="refresh" onPress={reintentar} />
        </>
      ) : (
        <Boton titulo="Revisar mis respuestas" icono="checkmark-circle" deshabilitado={!completas} onPress={enviar} />
      )}

      <Separador />
      <View style={{ gap: Spacing.s }}>
        <Subtitulo>Fuentes</Subtitulo>
        {modulo.fuentes.map((fid) => {
          const f = fuenteCursoPorId(fid);
          if (!f) return null;
          return (
            <Pressable
              key={f.id}
              accessibilityRole="link"
              accessibilityLabel={`Abrir estudio: ${f.titulo}`}
              onPress={() => Linking.openURL(`https://doi.org/${f.doi}`).catch(() => undefined)}
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, gap: 2, paddingVertical: Spacing.xs })}>
              <Pequeno tono="normal">{f.cita}. {f.tipo}.</Pequeno>
              <Pequeno>{f.titulo}.</Pequeno>
              <Pequeno style={{ color: p.accent }}>PMID {f.pmid} · doi.org/{f.doi}</Pequeno>
            </Pressable>
          );
        })}
      </View>
      <Pequeno>Información general. Si tienes dudas sobre tu caso, consulta a tu equipo de salud.</Pequeno>
    </Pantalla>
  );
}
