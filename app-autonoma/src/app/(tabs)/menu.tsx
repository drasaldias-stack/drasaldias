import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { LEVOTIROXINA_AYUNAS, LEVOTIROXINA_SUPLEMENTOS } from '@/content/clases';
import { COMPONENTES, componentePorId } from '@/content/componentes';
import { usePaleta } from '@/hooks/use-paleta';
import { listaCompras } from '@/logic/compras';
import { cambiarComponente, MINUTOS_ORGANIZACION, ordenSesion } from '@/logic/menu';
import { redondearKcal, redondearProteina } from '@/logic/nutricion';
import { NOMBRE_COMIDA, objetivoPorComida } from '@/logic/objetivo';
import { avisosSemana, cantidadPrincipal, consumoSemanal, planDelDia, textoFactor } from '@/logic/porciones';
import { textosConfirmacion } from '@/logic/seguridad';
import { COMIDAS, type Rol } from '@/logic/tipos';
import { useApp } from '@/state/app-state';
import { accesoMenu } from '@/state/derivados';
import { EditorCocina, TEXTO_EQUIPO, TEXTO_EXCLUSION } from '@/ui/editores';
import { Aviso, Boton, Chip, Etiqueta, Fila, Pantalla, Pequeno, Separador, Subtitulo, Tarjeta, Texto, Titulo } from '@/ui/kit';
import { EditorObjetivo } from '@/ui/objetivo';
import { PRIORIDAD_PAUTA } from '@/ui/propio';

const NOMBRE_ROL: Record<Rol, string> = {
  proteina: 'Proteína',
  carbohidrato: 'Cereal, legumbre o tubérculo',
  verdura: 'Verduras',
  salsa: 'Aliño o salsa',
  desayuno: 'Desayuno',
  once: 'Once',
};
const DIAS = ['Día 1', 'Día 2', 'Día 3', 'Día 4', 'Día 5'];

