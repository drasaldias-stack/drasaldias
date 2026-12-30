import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { TextInput, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useIrA } from '@/hooks/use-ir-a';
import { usePaleta } from '@/hooks/use-paleta';
import { usePasos } from '@/hooks/use-pasos';
import { hoyISO } from '@/logic/programa';
import { declaroInsulina, evaluarSeguridad } from '@/logic/seguridad';
import type { DatosCalculo, Objetivo, PreferenciasCocina, PreferenciasEjercicio, RespuestasSeguridad, ResultadoSeguridad } from '@/logic/tipos';
import { COCINA_INICIAL, EJERCICIO_INICIAL, useApp } from '@/state/app-state';
import { EditorCocina, EditorEjercicio } from '@/ui/editores';
import { EditorObjetivo, type BorradorObjetivo } from '@/ui/objetivo';
import { Aviso, Boton, Cinta, Etiqueta, Pantalla, Pequeno, SiNo, Subtitulo, Tarjeta, Texto, Titulo } from '@/ui/kit';
import { RestaurarRespaldo } from '@/ui/respaldo';

type Paso = 'inicio' | 'restaurar' | 'seguridad' | 'resultado' | 'cocina' | 'objetivo' | 'ejercicio';

const mismoConjunto = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));

export const PREGUNTAS: { clave: keyof RespuestasSeguridad; texto: string }[] = [
  { clave: 'mayorEdad', texto: '¿Tienes 18 años o más?' },
  { clave: 'embarazoLactancia', texto: '¿Estás embarazada o amamantando?' },
  {
    clave: 'sintomasEsfuerzo',
    texto:
      '¿Has tenido dolor o presión en el pecho, cuello, mandíbula o brazos; falta de aire en reposo o con esfuerzos pequeños; mareos o desmayos con el esfuerzo; o palpitaciones o latidos irregulares que te preocupen?',
  },
  {
    clave: 'enfermedadConocida',
    texto:
      '¿Tienes diagnóstico de enfermedad del corazón o de los vasos sanguíneos (por ejemplo infarto, angina, insuficiencia cardiaca, accidente cerebrovascular o arterias tapadas en las piernas), diabetes o enfermedad renal?',
  },
  { clave: 'insulinaSulfonilurea', texto: '¿Usas insulina o pastillas para la diabetes del grupo de las sulfonilureas (por ejemplo glibenclamida o glimepirida)?' },
  {
    clave: 'conductaAlimentaria',
    texto:
      '¿Has tenido atracones con sensación de pérdida de control, o has usado vómitos, laxantes, ayunos largos o ejercicio excesivo para compensar lo que comes?',
  },
];

