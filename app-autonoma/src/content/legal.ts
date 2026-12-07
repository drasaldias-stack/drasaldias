// Política de privacidad y condiciones de uso de Ruta 90.
//
// BORRADOR SUJETO A REVISIÓN LEGAL. Lo redactó un asistente a partir de lo que el código hace con los
// datos (diciembre de 2026) y de los textos legales citados en `FUENTES_LEGALES`; no lo ha revisado un
// abogado. Antes de publicar hay que completar los datos entre corchetes y obtener esa revisión.
//
// Es la única fuente de los dos textos: las pantallas `/privacidad` y `/condiciones` los muestran y
// `scripts/legal-md.js` genera desde aquí `legal/privacidad.md` y `legal/condiciones.md`
// (`npm run legal:md`). Una prueba exige que los archivos estén al día.
//
// Si la app cambia lo que hace con los datos (videos alojados, cuentas, pagos, analítica, otro
// alojamiento), estos textos deben cambiar en el mismo commit.

export type BloqueLegal = { tipo: 'parrafo'; texto: string } | { tipo: 'lista'; items: string[] };

export type SeccionLegal = { titulo: string; bloques: BloqueLegal[] };

export type FuenteLegal = { texto: string; url: string };

export type DocumentoLegal = {
  id: 'privacidad' | 'condiciones';
  titulo: string;
  /** Versión del texto, no de la app. */
  version: string;
  /** Fecha de esta versión del texto, AAAA-MM-DD. */
  fecha: string;
  borrador: boolean;
  secciones: SeccionLegal[];
  fuentes: FuenteLegal[];
};

export const AVISO_BORRADOR =
  'Borrador sujeto a revisión legal. Este texto todavía no es la versión vigente: falta completar la identidad y el contacto de quien responde por la app y que lo revise un abogado.';

const p = (texto: string): BloqueLegal => ({ tipo: 'parrafo', texto });
const l = (...items: string[]): BloqueLegal => ({ tipo: 'lista', items });

// Datos que faltan. Se muestran tal cual, entre corchetes, mientras el texto sea borrador.
const RESPONSABLE = '[Nombre o razón social de quien ofrece Ruta 90]';
const RUT = '[RUT]';
const DOMICILIO = '[Domicilio]';
const CONTACTO = '[Correo electrónico de contacto]';

export const FUENTES_LEGALES: FuenteLegal[] = [
  {
    texto: 'Ley 19.628, sobre protección de la vida privada (texto vigente). Biblioteca del Congreso Nacional.',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=141599',
  },
  {
    texto: 'Ley 21.719, que regula la protección y el tratamiento de los datos personales y crea la Agencia de Protección de Datos Personales. Diario Oficial, 13 de diciembre de 2024.',
    url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2024/12/13/44023/01/2583630.pdf',
  },
  {
    texto: 'Ley 21.855, que modifica la Ley 21.719 y fija su entrada en vigencia el 15 de octubre de 2027. Diario Oficial, 23 de noviembre de 2026.',
    url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf',
  },
];

const FUENTE_GITHUB_PAGES: FuenteLegal = {
  texto: 'GitHub Docs, «What is GitHub Pages?», sección sobre recopilación de datos.',
  url: 'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages',
};

const FUENTE_GITHUB_PRIVACIDAD: FuenteLegal = {
  texto: 'Declaración de privacidad de GitHub.',
  url: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
};

