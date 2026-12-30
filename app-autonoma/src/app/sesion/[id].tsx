import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { AVISO_HIPOGLUCEMIA, CALENTAMIENTO, CONSEJOS_SESION, PROGRAMAS, SENALES_DETENERSE, VUELTA_CALMA } from '@/content/ejercicios';
import { useIrA } from '@/hooks/use-ir-a';
import { usePaleta } from '@/hooks/use-paleta';
import { siguientePendiente } from '@/logic/avance';
import { claveEnCurso, semanaDeSesion, sesionVigente } from '@/logic/estado';
import { claveSesion, resolverEjercicio, semanaVigente, sesionesDeSemana, vueltasDeSesion } from '@/logic/programa';
import { catalogoCompleto, CUIDADO_PROPIO, esSesionPropia, letraSesionPropia, sesionesPropias } from '@/logic/propio';
import { textosConfirmacion } from '@/logic/seguridad';
import { useApp } from '@/state/app-state';
import { accesoEjercicio, programaTerminado } from '@/state/derivados';
import { Cronometro } from '@/ui/cronometro';
import { Aviso, Boton, Chip, Etiqueta, Fila, Opciones, Pantalla, Pequeno, Subtitulo, Tarjeta, Texto, Titulo } from '@/ui/kit';
import { MantenerPantalla } from '@/ui/mantener-pantalla';