export default function Bienvenida() {
  const { estado, guardarPerfil, actualizarPerfil, borrarTodo, restaurarEstado } = useApp();
  const p = usePaleta();
  const { modo } = useLocalSearchParams<{ modo?: string }>();
  const perfilActual = estado.perfil;
  // Desde Perfil se entra en modo "revisar": solo se repiten las preguntas y se conservan fecha de inicio, nombre y preferencias.
  const revisar = modo === 'seguridad' && perfilActual != null;

  const { paso, ir: setPaso, cerrar, reiniciar } = usePasos<Paso>(revisar ? 'seguridad' : 'inicio');
  const [respuestas, setRespuestas] = useState<Partial<RespuestasSeguridad>>({});
  const [intento, setIntento] = useState(false);
  const [resultado, setResultado] = useState<ResultadoSeguridad | null>(null);
  const [nombre, setNombre] = useState(perfilActual?.nombre ?? '');
  const [cocina, setCocina] = useState<PreferenciasCocina>(perfilActual?.cocina ?? COCINA_INICIAL);
  const [ejercicio, setEjercicio] = useState<PreferenciasEjercicio>(perfilActual?.ejercicio ?? EJERCICIO_INICIAL);
  // Objetivo diario (opcional) y datos corporales escritos en el registro; se guardan con el perfil al crear el plan.
  const [objetivo, setObjetivo] = useState<Objetivo | null>(null);
  const [datos, setDatos] = useState<DatosCalculo | null>(null);
  const borradorObjetivo = useRef<BorradorObjetivo | null>(null);

  const { scrollRef, registrar, irA } = useIrA();
  const recienGuardado = useRef(false);

  // Con un perfil ya creado, esta pantalla solo se usa para revisar respuestas; por URL o enlace profundo vuelve a Hoy.
  if (perfilActual && !revisar && !recienGuardado.current) return <Redirect href="/" />;

  const pendientes = PREGUNTAS.filter((q) => respuestas[q.clave] === undefined);
  const volverAPerfil = () => cerrar(() => (router.canGoBack() ? router.back() : router.replace('/perfil')));

  const terminar = (seg: ResultadoSeguridad) => {
    if (revisar && perfilActual) {
      // Una confirmación ya marcada se conserva si lo que debe confirmarse no cambió.
      const previo = perfilActual.seguridad;
      // Un estado guardado sin motivos (versión anterior) solo puede comparar el estado de acceso.
      const igual = (sec: 'ejercicio' | 'alimentacion') =>
        previo[sec] === seg[sec] && (previo.motivos[sec].length === 0 || mismoConjunto(previo.motivos[sec], seg.motivos[sec]));
      actualizarPerfil({
        seguridad: seg,
        confirmaEjercicio: igual('ejercicio') && perfilActual.confirmaEjercicio,
        confirmaAlimentacion: igual('alimentacion') && perfilActual.confirmaAlimentacion,
      });
      volverAPerfil();
      return;
    }
    recienGuardado.current = true;
    guardarPerfil({
      nombre: nombre.trim(),
      inicio: hoyISO(),
      seguridad: seg,
      confirmaEjercicio: false,
      confirmaAlimentacion: false,
      cocina,
      ejercicio,
      pauta: null,
      rutina: null,
      // El objetivo solo se guarda si los menús quedan activos: si falta la confirmación médica (insulina o
      // sulfonilureas), se define después en Perfil, igual que el resto de esa sección.
      objetivo: seg.alimentacion === 'ok' ? objetivo : null,
      datos: seg.alimentacion === 'ok' ? datos : null,
      // Quien ya vio el paso del objetivo y siguió sin él no vuelve a encontrarse el formulario abierto en Menú.
      objetivoOmitido: seg.alimentacion === 'ok' && objetivo === null,
    });
    cerrar(() => router.replace('/'));
  };

  const siguienteTrasSeguridad = (seg: ResultadoSeguridad) => {
    if (revisar) return terminar(seg);
    if (seg.alimentacion !== 'bloqueado') return setPaso('cocina');
    if (seg.ejercicio !== 'bloqueado') return setPaso('ejercicio');
    return terminar(seg);
  };

  // Pasos: seguridad; cocina (si la alimentación no está bloqueada); objetivo (solo si los menús quedan activos sin
  // confirmación pendiente); ejercicio (si no está bloqueado).
  const conObjetivo = resultado?.alimentacion === 'ok';
  const totalPasos = resultado ? 1 + (resultado.alimentacion !== 'bloqueado' ? 1 : 0) + (conObjetivo ? 1 : 0) + (resultado.ejercicio !== 'bloqueado' ? 1 : 0) : 4;
  const pasoObjetivo = 3;
  const trasCocina = () => {
    if (conObjetivo) return setPaso('objetivo');
    if (resultado && resultado.ejercicio !== 'bloqueado') return setPaso('ejercicio');
    if (resultado) terminar(resultado);
  };

  const campoNombre = (
    <View style={{ gap: Spacing.s }}>
      <Subtitulo>¿Cómo te llamamos?</Subtitulo>
      <TextInput
        value={nombre}
        onChangeText={setNombre}
        placeholder="Tu nombre (opcional)"
        placeholderTextColor={p.ink2}
        autoComplete="given-name"
        accessibilityLabel="Tu nombre"
        style={{ borderWidth: 1, borderColor: p.line, borderRadius: 6, padding: 12, fontSize: 16, color: p.ink, backgroundColor: p.surface, minHeight: 46 }}
      />
    </View>
  );

  if (paso === 'inicio') {
    return (
      <Pantalla key={paso}>
        <Etiqueta tono="acento">Ruta 90</Etiqueta>
        <Titulo>Empieza a moverte y a comer mejor, a tu ritmo</Titulo>
        <Cinta semana={0} decorativa />
        <Texto>Durante 12 semanas tendrás:</Texto>
        <Tarjeta>
          <Texto>Una clase corta cada semana.</Texto>
          <Texto>Tres sesiones de ejercicio en casa, de 10, 20 o 30 minutos.</Texto>
          <Texto>Un menú para cocinar una vez a la semana según tu tiempo, tu cocina y lo que no comes, con su lista de compras.</Texto>
        </Tarjeta>
        <Aviso>
          <Pequeno tono="normal">
            Esta app entrega educación general y no reemplaza la atención de un profesional de la salud. Tus respuestas, preferencias y avances se guardan solo en este dispositivo.
          </Pequeno>
        </Aviso>
        <Boton titulo="Empezar" onPress={() => setPaso('seguridad')} />
        <Boton titulo="Tengo un código de respaldo" variante="secundario" icono="key-outline" onPress={() => setPaso('restaurar')} />
      </Pantalla>
    );
  }

  if (paso === 'restaurar') {
    return (
      <Pantalla key={paso}>
        <Etiqueta>Código de respaldo</Etiqueta>
        <Titulo>Recupera tu avance</Titulo>
        <Texto tono="suave">Pega el código de respaldo que creaste en Perfil en tu otro navegador o teléfono. Se restauran tus respuestas, tus preferencias, tu pauta y tu rutina si las tenías, y el avance que tenías el día en que creaste el código.</Texto>
        <RestaurarRespaldo
          alRestaurar={(e) => {
            recienGuardado.current = true;
            restaurarEstado(e);
            cerrar(() => router.replace('/'));
          }}
        />
        <Boton titulo="Volver" variante="secundario" onPress={() => setPaso('inicio')} />
      </Pantalla>
    );
  }

  if (paso === 'seguridad') {
    return (
      <Pantalla key={paso} scrollRef={scrollRef}>
        {revisar ? <Etiqueta>Revisar mis respuestas</Etiqueta> : <Etiqueta>Paso 1</Etiqueta>}
        <Titulo>{revisar ? 'Actualiza tus respuestas' : 'Antes de empezar'}</Titulo>
        <Texto tono="suave">
          {revisar
            ? 'Solo cambian tus respuestas de seguridad. Tu semana, tu nombre y tus preferencias se conservan.'
            : 'Estas preguntas sirven para saber si puedes usar la app sin supervisión. Tus respuestas no salen de tu dispositivo.'}
        </Texto>
        {!revisar ? campoNombre : null}
        {PREGUNTAS.map((q) => {
          const falta = intento && respuestas[q.clave] === undefined;
          return (
            <View key={q.clave} ref={registrar(q.clave)} style={{ gap: Spacing.xs }}>
              <SiNo pregunta={q.texto} valor={respuestas[q.clave]} onCambio={(v) => setRespuestas((r) => ({ ...r, [q.clave]: v }))} />
              {falta ? <Pequeno tono="alerta">Falta responder esta pregunta.</Pequeno> : null}
            </View>
          );
        })}
        {intento && pendientes.length > 0 ? (
          <View accessibilityLiveRegion="assertive">
            <Pequeno tono="alerta">{pendientes.length === 1 ? 'Te falta 1 pregunta.' : `Te faltan ${pendientes.length} preguntas.`}</Pequeno>
          </View>
        ) : null}
        <Boton
          titulo="Continuar"
          onPress={() => {
            if (pendientes.length > 0) {
              setIntento(true);
              irA(pendientes[0].clave, true);
              return;
            }
            const seg = evaluarSeguridad(respuestas as RespuestasSeguridad);
            setResultado(seg);
            if (revisar || !seg.apta || seg.mensajes.length > 0) setPaso('resultado');
            else siguienteTrasSeguridad(seg);
          }}
        />
        {revisar ? <Boton titulo="Cancelar" variante="secundario" onPress={volverAPerfil} /> : null}
      </Pantalla>
    );
  }

  if (paso === 'resultado' && resultado) {
    if (!resultado.apta) {
      return (
        <Pantalla key={paso}>
          <Titulo>Esta app no es para ti por ahora</Titulo>
          {resultado.mensajes.map((m) => (
            <Aviso key={m} tipo="alerta"><Texto>{m}</Texto></Aviso>
          ))}
          {revisar ? (
            <Texto tono="suave">Estas respuestas no se guardaron. Puedes corregirlas, volver a Perfil sin cambios o borrar tus datos de este dispositivo.</Texto>
          ) : null}
          <Boton titulo={revisar ? 'Corregir respuestas' : 'Volver'} variante="secundario" onPress={() => setPaso('seguridad')} />
          {revisar ? <Boton titulo="Cancelar sin cambios" variante="secundario" onPress={volverAPerfil} /> : null}
          {revisar ? (
            <Boton
              titulo="Borrar mis datos y salir"
              variante="peligro"
              onPress={() => {
                borrarTodo();
                setRespuestas({});
                setResultado(null);
                // También lo que esta pantalla había cargado del perfil: el registro nuevo parte en blanco.
                setNombre('');
                setCocina(COCINA_INICIAL);
                setEjercicio(EJERCICIO_INICIAL);
                reiniciar('inicio');
              }}
            />
          ) : null}
        </Pantalla>
      );
    }
    const quedaPendiente = resultado.ejercicio === 'requiere_confirmacion' || resultado.alimentacion === 'requiere_confirmacion';
    return (
      <Pantalla key={paso}>
        <Titulo>Lo que debes saber</Titulo>
        {resultado.mensajes.map((m) => (
          <Aviso key={m} tipo="alerta"><Texto>{m}</Texto></Aviso>
        ))}
        {revisar && resultado.mensajes.length === 0 ? (
          <Aviso tipo="info">
            <Texto>Con estas respuestas no hay restricciones: el ejercicio y los menús quedan activos sin confirmaciones pendientes. Revisa que hayas contestado bien antes de guardar.</Texto>
          </Aviso>
        ) : null}
        {revisar && perfilActual && declaroInsulina(perfilActual.seguridad) && respuestas.insulinaSulfonilurea === false ? (
          <Aviso tipo="alerta">
            <Texto>Antes indicaste que usas insulina o sulfonilureas y ahora no. Si guardas, la app deja de mostrarte los avisos sobre la glucosa.</Texto>
          </Aviso>
        ) : null}
        {!revisar || quedaPendiente ? (
          <Texto tono="suave">
            {[
              !revisar ? 'Puedes seguir y usar lo que está disponible para ti.' : null,
              quedaPendiente ? 'Las secciones pendientes de confirmación se activan desde Perfil.' : null,
              revisar ? 'Si cambió lo que debes confirmar, tendrás que marcarlo de nuevo.' : null,
            ].filter(Boolean).join(' ')}
          </Texto>
        ) : null}
        <Boton titulo={revisar ? 'Guardar respuestas' : 'Continuar'} onPress={() => siguienteTrasSeguridad(resultado)} />
        <Boton titulo="Corregir respuestas" variante="secundario" onPress={() => setPaso('seguridad')} />
      </Pantalla>
    );
  }

  if (paso === 'cocina') {
    return (
      <Pantalla key={paso}>
        <Etiqueta>Paso 2 de {totalPasos}</Etiqueta>
        <Titulo>Tu cocina</Titulo>
        <EditorCocina valor={cocina} onCambio={setCocina} />
        <Boton titulo={conObjetivo || (resultado && resultado.ejercicio !== 'bloqueado') ? 'Continuar' : 'Crear mi plan'} onPress={trasCocina} />
        <Boton titulo="Volver a las preguntas" variante="secundario" onPress={() => setPaso('seguridad')} />
      </Pantalla>
    );
  }

  if (paso === 'objetivo') {
    const ultimo = !(resultado && resultado.ejercicio !== 'bloqueado');
    const seguir = () => (ultimo ? resultado && terminar(resultado) : setPaso('ejercicio'));
    return (
      <Pantalla key={paso}>
        <Etiqueta>Paso {pasoObjetivo} de {totalPasos}</Etiqueta>
        <Titulo>Tu objetivo diario</Titulo>
        <Pequeno>Opcional. Si tu médico o nutricionista te indicó cuántas calorías y cuánta proteína comer al día, escríbelas aquí; el menú ajustará las porciones de las cuatro comidas. También puedes calcular una sugerencia con tus datos, o dejarlo para después y definirlo en Menú o en Perfil.</Pequeno>
        <EditorObjetivo
          objetivo={objetivo}
          datos={datos}
          conInsulina={resultado?.motivos.alimentacion.includes('insulina') ?? false}
          conEnfermedad={resultado?.motivos.ejercicio.includes('enfermedad') ?? false}
          autoguardar
          sinIntroduccion
          borrador={borradorObjetivo}
          onCambio={(c) => {
            if (c.objetivo !== undefined) setObjetivo(c.objetivo);
            if (c.datos !== undefined) setDatos(c.datos);
          }}
        />
        <Boton titulo={objetivo ? (ultimo ? 'Crear mi plan' : 'Continuar') : ultimo ? 'Crear mi plan sin objetivo' : 'Continuar sin objetivo'} onPress={seguir} />
        <Boton titulo="Volver a mi cocina" variante="secundario" onPress={() => setPaso('cocina')} />
      </Pantalla>
    );
  }

  return (
    <Pantalla key={paso}>
      <Etiqueta>Paso {totalPasos} de {totalPasos}</Etiqueta>
      <Titulo>Tu ejercicio</Titulo>
      <EditorEjercicio valor={ejercicio} onCambio={setEjercicio} />
      <Boton titulo="Crear mi plan" onPress={() => resultado && terminar(resultado)} />
      <Boton titulo="Volver al paso anterior" variante="secundario" onPress={() => setPaso(conObjetivo ? 'objetivo' : resultado?.alimentacion !== 'bloqueado' ? 'cocina' : 'seguridad')} />
    </Pantalla>
  );
}