export const PRIVACIDAD: DocumentoLegal = {
  id: 'privacidad',
  titulo: 'Política de privacidad',
  version: '0.1',
  fecha: '2026-12-07',
  borrador: true,
  secciones: [
    {
      titulo: 'En pocas palabras',
      bloques: [
        p('Ruta 90 funciona sin cuenta y sin servidor propio. Lo que escribes y marcas en la app se guarda solo en tu navegador o en tu teléfono. No lo recibimos, no tenemos copia y no podemos verlo, corregirlo ni recuperarlo.'),
        p('Parte de esa información es sobre tu salud. La ley chilena la considera un dato sensible. Por eso esta política explica qué se guarda, dónde, qué sale de tu dispositivo y cómo borrarlo.'),
      ],
    },
    {
      titulo: 'Quién responde por la app',
      bloques: [
        p(`${RESPONSABLE}, RUT ${RUT}, con domicilio en ${DOMICILIO}. Para cualquier consulta sobre esta política o sobre tus datos, escribe a ${CONTACTO}.`),
      ],
    },
    {
      titulo: 'Qué datos guarda la app en tu dispositivo',
      bloques: [
        p('Según lo que uses, la app guarda:'),
        l(
          'Tu nombre, si decides escribirlo. Es opcional.',
          'El resultado de las preguntas de seguridad del inicio: qué secciones quedan activas, pendientes de autorización médica o desactivadas, y los avisos que lo explican. Esos avisos nombran la condición que motivó cada restricción, por ejemplo embarazo o lactancia, problemas con la comida, diabetes con insulina o sulfonilureas, síntomas al hacer esfuerzo, o enfermedad del corazón, de los vasos sanguíneos, diabetes o enfermedad renal. Las respuestas una a una no se guardan.',
          'Si marcaste que ya hablaste con tu médico para usar los menús o el ejercicio.',
          'Tus preferencias de cocina (tiempo, equipamiento, patrón de alimentación, alimentos que no comes y número de personas) y de ejercicio (programa, minutos y materiales).',
          'Tu objetivo diario de calorías y proteína y, si usaste la calculadora, tus datos corporales: sexo, edad, peso, talla y nivel de actividad.',
          'Tu pauta de alimentación y tu rutina de ejercicio propias, si las cargaste, con todo el texto que escribiste y el enlace a tu documento. Ese texto puede incluir indicaciones, dosis o diagnósticos si tú los escribes.',
          'Tu avance: fecha de inicio, sesiones, clases y caminatas marcadas, el menú de la semana y la fecha del último código de respaldo que copiaste.',
        ),
      ],
    },
    {
      titulo: 'Dónde se guardan y quién puede verlos',
      bloques: [
        p('Se guardan en el almacenamiento local del navegador (si usas la app en la web) o del teléfono. La app no los envía a ningún servidor, ni nuestro ni de terceros.'),
        p('La app no cifra estos datos. Cualquier persona que use tu teléfono o tu navegador con tu sesión abierta puede abrir la app y verlos. Te recomendamos proteger tu dispositivo con bloqueo de pantalla y no usar la app en un computador compartido.'),
        p('Algunos navegadores borran los datos de un sitio que no se visita por un tiempo, y borrar el historial o los datos de navegación también los elimina. Si eso ocurre, el avance solo se recupera con un código de respaldo.'),
      ],
    },
    {
      titulo: 'Qué sale de tu dispositivo',
      bloques: [
        p('Ningún dato de los que se listan arriba sale de tu dispositivo por acción de la app. Sí ocurren estas comunicaciones:'),
        l(
          'Alojamiento de la app. La versión web se descarga desde GitHub Pages, un servicio de GitHub, Inc. (Estados Unidos). Como cualquier sitio, el servicio recibe la dirección IP, el navegador y la hora de cada petición de archivos. GitHub informa que registra y guarda la dirección IP de quien visita un sitio de GitHub Pages por motivos de seguridad. GitHub trata esa información según su propia declaración de privacidad; nosotros no tenemos acceso a esos registros.',
          'Código de respaldo. Si creas uno, la app lo copia al portapapeles de tu dispositivo. Desde ahí lo guardas donde decidas. El código contiene todos los datos de la lista anterior, incluida tu información de salud, y no está cifrado: es texto codificado que cualquier persona con conocimientos técnicos puede leer. Si lo guardas en un servicio en la nube o en un correo, ese servicio lo tendrá. Guárdalo en un lugar privado y no lo compartas.',
          'Enlace a tu documento. Si guardaste un enlace en tu pauta y lo abres, tu dispositivo visita esa dirección como cualquier otra. La app no envía a ese sitio la dirección desde la que lo abriste.',
          'Videos. Hoy ninguna clase tiene video. Si más adelante se agregan videos alojados en un proveedor externo, al reproducirlos ese proveedor recibirá tu dirección IP y qué video pediste. Actualizaremos esta política antes de que eso ocurra.',
        ),
        p('La app no usa cookies propias, herramientas de analítica ni publicidad, y no vende ni cede datos.'),
      ],
    },
    {
      titulo: 'Para qué se usan',
      bloques: [
        p('Los datos se usan solo dentro de la app y solo para lo que pediste: mostrar los avisos de seguridad, activar o desactivar secciones, armar tu menú y tu lista de compras, calcular porciones, mostrar tu pauta y tu rutina, y llevar tu avance.'),
        p('Las preguntas de seguridad aplican una regla automática: según tus respuestas, la app desactiva los menús o el ejercicio, o los deja pendientes hasta que confirmes que hablaste con tu médico. No es una decisión médica ni una evaluación de tu salud. Puedes volver a responderlas cuando quieras desde Perfil.'),
        p('La sugerencia de calorías y proteína es un cálculo con una fórmula general, no una indicación médica.'),
      ],
    },
    {
      titulo: 'Cuánto tiempo se conservan',
      bloques: [
        p('Hasta que tú los borres. Puedes hacerlo en Perfil, con «Borrar mis datos», o borrando los datos del sitio en tu navegador o desinstalando la app. Al borrarlos desaparecen de ese dispositivo, pero no de los códigos de respaldo que hayas guardado en otro lugar: esos debes borrarlos tú.'),
        p('Si al abrir la app los datos guardados están dañados o tienen un formato que no reconoce, la app los elimina del dispositivo.'),
      ],
    },
    {
      titulo: 'Tus derechos',
      bloques: [
        p('La Ley 19.628 te da derecho a pedir información sobre tus datos, su corrección, su eliminación y su bloqueo. Desde el 15 de octubre de 2027 rige la Ley 21.719, que reconoce los derechos de acceso, rectificación, supresión, oposición, portabilidad y bloqueo, y el de reclamar ante la Agencia de Protección de Datos Personales.'),
        p('Como tus datos están solo en tu dispositivo, puedes ejercer la mayoría de estos derechos directamente en la app:'),
        l(
          'Ver tus datos: en Perfil y en cada sección.',
          'Corregirlos: en Perfil, donde puedes volver a responder las preguntas de seguridad y cambiar tu nombre, preferencias, objetivo, pauta y rutina.',
          'Eliminarlos: con «Borrar mis datos» en Perfil.',
          'Llevarlos a otro dispositivo: con el código de respaldo.',
        ),
        p(`Para los registros que guarda el servicio de alojamiento, o para cualquier otra consulta, escribe a ${CONTACTO}.`),
      ],
    },
    {
      titulo: 'Edad mínima',
      bloques: [p('La app es para personas de 18 años o más. Si la persona responde que es menor, la app no habilita los menús ni el ejercicio.')],
    },
    {
      titulo: 'Cambios a esta política',
      bloques: [
        p('Si cambia lo que la app hace con tus datos, por ejemplo si se agregan cuentas, pagos, videos alojados o analítica, actualizaremos esta política antes del cambio e indicaremos la nueva versión y su fecha al inicio del texto.'),
      ],
    },
    {
      titulo: 'Marco legal',
      bloques: [
        p('Esta política se rige por la Ley 19.628, sobre protección de la vida privada, que define como datos sensibles los que se refieren a los estados de salud físicos o psíquicos y solo permite tratarlos cuando la ley lo autoriza, con consentimiento de su titular o cuando son necesarios para otorgar beneficios de salud. La Ley 21.719, publicada el 13 de diciembre de 2024, modifica la Ley 19.628 y crea la Agencia de Protección de Datos Personales; la Ley 21.855, publicada el 23 de noviembre de 2026, fijó su entrada en vigencia el 15 de octubre de 2027.'),
      ],
    },
  ],
  fuentes: [...FUENTES_LEGALES, FUENTE_GITHUB_PAGES, FUENTE_GITHUB_PRIVACIDAD],
};