export default function DetalleSesion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { estado, semana: semanaActual, alternarSesion, guardarSesionEnCurso } = useApp();
  const p = usePaleta();
  const { scrollRef, registrar, irA } = useIrA();
  if (!estado.perfil) return <Redirect href="/bienvenida" />;
  const perfil = estado.perfil;
  const programa = PROGRAMAS[perfil.ejercicio.programa];
  const catalogo = catalogoCompleto(perfil.rutina);
  const semana = semanaDeSesion(estado, perfil.ejercicio.programa, String(id), semanaActual, Date.now());
  // La sesión puede ser del programa de la app o de la rutina propia (ids con prefijo).
  const propia = esSesionPropia(String(id));
  const sesion = (propia ? sesionesPropias(perfil.rutina, semana) : sesionesDeSemana(programa, semana)).find((s) => s.id === String(id));
  if (!sesion || !accesoEjercicio(perfil)) {
    const pendiente = sesion !== undefined && perfil.seguridad.ejercicio === 'requiere_confirmacion';
    return (
      <Pantalla conBarra={false}>
        <Titulo>Esta sesión no está disponible</Titulo>
        {pendiente ? (
          <>
            <Aviso tipo="info">
              <Texto>Falta un paso: cuando {textosConfirmacion(perfil.seguridad, 'ejercicio').pendiente}, márcalo en Perfil y las sesiones se activan.</Texto>
            </Aviso>
            <Boton titulo="Ir a Perfil" variante="secundario" onPress={() => router.replace('/perfil')} />
          </>
        ) : (
          <>
            <Texto>Las sesiones de esta semana están en la pestaña Ejercicio. Si el ejercicio no está activo para ti, ahí se explica por qué.</Texto>
            <Boton titulo="Ir a Ejercicio" variante="secundario" onPress={() => router.replace('/ejercicio')} />
          </>
        )}
      </Pantalla>
    );
  }
  const vueltas = vueltasDeSesion(sesion, perfil.ejercicio.minutos);
  const clave = claveSesion(semana, sesion.id);
  const hecha = Boolean(estado.sesionesHechas[clave]);
  // Lo marcado se guarda en el estado de la app: sobrevive a recargar, a una llamada o a salir y volver a entrar.
  const claveDeAvance = claveEnCurso(perfil.ejercicio.programa, semana, sesion.id);
  const enCurso = sesionVigente(estado.sesionEnCurso, claveDeAvance, Date.now());
  const vuelta = Math.min(vueltas, enCurso?.vuelta ?? 1);
  const hechos = enCurso?.hechos ?? {};
  const guardar = (v: number, h: Record<string, boolean>) => guardarSesionEnCurso({ clave: claveDeAvance, vuelta: v, hechos: h, momento: Date.now() });
  const setVuelta = (v: number) => guardar(v, hechos);
  const claveItem = (i: number) => `${vuelta}-${i}`;
  const completadosEstaVuelta = sesion.items.filter((_, i) => hechos[claveItem(i)]).length;
  /** Marca o desmarca un ejercicio; al marcar, la pantalla pasa al siguiente pendiente, a la vuelta siguiente o a la vuelta a la calma. */
  const marcar = (i: number, listo: boolean) => {
    const nuevos = { ...hechos };
    if (listo) delete nuevos[claveItem(i)];
    else nuevos[claveItem(i)] = true;
    const siguiente = listo ? i : siguientePendiente(sesion.items.map((_, j) => Boolean(nuevos[claveItem(j)])), i);
    const pasa = siguiente === null && vuelta < vueltas;
    guardar(pasa ? vuelta + 1 : vuelta, nuevos);
    if (listo) return;
    irA(siguiente !== null ? `ejercicio-${siguiente}` : pasa ? 'vueltas' : 'calma');
  };
  const terminar = () => {
    alternarSesion(clave);
    if (!hecha && enCurso) guardarSesionEnCurso(null);
    // Al terminar, se vuelve a donde se abrió la sesión (Hoy o Ejercicio), que ya la muestra como hecha.
    if (!hecha) {
      if (router.canGoBack()) router.back();
      else router.replace('/(tabs)/ejercicio');
    }
  };

  return (
    <Pantalla conBarra={false} scrollRef={scrollRef}>
      <Stack.Screen options={{ title: propia ? `Mi rutina · sesión ${letraSesionPropia(perfil.rutina, sesion.id) ?? ''}` : `Sesión ${sesion.id}` }} />
      {/* La pantalla se usa con las manos ocupadas durante 10 a 30 minutos: no debe apagarse sola. */}
      <MantenerPantalla />
      <View style={{ gap: Spacing.s }}>
        <Etiqueta>{propia ? (perfil.rutina?.nombre ?? 'Mi rutina') : programa.nombre} · {programaTerminado(semana) ? 'última progresión' : `semana ${semanaVigente(semana)}`}</Etiqueta>
        <Titulo>{sesion.nombre}</Titulo>
        <Fila>
          {!propia ? <Chip texto={`${perfil.ejercicio.minutos} minutos`} tono="acento" /> : null}
          <Chip texto={`${vueltas} ${vueltas === 1 ? 'vuelta' : 'vueltas'}`} />
        </Fila>
      </View>

      <Tarjeta>
        <Etiqueta>Calentamiento</Etiqueta>
        <Texto>{CALENTAMIENTO}</Texto>
        <Pequeno>{CONSEJOS_SESION}</Pequeno>
        {propia ? <Pequeno>{CUIDADO_PROPIO}</Pequeno> : null}
      </Tarjeta>

      {perfil.seguridad.motivos.ejercicio.includes('insulina') ? (
        <Aviso tipo="alerta">
          <Pequeno tono="normal">{AVISO_HIPOGLUCEMIA}</Pequeno>
        </Aviso>
      ) : null}

      {/* Las señales para detenerse van antes del primer ejercicio: al final de la pantalla solo se leían al terminar. */}
      <Aviso tipo="critico">
        <Pequeno tono="normal">{SENALES_DETENERSE}</Pequeno>
      </Aviso>

      <View ref={registrar('vueltas')}>
        {vueltas > 1 ? (
          <Opciones<number>
            etiqueta={`Vuelta ${vuelta} de ${vueltas}`}
            ayuda="Haz los ejercicios en orden y repite la vuelta. Al marcar el último, la app pasa sola a la vuelta siguiente. Descansa 30 a 60 segundos entre ejercicios y 1 a 2 minutos entre vueltas."
            opciones={Array.from({ length: vueltas }, (_, i) => ({ valor: i + 1, texto: `Vuelta ${i + 1}` }))}
            valor={vuelta}
            onCambio={(v) => setVuelta(v as number)}
          />
        ) : (
          <Pequeno>Haz cada ejercicio una vez, en orden. Al marcar uno como hecho, la pantalla pasa al siguiente. Descansa 30 a 60 segundos entre ejercicios.</Pequeno>
        )}
      </View>

      {sesion.items.map((item, i) => {
        const ej = resolverEjercicio(item.ejercicio, perfil.ejercicio.materiales, catalogo);
        if (!ej) return null;
        const cambiado = ej.id !== item.ejercicio;
        const listo = Boolean(hechos[claveItem(i)]);
        return (
          <View key={`${item.ejercicio}-${i}`} ref={registrar(`ejercicio-${i}`)}>
            <Tarjeta style={listo ? { opacity: 0.8 } : undefined}>
              <Fila style={{ justifyContent: 'space-between' }}>
                <Etiqueta>Ejercicio {i + 1} de {sesion.items.length}</Etiqueta>
                {listo ? <Chip texto="Hecho" tono="ok" /> : null}
              </Fila>
              <Subtitulo>{ej.nombre}</Subtitulo>
              <Text style={[estilos.cantidad, { color: p.ink }]}>
                {item.cantidad} {item.unidad === 'reps' ? 'repeticiones' : 'segundos'}
              </Text>
              {item.unidad === 'seg' ? <Cronometro key={vuelta} segundos={item.cantidad} /> : null}
              {cambiado ? <Pequeno>Adaptado a los materiales que tienes.</Pequeno> : null}
              {ej.instrucciones.map((t) => (
                <Texto key={t}>{`•  ${t}`}</Texto>
              ))}
              {ej.cuidado ? (
                // El cuidado es la indicación de seguridad del ejercicio: va con ícono y en tinta normal, no en gris.
                <Fila style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                  <Ionicons aria-hidden name="alert-circle-outline" size={20} color={p.warn} style={{ marginTop: 1 }} />
                  <Texto style={{ flex: 1 }}>{ej.cuidado}</Texto>
                </Fila>
              ) : null}
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: listo }}
                aria-checked={listo}
                onPress={() => marcar(i, listo)}
                style={({ pressed }) => [estilos.marcar, { borderColor: listo ? p.ok : p.line, backgroundColor: listo ? p.okBg : 'transparent', opacity: pressed ? 0.85 : 1 }]}>
                <Text style={[estilos.marcarTexto, { color: listo ? p.ok : p.accent }]}>{listo ? 'Hecho en esta vuelta' : 'Marcar como hecho'}</Text>
              </Pressable>
            </Tarjeta>
          </View>
        );
      })}

      {vueltas > 1 && completadosEstaVuelta === sesion.items.length && vuelta < vueltas ? (
        <Boton titulo={`Pasar a la vuelta ${vuelta + 1}`} onPress={() => { setVuelta(vuelta + 1); irA('vueltas'); }} />
      ) : null}

      <View ref={registrar('calma')}>
        <Tarjeta>
          <Etiqueta>Vuelta a la calma</Etiqueta>
          <Texto>{VUELTA_CALMA}</Texto>
        </Tarjeta>
      </View>

      {semana < semanaActual ? (
        <Aviso tipo="info">
          <Pequeno tono="normal">
            Empezaste esta sesión antes de que cambiara la semana. Al terminarla contará en la semana anterior; en Hoy verás pendientes las sesiones de la semana nueva.
          </Pequeno>
        </Aviso>
      ) : null}

      <Boton
        titulo={hecha ? 'Marcar como no hecha' : 'Terminé esta sesión'}
        variante={hecha ? 'secundario' : 'primario'}
        icono={hecha ? undefined : 'checkmark-circle'}
        onPress={terminar}
      />
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cantidad: { fontSize: 22, lineHeight: 28, fontWeight: '800', fontVariant: ['tabular-nums'] },
  marcar: { minHeight: 44, borderWidth: 1, borderRadius: 6, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.l },
  marcarTexto: { fontSize: 16, fontWeight: '700' },
});
