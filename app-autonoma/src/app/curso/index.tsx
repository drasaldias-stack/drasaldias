import { router, Stack } from 'expo-router';
import { View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { MODULOS_CURSO, REVISION_CURSO } from '@/content/curso-menopausia';
import { aprobado } from '@/logic/curso';
import { useRegistroCurso } from '@/state/curso-state';
import { Aviso, Chip, Etiqueta, Fila, Pantalla, Pequeno, Subtitulo, Tarjeta, Texto, Titulo } from '@/ui/kit';

export default function Curso() {
  const { registro } = useRegistroCurso();
  const aprobados = MODULOS_CURSO.filter((m) => aprobado(registro, m.id)).length;
  return (
    <Pantalla conBarra={false}>
      <Stack.Screen options={{ title: 'Curso menopausia' }} />
      {REVISION_CURSO.estado === 'pendiente' ? (
        <Aviso tipo="alerta">
          <Texto>Contenido en revisión, pendiente de aprobación médica.</Texto>
        </Aviso>
      ) : null}
      <View style={{ gap: Spacing.s }}>
        <Etiqueta>Curso</Etiqueta>
        <Titulo>Perimenopausia y menopausia</Titulo>
        <Texto tono="suave">
          Ocho módulos sobre alimentación, conducta alimentaria, composición corporal, metabolismo, ejercicio, sueño y bochornos.
          Cada uno termina con acciones para la semana y una evaluación corta. Llevas {aprobados} de {MODULOS_CURSO.length} aprobados.
        </Texto>
      </View>
      {MODULOS_CURSO.map((m) => {
        const r = registro[m.id];
        const ok = aprobado(registro, m.id);
        return (
          <Tarjeta key={m.id} onPress={() => router.push(`/curso/${m.id}`)} accesible={`Abrir módulo ${m.numero}: ${m.titulo}`}>
            <Fila style={{ justifyContent: 'space-between' }}>
              <Etiqueta>Módulo {m.numero} · {m.minutos} min de lectura</Etiqueta>
              {ok ? <Chip texto="Aprobado" tono="ok" /> : r ? <Chip texto={`${r.correctas} de ${r.total}`} tono="alerta" /> : null}
            </Fila>
            <Subtitulo>{m.titulo}</Subtitulo>
            <Pequeno>{m.objetivo}</Pequeno>
          </Tarjeta>
        );
      })}
      <Pequeno>Educación general basada en estudios publicados. No reemplaza la evaluación de tu equipo de salud.</Pequeno>
    </Pantalla>
  );
}