export const CONDICIONES: DocumentoLegal = {
  id: 'condiciones',
  titulo: 'Condiciones de uso',
  version: '0.1',
  fecha: '2026-12-07',
  borrador: true,
  secciones: [
    {
      titulo: 'Quién ofrece Ruta 90',
      bloques: [p(`Ruta 90 es ofrecida por ${RESPONSABLE}, RUT ${RUT}, con domicilio en ${DOMICILIO}. Contacto: ${CONTACTO}.`)],
    },
    {
      titulo: 'Qué es y qué no es',
      bloques: [
        p('Ruta 90 es un programa de 12 semanas con clases, sesiones de ejercicio en casa y menús para cocinar una vez a la semana. Entrega educación general sobre alimentación y actividad física.'),
        p('No diagnostica ni trata enfermedades, no es una consulta médica ni nutricional y no reemplaza la atención de un profesional de la salud. Usar la app no crea una relación profesional de salud entre tú y quien la ofrece. Si tienes una enfermedad, tomas medicamentos o tienes dudas sobre si un plan es adecuado para ti, consulta a tu médico o nutricionista antes de seguirlo.'),
      ],
    },
    {
      titulo: 'Quién puede usarla',
      bloques: [
        p('Personas de 18 años o más. Al empezar respondes preguntas de seguridad; según tus respuestas, la app puede desactivar los menús o el ejercicio, o pedirte que confirmes que hablaste con tu médico. Te pedimos responder con la verdad y volver a responder desde Perfil si tu situación cambia, por ejemplo si te embarazas o te indican un medicamento nuevo.'),
        p('Al marcar que hablaste con tu médico, declaras que te autorizó a seguir esa parte del programa. La app no puede comprobarlo.'),
      ],
    },
    {
      titulo: 'Alimentación',
      bloques: [
        l(
          'Los menús, las porciones y la lista de compras se calculan con valores aproximados de composición de alimentos y se redondean. El total del día puede desviarse del objetivo.',
          'La sugerencia de calorías y proteína usa una fórmula general y es un punto de partida, no una indicación. Si tu médico o nutricionista te indicó otras cifras, usa las suyas.',
          'El filtro de alimentos que no comes solo excluye lo que marcaste. Si tienes una alergia o intolerancia, revisa siempre los ingredientes de cada receta y de cada producto que compres.',
          'Sigue las indicaciones de refrigeración, congelación y recalentado de cada receta. Si un alimento tiene mal olor, aspecto o sabor, no lo consumas.',
        ),
      ],
    },
    {
      titulo: 'Ejercicio',
      bloques: [
        p('Haz los ejercicios a un ritmo que puedas sostener y respeta la indicación de cuidado de cada uno. Antes de cada sesión la app muestra las señales para detenerte y cuándo llamar a emergencias: léelas y síguelas.'),
      ],
    },
    {
      titulo: 'Tu pauta y tu rutina propias',
      bloques: [
        p('La app muestra la pauta y la rutina que tú cargas tal como las escribes. No las revisa, no las corrige y no comprueba que sean adecuadas para ti. Quien te las indicó es responsable de su contenido.'),
      ],
    },
    {
      titulo: 'Tus datos y tus respaldos',
      bloques: [
        p('Tus datos se guardan solo en tu dispositivo, como explica la Política de privacidad. No tenemos copia y no podemos recuperarlos si se borran o si cambias de teléfono o de navegador. El código de respaldo es la única forma de llevarlos a otro dispositivo; crearlo y guardarlo en un lugar seguro depende de ti.'),
      ],
    },
    {
      titulo: 'Contenido y propiedad intelectual',
      bloques: [
        p(`Los textos, clases, recetas, programas de ejercicio, imágenes y el diseño de la app pertenecen a ${RESPONSABLE} o se usan con autorización. Puedes usarlos para tu uso personal. No puedes copiarlos, distribuirlos, venderlos ni usarlos con fines comerciales sin autorización escrita.`),
      ],
    },
    {
      titulo: 'Disponibilidad y cambios',
      bloques: [
        p('Podemos actualizar la app y su contenido para corregir errores o mejorarla. Procuramos que esté disponible, pero puede haber interrupciones del servicio de alojamiento o de tu conexión. Si cambian estas condiciones, la nueva versión y su fecha aparecerán al inicio del texto.'),
      ],
    },
    {
      titulo: 'Acceso, precio y pago',
      bloques: [
        p('[Pendiente. Hoy la app no tiene cuentas ni cobro. Si se vende, aquí deben ir el precio, qué incluye, cuánto dura el acceso, el medio de pago, la política de devoluciones y los derechos que correspondan según la Ley 19.496, sobre protección de los derechos de los consumidores.]'),
      ],
    },
    {
      titulo: 'Responsabilidad',
      bloques: [
        p('Ponemos cuidado en que el contenido sea correcto y prudente. Tú decides cómo aplicarlo a tu caso y eres responsable de seguir las indicaciones de seguridad y de consultar a un profesional cuando la app lo recomienda. Nada en estas condiciones limita los derechos que te reconoce la ley.'),
      ],
    },
    {
      titulo: 'Ley aplicable y contacto',
      bloques: [
        p(`Estas condiciones se rigen por las leyes de la República de Chile. Para consultas o reclamos, escribe a ${CONTACTO}.`),
      ],
    },
  ],
  fuentes: [],
};