export default function MenuSemana() {
  const { estado, semana, menuActual, actualizarCocina, actualizarPerfil, nuevaCombinacion, reemplazarMenu } = useApp();
  const p = usePaleta();
  const perfil = estado.perfil!;
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
  const [editandoObjetivo, setEditandoObjetivo] = useState(false);
  const [confirmarOtra, setConfirmarOtra] = useState(false);
  const [sinAlternativa, setSinAlternativa] = useState<string | null>(null);
  const prefs = perfil.cocina;
  const objetivo = perfil.objetivo;

  if (!accesoMenu(perfil)) {
    return (
      <Pantalla>
        <Titulo>Menú</Titulo>
        <Aviso tipo="alerta">
          <Texto>
            {perfil.seguridad.alimentacion === 'bloqueado'
              ? 'Por tus respuestas iniciales, los menús no están disponibles en esta app. Te recomendamos la orientación de un profesional.'
              : `Falta un paso: cuando ${textosConfirmacion(perfil.seguridad, 'alimentacion').pendiente}, márcalo en Perfil y esta sección se activa.`}
          </Texto>
        </Aviso>
        {perfil.seguridad.alimentacion === 'requiere_confirmacion' ? <Boton titulo="Ir a Perfil" variante="secundario" onPress={() => router.push('/perfil')} /> : null}
      </Pantalla>
    );
  }

  const tarjetaPauta = perfil.pauta ? (
    <Tarjeta onPress={() => router.push('/pauta')} accesible={`Tu pauta: ${perfil.pauta.titulo}`}>
      <Fila style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <View style={{ flex: 1, gap: Spacing.xs }}>
          <Etiqueta>Además del menú · tu pauta</Etiqueta>
          <Subtitulo>{perfil.pauta.titulo}</Subtitulo>
          <Pequeno>
            {perfil.pauta.comidas.length} {perfil.pauta.comidas.length === 1 ? 'comida' : 'comidas'} · {perfil.pauta.origen === 'profesional' ? 'entregada por un profesional' : 'armada por ti'}
          </Pequeno>
          <Pequeno>{PRIORIDAD_PAUTA[perfil.pauta.origen]}</Pequeno>
        </View>
        <Ionicons aria-hidden name="chevron-forward" size={24} color={p.ink2} />
      </Fila>
    </Tarjeta>
  ) : (
    <Tarjeta>
      <Etiqueta>Además del menú</Etiqueta>
      <Texto>¿Tienes una pauta de tu nutricionista o una que armaste tú? Guárdala aquí para tenerla a mano junto con el menú.</Texto>
      <Pequeno>Las calorías y la proteína del día no van aquí: se definen arriba, en «Tu objetivo diario».</Pequeno>
      <Boton titulo="Agregar mi pauta" variante="secundario" icono="create-outline" onPress={() => router.push('/pauta')} />
    </Tarjeta>
  );

  const metas = objetivo ? objetivoPorComida(objetivo) : null;
  const conInsulina = perfil.seguridad.motivos.alimentacion.includes('insulina');
  const conEnfermedad = perfil.seguridad.motivos.ejercicio.includes('enfermedad');
  const editorObjetivo = (
    <EditorObjetivo
      key={perfil.inicio}
      objetivo={perfil.objetivo}
      datos={perfil.datos}
      conInsulina={conInsulina}
      conEnfermedad={conEnfermedad}
      sinIntroduccion
      onCambio={(cambios, motivo) => {
        actualizarPerfil(cambios);
        // Se cierra solo al guardar; tras «Usar esta sugerencia» los campos siguen a la vista para ajustar la proteína.
        if (motivo === 'guardar') setEditandoObjetivo(false);
      }}
    />
  );
  // El objetivo se define aquí mismo, antes del menú: sin objetivo el editor va abierto; con objetivo, un resumen y «Cambiar».
  const tarjetaObjetivo = objetivo && metas ? (
    <Tarjeta>
      <Etiqueta>Tu objetivo diario</Etiqueta>
      <Subtitulo>
        {objetivo.kcal} kcal · {objetivo.proteina} g de proteína
      </Subtitulo>
      <Pequeno>
        {objetivo.origen === 'profesional' ? 'Indicado por tu profesional' : 'Calculado con la app como punto de partida, no una indicación médica'} · repartido en{' '}
        {COMIDAS.map((c) => `${NOMBRE_COMIDA[c].toLowerCase()} ${metas[c].kcal} kcal y ${metas[c].proteina} g`).join(', ')}. Las porciones de abajo están ajustadas a este objetivo.
      </Pequeno>
      {objetivo.origen !== 'profesional' && (conInsulina || conEnfermedad) ? <Pequeno tono="alerta">Confirma estas cantidades con tu médico antes de seguirlas.</Pequeno> : null}
      {editandoObjetivo ? (
        <>
          <Separador />
          {editorObjetivo}
          <Boton titulo="Cerrar" variante="secundario" onPress={() => setEditandoObjetivo(false)} />
        </>
      ) : (
        <Boton titulo="Cambiar objetivo" variante="secundario" icono="create-outline" onPress={() => setEditandoObjetivo(true)} />
      )}
    </Tarjeta>
  ) : perfil.objetivoOmitido ? (
    <Tarjeta>
      <Etiqueta>Tu objetivo diario</Etiqueta>
      <Texto>Sin objetivo, el menú muestra porciones base iguales para todas las personas.</Texto>
      <Boton titulo="Definir objetivo" variante="secundario" icono="create-outline" onPress={() => actualizarPerfil({ objetivoOmitido: false })} />
    </Tarjeta>
  ) : (
    <Tarjeta>
      <Etiqueta>Antes de armar tu semana</Etiqueta>
      <Subtitulo>Tu objetivo diario</Subtitulo>
      <Texto>
        Escribe cuántas calorías y cuánta proteína te indicó tu médico o nutricionista para el día, o calcula una sugerencia con tus datos. Con eso el menú ajusta las porciones de las cuatro comidas. Si lo dejas vacío, el menú muestra porciones base iguales para todas las personas.
      </Texto>
      {editorObjetivo}
      <Boton titulo="Seguir sin objetivo por ahora" variante="secundario" onPress={() => actualizarPerfil({ objetivoOmitido: true })} />
    </Tarjeta>
  );

  const resumenFiltros = [
    `${prefs.minutos} min`,
    `${prefs.personas} ${prefs.personas === 1 ? 'persona' : 'personas'}`,
    prefs.patron === 'vegetariano' ? 'Vegetariano' : 'Como de todo',
    ...prefs.equipos.map((e) => TEXTO_EQUIPO[e]),
    ...prefs.exclusiones.map((e) => `Sin ${TEXTO_EXCLUSION[e].toLowerCase()}`),
  ];

  const cambiar = (rol: Rol, id: string) => {
    if (!menuActual?.ok) return;
    const nuevo = cambiarComponente(menuActual.menu, prefs, COMPONENTES, rol, id);
    if (nuevo) {
      setSinAlternativa(null);
      reemplazarMenu(nuevo);
    } else {
      setSinAlternativa(id);
    }
  };

  const plan = menuActual?.ok ? planDelDia(menuActual.menu, COMPONENTES, objetivo) : null;
  const consumo = menuActual?.ok ? consumoSemanal(menuActual.menu, COMPONENTES, objetivo) : null;
  // Solo cuentan los productos de la lista vigente: las marcas de un menú anterior siguen guardadas.
  const hayCompras =
    menuActual?.ok && consumo
      ? listaCompras(menuActual.menu, COMPONENTES, prefs.personas, consumo).categorias.some((c) => c.items.some((i) => estado.compras[`${semana}|${i.clave}`]))
      : false;
  const avisos = plan ? avisosSemana(plan, COMPONENTES, prefs) : [];
  const nutricion = (n: { kcal: number; proteina: number }) => `≈ ${redondearKcal(n.kcal)} kcal · ${redondearProteina(n.proteina)} g de proteína`;

  return (
    <Pantalla>
      <View style={{ gap: Spacing.s }}>
        <Etiqueta>Cocina una vez, come 5 días</Etiqueta>
        <Titulo>Menú de la semana</Titulo>
      </View>

      {tarjetaObjetivo}
      {tarjetaPauta}

      <Tarjeta>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: filtrosAbiertos }}
          aria-expanded={filtrosAbiertos}
          onPress={() => setFiltrosAbiertos((v) => !v)}
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 }}>
          <Subtitulo>Tus filtros</Subtitulo>
          <Fila>
            <Texto tono="acento" style={{ fontWeight: '700' }}>{filtrosAbiertos ? 'Listo' : 'Cambiar'}</Texto>
            <Ionicons aria-hidden name={filtrosAbiertos ? 'chevron-up' : 'chevron-down'} size={18} color={p.accent} />
          </Fila>
        </Pressable>
        {filtrosAbiertos ? (
          <>
            <Pequeno>Los cambios se aplican al instante al menú de abajo.</Pequeno>
            <EditorCocina valor={prefs} onCambio={actualizarCocina} />
          </>
        ) : (
          <Fila>{resumenFiltros.map((t) => <Chip key={t} texto={t} />)}</Fila>
        )}
      </Tarjeta>

      {!menuActual?.ok || !plan || !consumo ? (
        <Aviso tipo="alerta">
          <Texto>
            Con tus filtros no hay recetas suficientes de {NOMBRE_ROL[menuActual?.ok === false ? menuActual.rolSinOpciones : 'proteina'].toLowerCase()}. Quita alguna exclusión o suma equipamiento.
          </Texto>
        </Aviso>
      ) : (
        <>
          <Tarjeta>
            <Fila style={{ justifyContent: 'space-between' }}>
              <Subtitulo>Sesión de cocina</Subtitulo>
              <Chip texto={`${menuActual.menu.minutos} min`} tono={menuActual.menu.excede > 0 ? 'alerta' : 'ok'} />
            </Fila>
            <Pequeno>Minutos de trabajo activo, incluidos {MINUTOS_ORGANIZACION} para organizarte y limpiar. Lo que está en el horno o la olla avanza mientras preparas lo demás.</Pequeno>
            <Pequeno>
              Los días de refrigeración se cuentan desde que cocinas: cocina el día anterior al día 1 (por ejemplo, el domingo si empiezas el lunes). Si cocinas antes, congela también lo que comerás desde el cuarto día.
            </Pequeno>
            {menuActual.menu.excede > 0 ? (
              <Aviso tipo="alerta">
                <Pequeno tono="normal">
                  {menuActual.menu.excedePorHuevo
                    ? `Para no repetir huevo en varias comidas del día, este menú toma ${menuActual.menu.excede} minutos más de lo que elegiste; para que quepa, elige más tiempo, suma equipamiento o quita alguna exclusión.`
                    : `Con tu equipamiento y exclusiones, el menú más rápido toma ${menuActual.menu.excede} minutos más de lo que elegiste.`}
                </Pequeno>
              </Aviso>
            ) : null}
            {confirmarOtra ? (
              <>
                <Pequeno tono="alerta">Ya marcaste productos en la lista de compras de esta semana. Otra combinación cambia todo el menú y la lista, y no se puede volver a la actual.</Pequeno>
                <Boton titulo="Sí, cambiar todo el menú" variante="peligro" onPress={() => { nuevaCombinacion(); setConfirmarOtra(false); }} />
                <Boton titulo="Cancelar" variante="secundario" onPress={() => setConfirmarOtra(false)} />
              </>
            ) : (
              <Boton titulo="Otra combinación" variante="secundario" icono="refresh" onPress={() => (hayCompras ? setConfirmarOtra(true) : nuevaCombinacion())} />
            )}
            <Boton titulo="Ver lista de compras" variante="secundario" icono="cart-outline" onPress={() => router.push('/compras')} />
          </Tarjeta>

          <Subtitulo>Qué cocinar, en este orden</Subtitulo>
          <Pequeno>Empieza por lo que pasa más tiempo solo en el horno o la olla. Las cantidades de cada receta ya están escaladas a lo que se come en la semana.</Pequeno>
          {ordenSesion(menuActual.menu, COMPONENTES).map(({ c, doble }, i) => (
            <Tarjeta key={c.id}>
              <Fila style={{ justifyContent: 'space-between' }}>
                <Etiqueta>{`${i + 1}. ${NOMBRE_ROL[c.rol]}`}</Etiqueta>
                <Chip texto={`${c.minutosActivos + (doble ? 5 : 0)} min activos`} />
              </Fila>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Ver receta: ${c.nombre}`}
                onPress={() => router.push(`/receta/${c.id}`)}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.s, minHeight: 44 }}>
                <Subtitulo style={{ textDecorationLine: 'underline', flex: 1 }}>{c.nombre}</Subtitulo>
                <Ionicons aria-hidden name="chevron-forward" size={22} color={p.ink2} />
              </Pressable>
              <Pequeno>
                {textoFactor(consumo.get(c.id) ?? c.porciones)} por persona esta semana. Dura {c.refrigeradorDias} días refrigerado{c.congelable ? ' y se puede congelar' : ''}.
              </Pequeno>
              {sinAlternativa === c.id ? <Pequeno tono="alerta">No hay otra receta que calce con tus filtros y tu tiempo. Quita alguna exclusión, suma equipamiento o elige más tiempo.</Pequeno> : null}
              <Fila>
                <Boton titulo="Otra receta" variante="secundario" icono="swap-horizontal" onPress={() => cambiar(c.rol, c.id)} />
              </Fila>
            </Tarjeta>
          ))}

          <Subtitulo>Tu semana</Subtitulo>
          <Pequeno>
            Cuatro comidas al día: desayuno, almuerzo, once y cena. El día 1 es el primer día que comes del menú: si cocinas el domingo, el día 1 es el lunes.
            {objetivo ? ' Las cantidades son por persona y en crudo, como se compran.' : ''}
          </Pequeno>
          <Aviso tipo="info">
            <Texto style={{ fontWeight: '700' }}>Si tomas levotiroxina</Texto>
            <Pequeno tono="normal">{LEVOTIROXINA_AYUNAS}</Pequeno>
            <Pequeno tono="normal">{LEVOTIROXINA_SUPLEMENTOS}</Pequeno>
          </Aviso>
          {plan.map((d) => (
            <Tarjeta key={d.dia}>
              <Etiqueta tono="acento">{DIAS[d.dia - 1]}</Etiqueta>
              {d.comidas.map((comida, i) => {
                const corta = comida.proteinaCorta || comida.energiaCorta || comida.energiaExcede;
                return (
                  <View key={comida.comida} style={{ gap: Spacing.xs }}>
                    {i > 0 ? <Separador /> : null}
                    <Fila style={{ justifyContent: 'space-between' }}>
                      <Texto style={{ fontWeight: '700' }}>{NOMBRE_COMIDA[comida.comida]}</Texto>
                      {objetivo && comida.meta ? (
                        <Pequeno tono={corta ? 'alerta' : 'suave'}>
                          {nutricion(comida.total)}
                          {corta ? ` (previstos ${comida.meta.kcal} kcal · ${comida.meta.proteina} g)` : ''}
                        </Pequeno>
                      ) : null}
                    </Fila>
                    {comida.porciones.map((porcion) => {
                      const c = componentePorId(porcion.id);
                      if (!c) return null;
                      const conCantidad = c.rol !== 'verdura' && c.rol !== 'salsa';
                      const detalle = objetivo ? ` · ${textoFactor(porcion.factor)}${conCantidad ? ` (${cantidadPrincipal(c, porcion.factor)})` : ''}` : '';
                      return (
                        <Texto key={porcion.id}>
                          {c.nombre}
                          {detalle}
                        </Texto>
                      );
                    })}
                  </View>
                );
              })}
              {objetivo ? (
                <>
                  <Separador />
                  <Pequeno tono="normal">
                    Total del día {nutricion(d.total)} (objetivo {objetivo.kcal} kcal · {objetivo.proteina} g).
                  </Pequeno>
                </>
              ) : null}
              {d.congelados.length > 0 ? (
                <Fila style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                  <Ionicons aria-hidden name="snow-outline" size={18} color={p.accent} />
                  <Pequeno style={{ flex: 1 }}>
                    Congela el mismo día que cocinas y pásalo al refrigerador la noche anterior: {d.congelados.map((id) => componentePorId(id)?.nombre ?? id).join(', ')}.
                  </Pequeno>
                </Fila>
              ) : null}
            </Tarjeta>
          ))}
          {avisos.length > 0 ? (
            <Aviso tipo="alerta">
              <Texto style={{ fontWeight: '700' }}>Comidas que no cuadran con tu objetivo</Texto>
              {avisos.map((a) => (
                <Pequeno key={a.clave} tono="normal">
                  {a.texto}
                </Pequeno>
              ))}
              <Pequeno tono="normal">Si se repite semana a semana, pide a tu equipo de salud que ajuste las cantidades o cambia la receta con «Otra receta».</Pequeno>
            </Aviso>
          ) : null}
          <Pequeno>
            {objetivo
              ? 'Las cantidades son aproximadas: los valores de energía y proteína de los alimentos son de referencia, incluyen el aceite de cada receta, y las porciones se redondean a cuartos. La verdura no se dimensiona: sirve al menos la porción indicada y agrega más verdura si quieres llenar la mitad del plato.'
              : 'Arma el plato con la mitad de verduras, un cuarto de proteína y un cuarto de cereal, legumbre o tubérculo.'}
          </Pequeno>
          <Boton titulo="Ver lista de compras" icono="cart-outline" onPress={() => router.push('/compras')} />
        </>
      )}
    </Pantalla>
  );
}