export const DOCUMENTOS_LEGALES = { privacidad: PRIVACIDAD, condiciones: CONDICIONES } as const;

/** «7 de diciembre de 2026» desde «2026-12-07». */
export function fechaDocumento(iso: string): string {
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} de ${meses[m - 1]} de ${a}`;
}

/** El documento en Markdown, para publicarlo fuera de la app o enviarlo a revisión. */
export function documentoMarkdown(doc: DocumentoLegal): string {
  const lineas: string[] = [`# ${doc.titulo} de Ruta 90`, ''];
  if (doc.borrador) lineas.push(`> **${AVISO_BORRADOR}**`, '');
  lineas.push(`Versión ${doc.version}, ${fechaDocumento(doc.fecha)}.`, '');
  for (const s of doc.secciones) {
    lineas.push(`## ${s.titulo}`, '');
    for (const b of s.bloques) {
      if (b.tipo === 'parrafo') lineas.push(b.texto, '');
      else lineas.push(...b.items.map((i) => `- ${i}`), '');
    }
  }
  if (doc.fuentes.length > 0) {
    lineas.push('## Fuentes', '');
    lineas.push(...doc.fuentes.map((f) => `- ${f.texto} <${f.url}>`), '');
  }
  lineas.push(`<!-- Archivo generado desde app-autonoma/src/content/legal.ts con «npm run legal:md». No editar a mano. -->`, '');
  return lineas.join('\n');
}
