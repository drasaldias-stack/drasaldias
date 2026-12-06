import type { FuenteCurso, ModuloCurso } from '../logic/curso';
import { SENALES_DETENERSE } from './ejercicios';

// CURSO PARA PACIENTES: PERIMENOPAUSIA Y MENOPAUSIA.
// PENDIENTE DE APROBACIÓN MÉDICA. No publicar hasta que la médica responsable revise y firme cada módulo
// (cambiar REVISION_CURSO.estado a 'aprobado' y registrar fecha y nombre).
//
// Reglas de redacción:
// - Cada afirmación clínica se apoya en una fuente de FUENTES_CURSO, verificada en PubMed (PMID y DOI comprobados).
// - Lo establecido va separado de lo incierto en cada módulo.
// - Las cantidades de nutrientes en alimentos son aproximadas y se indican así; la etiqueta del producto manda.
// - Español de Chile, nivel paciente, sin guiones largos.

export const REVISION_CURSO = {
  estado: 'pendiente' as 'pendiente' | 'aprobado',
  revisadoPor: null as string | null,
  fecha: null as string | null,
  /** Fecha en que se verificaron PMID y DOI en PubMed. */
  fuentesVerificadas: '2026-12-06',
};

export const FUENTES_CURSO: FuenteCurso[] = [
  {
    id: 'straw10', tipo: 'Declaración de sociedad',
    cita: 'Harlow SD y cols., 2012, J Clin Endocrinol Metab',
    titulo: 'Executive summary of the Stages of Reproductive Aging Workshop + 10: addressing the unfinished agenda of staging reproductive aging',
    pmid: '22344196', doi: '10.1210/jc.2011-3362',
  },
  {
    id: 'nams_ht2022', tipo: 'Declaración de sociedad',
    cita: 'The North American Menopause Society, 2022, Menopause',
    titulo: 'The 2022 hormone therapy position statement of The North American Menopause Society',
    pmid: '35797481', doi: '10.1097/GME.0000000000002028',
  },
  {
    id: 'nams_nh2023', tipo: 'Declaración de sociedad',
    cita: 'The North American Menopause Society, 2023, Menopause',
    titulo: 'The 2023 nonhormone therapy position statement of The North American Menopause Society',
    pmid: '37252752', doi: '10.1097/GME.0000000000002200',
  },
  {
    id: 'huang2010', tipo: 'Ensayo aleatorizado',
    cita: 'Huang AJ y cols., 2010, Arch Intern Med',
    titulo: 'An intensive behavioral weight loss intervention and hot flushes in women',
    pmid: '20625026', doi: '10.1001/archinternmed.2010.162',
  },
  {
    id: 'taku2012', tipo: 'Metaanálisis',
    cita: 'Taku K y cols., 2012, Menopause',
    titulo: 'Extracted or synthesized soybean isoflavones reduce menopausal hot flash frequency and severity: systematic review and meta-analysis of randomized controlled trials',
    pmid: '22433977', doi: '10.1097/gme.0b013e3182410159',
  },
  {
    id: 'cochrane_ej2014', tipo: 'Metaanálisis',
    cita: 'Daley A y cols., 2014, Cochrane Database Syst Rev',
    titulo: 'Exercise for vasomotor menopausal symptoms',
    pmid: '25431132', doi: '10.1002/14651858.CD006108.pub4',
  },
  {
    id: 'swan2019', tipo: 'Estudio de cohorte',
    cita: 'Greendale GA y cols., 2019, JCI Insight',
    titulo: 'Changes in body composition and weight during the menopause transition',
    pmid: '30843880', doi: '10.1172/jci.insight.124865',
  },
  {
    id: 'ree2023', tipo: 'Estudio transversal',
    cita: 'Karppinen JE y cols., 2023, J Clin Endocrinol Metab',
    titulo: 'Age But Not Menopausal Status Is Linked to Lower Resting Energy Expenditure',
    pmid: '37265230', doi: '10.1210/clinem/dgad321',
  },
  {
    id: 'pontzer2021', tipo: 'Estudio transversal',
    cita: 'Pontzer H y cols., 2021, Science',
    titulo: 'Daily energy expenditure through the human life course',
    pmid: '34385400', doi: '10.1126/science.abe5017',
  },
  {
    id: 'aha2020', tipo: 'Declaración de sociedad',
    cita: 'El Khoudary SR y cols., 2020, Circulation',
    titulo: 'Menopause Transition and Cardiovascular Disease Risk: Implications for Timing of Early Prevention: A Scientific Statement From the American Heart Association',
    pmid: '33251828', doi: '10.1161/CIR.0000000000000912',
  },
  {
    id: 'protage2013', tipo: 'Declaración de sociedad',
    cita: 'Bauer J y cols., 2013, J Am Med Dir Assoc',
    titulo: 'Evidence-based recommendations for optimal dietary protein intake in older people: a position paper from the PROT-AGE Study Group',
    pmid: '23867520', doi: '10.1016/j.jamda.2013.05.021',
  },
  {
    id: 'whey2022', tipo: 'Metaanálisis',
    cita: 'Kuo YY y cols., 2022, Nutrients',
    titulo: 'Effect of Whey Protein Supplementation in Postmenopausal Women: A Systematic Review and Meta-Analysis',
    pmid: '36235862', doi: '10.3390/nu14194210',
  },
  {
    id: 'khalafi2023', tipo: 'Metaanálisis',
    cita: 'Khalafi M y cols., 2023, Front Endocrinol',
    titulo: 'The effects of exercise training on body composition in postmenopausal women: a systematic review and meta-analysis',
    pmid: '37388207', doi: '10.3389/fendo.2023.1183765',
  },
  {
    id: 'oms2020', tipo: 'Guía clínica',
    cita: 'Bull FC y cols., 2020, Br J Sports Med',
    titulo: 'World Health Organization 2020 guidelines on physical activity and sedentary behaviour',
    pmid: '33239350', doi: '10.1136/bjsports-2020-102955',
  },
  {
    id: 'liftmor2018', tipo: 'Ensayo aleatorizado',
    cita: 'Watson SL y cols., 2018, J Bone Miner Res',
    titulo: 'High-Intensity Resistance and Impact Training Improves Bone Mineral Density and Physical Function in Postmenopausal Women With Osteopenia and Osteoporosis: The LIFTMOR Randomized Controlled Trial',
    pmid: '28975661', doi: '10.1002/jbmr.3284',
  },
  {
    id: 'nams_osteo2021', tipo: 'Declaración de sociedad',
    cita: 'The North American Menopause Society, 2021, Menopause',
    titulo: 'Management of osteoporosis in postmenopausal women: the 2021 position statement of The North American Menopause Society',
    pmid: '34448749', doi: '10.1097/GME.0000000000001831',
  },
  {
    id: 'emas_vitd2023', tipo: 'Declaración de sociedad',
    cita: 'Anagnostis P y cols. (EMAS), 2023, Maturitas',
    titulo: 'EMAS position statement: Vitamin D and menopausal health',
    pmid: '36566517', doi: '10.1016/j.maturitas.2022.12.006',
  },
  {
    id: 'vital2022', tipo: 'Ensayo aleatorizado',
    cita: 'LeBoff MS y cols., 2022, N Engl J Med',
    titulo: 'Supplemental Vitamin D and Incident Fractures in Midlife and Older Adults',
    pmid: '35939577', doi: '10.1056/NEJMoa2202106',
  },
  {
    id: 'acp2016', tipo: 'Guía clínica',
    cita: 'Qaseem A y cols. (American College of Physicians), 2016, Ann Intern Med',
    titulo: 'Management of Chronic Insomnia Disorder in Adults: A Clinical Practice Guideline From the American College of Physicians',
    pmid: '27136449', doi: '10.7326/M15-2175',
  },
  {
    id: 'msflash2016', tipo: 'Ensayo aleatorizado',
    cita: 'McCurry SM y cols., 2016, JAMA Intern Med',
    titulo: 'Telephone-Based Cognitive Behavioral Therapy for Insomnia in Perimenopausal and Postmenopausal Women With Vasomotor Symptoms: A MsFLASH Randomized Clinical Trial',
    pmid: '27213646', doi: '10.1001/jamainternmed.2016.1795',
  },
  {
    id: 'mangweth2014', tipo: 'Estudio transversal',
    cita: 'Mangweth-Matzek B y cols., 2014, Int J Eat Disord',
    titulo: 'Prevalence of eating disorders in middle-aged women',
    pmid: '24293379', doi: '10.1002/eat.22232',
  },
  {
    id: 'mangweth_rev2014', tipo: 'Revisión',
    cita: 'Mangweth-Matzek B y cols., 2014, Curr Opin Psychiatry',
    titulo: 'Pathological eating and body dissatisfaction in middle-aged and older women',
    pmid: '25247455', doi: '10.1097/YCO.0000000000000102',
  },
  {
    id: 'emas_med2020', tipo: 'Declaración de sociedad',
    cita: 'Cano A y cols. (EMAS), 2020, Maturitas',
    titulo: 'The Mediterranean diet and menopausal health: An EMAS position statement',
    pmid: '32682573', doi: '10.1016/j.maturitas.2020.07.001',
  },
];

export const MODULOS_CURSO: ModuloCurso[] = [
  {
    id: 'm1', numero: 1, minutos: 8,
    titulo: 'Qué está pasando en tu cuerpo',
    objetivo: 'Reconocer en qué etapa estás y qué síntomas conviene conversar con tu equipo de salud.',
    secciones: [
      {
        titulo: 'Perimenopausia, menopausia y posmenopausia',
        parrafos: [
          'La menopausia es tu última regla. Se confirma cuando pasan 12 meses seguidos sin menstruar, sin otra causa que lo explique.',
          'La perimenopausia, también llamada transición menopáusica, son los años previos: las reglas se vuelven irregulares, cambian de duración o se espacian. Puede durar varios años y es distinta en cada mujer.',
          'Los especialistas usan un sistema de etapas llamado STRAW+10, que se basa sobre todo en cómo cambian tus ciclos. Ese sistema se aplica sin importar tu edad, tu peso o tu estilo de vida.',
        ],
      },
      {
        titulo: 'Síntomas frecuentes',
        parrafos: [
          'Bochornos y sudores nocturnos, dificultad para dormir, cambios de ánimo, sequedad vaginal y molestias urinarias son comunes. No todas las mujeres los tienen, ni con la misma intensidad.',
          'También cambian el cuerpo y el metabolismo: aumenta la grasa, disminuye el músculo y se acelera la pérdida de hueso. Los próximos módulos tratan cada tema con acciones concretas.',
        ],
      },
      {
        titulo: 'Existen tratamientos',
        parrafos: [
          'La terapia hormonal es el tratamiento más efectivo para los bochornos y para la sequedad vaginal, y previene la pérdida de hueso. En mujeres menores de 60 años o con menos de 10 años desde la menopausia y sin contraindicaciones, sus beneficios superan los riesgos. Es una decisión individual que se toma con tu médico.',
          'Si no puedes o no quieres usar hormonas, hay otras opciones con buena evidencia. Las verás en el módulo 2.',
        ],
      },
    ],
    acciones: [
      'Anota durante dos semanas la fecha de cada regla, los bochornos de cada día y cómo dormiste. Lleva ese registro a tu control.',
      'Escribe las tres molestias que más te afectan hoy, en orden. Así la consulta se centra en lo que te importa.',
      'Revisa este curso a tu ritmo: un módulo por semana es suficiente.',
    ],
    establecido: [
      'La menopausia se define por 12 meses sin regla; la transición previa se reconoce por cambios en los ciclos.',
      'La terapia hormonal es el tratamiento más efectivo para los bochornos.',
    ],
    incierto: [
      'Cuánto dura la transición y qué síntomas tendrás es difícil de predecir en cada mujer.',
    ],
    consultar: [
      'Sangrado después de 12 meses sin regla, sangrado muy abundante o entre reglas.',
      'Síntomas que te impiden trabajar, dormir o hacer tu vida habitual.',
      'Tristeza persistente, pérdida de interés en casi todo o ideas de hacerte daño: busca ayuda el mismo día.',
    ],
    evaluacion: [
      {
        enunciado: '¿Cuándo se confirma la menopausia?',
        opciones: ['Con el primer bochorno', 'Después de 12 meses seguidos sin regla', 'Al cumplir 50 años', 'Cuando la regla se atrasa dos meses'],
        correcta: 1,
        explicacion: 'La menopausia se confirma en forma retrospectiva, cuando pasan 12 meses seguidos sin menstruar sin otra causa. Los bochornos y los atrasos son propios de la transición.',
      },
      {
        enunciado: 'Según la declaración de 2022 de la sociedad norteamericana de menopausia, ¿cuál es el tratamiento más efectivo para los bochornos?',
        opciones: ['La soya', 'El ejercicio', 'La terapia hormonal', 'Las vitaminas'],
        correcta: 2,
        explicacion: 'La terapia hormonal sigue siendo el tratamiento más efectivo. Si no es una opción para ti, existen alternativas con evidencia que verás en el módulo 2.',
      },
      {
        enunciado: 'Tienes 54 años, llevas un año y medio sin regla y hoy tuviste un sangrado. ¿Qué haces?',
        opciones: ['Nada, es normal en la menopausia', 'Consulto a mi médico', 'Espero a ver si se repite en seis meses'],
        correcta: 1,
        explicacion: 'Todo sangrado después de 12 meses sin regla debe ser evaluado por un médico.',
      },
    ],
    fuentes: ['straw10', 'nams_ht2022'],
  },
  {
    id: 'm2', numero: 2, minutos: 10,
    titulo: 'Bochornos y sudores: qué ayuda y qué no',
    objetivo: 'Distinguir las estrategias para los bochornos que tienen respaldo de las que no lo han demostrado.',
    secciones: [
      {
        titulo: 'Qué recomienda la evidencia',
        parrafos: [
          'La sociedad norteamericana de menopausia revisó en 2023 los tratamientos sin hormonas. Recomendó con buena evidencia la terapia cognitivo conductual y la hipnosis clínica, además de algunos medicamentos que solo puede indicar un médico.',
          'La terapia cognitivo conductual no hace desaparecer los bochornos, pero reduce cuánto te molestan y cuánto interfieren con tu día. Se hace con un profesional entrenado, en pocas sesiones.',
        ],
      },
      {
        titulo: 'Bajar de peso, si tienes sobrepeso',
        parrafos: [
          'La misma revisión recomienda la baja de peso, con evidencia más limitada. En un ensayo con 338 mujeres con sobrepeso u obesidad, un programa intensivo para bajar de peso mejoró los bochornos molestos más que un programa educativo. Cada 5 kg menos se asoció a mejoría.',
          'No se trata de dietas extremas. Una baja de peso moderada y sostenida, con suficiente proteína y ejercicio de fuerza, protege además tu músculo.',
        ],
      },
      {
        titulo: 'Lo que no ha demostrado reducir los bochornos',
        parrafos: [
          'La revisión de 2023 no recomienda, por falta de evidencia suficiente, los suplementos y hierbas, los alimentos y extractos de soya, la respiración pausada, el yoga, el ejercicio ni evitar supuestos desencadenantes como fin de tratar los bochornos.',
          'Sobre la soya los estudios no coinciden: un metaanálisis de 2012 encontró que los suplementos de isoflavonas redujeron la frecuencia de bochornos en torno a un 20% frente a placebo, con resultados muy dispersos entre estudios. La recomendación más reciente es no usarla como tratamiento.',
          'El ejercicio tiene muchos beneficios, pero una revisión Cochrane no encontró evidencia suficiente de que reduzca los bochornos. Hazlo por tu músculo, tus huesos, tu corazón y tu ánimo.',
        ],
      },
    ],
    acciones: [
      'Durante una semana, anota cada bochorno y cuánto te molestó del 1 al 10. Sirve para medir si algo te ayuda.',
      'Si los bochornos afectan tu vida, pide en tu control que te expliquen las opciones con y sin hormonas.',
      'Antes de comprar un suplemento para los bochornos, pregúntate si tiene evidencia. La mayoría no la tiene y puede interactuar con tus medicamentos.',
      'Si tienes sobrepeso, ponte una meta realista: bajar de a poco y mantener lo logrado.',
    ],
    establecido: [
      'La terapia hormonal es lo más efectivo. Sin hormonas, la terapia cognitivo conductual, la hipnosis clínica y algunos medicamentos tienen buena evidencia.',
      'Los suplementos y hierbas no se recomiendan para tratar los bochornos.',
    ],
    incierto: [
      'El efecto de la soya: algunos metaanálisis muestran un beneficio modesto con suplementos, pero los resultados varían mucho y la sociedad no la recomienda.',
      'Cuánto peso hay que bajar para notar mejoría; la evidencia viene de pocos ensayos.',
    ],
    consultar: [
      'Bochornos que no te dejan dormir o trabajar.',
      'Si tuviste cáncer de mama u otro cáncer dependiente de hormonas: no uses suplementos sin preguntar.',
    ],
    evaluacion: [
      {
        enunciado: '¿Cuál de estas opciones sin hormonas tiene buena evidencia para los bochornos?',
        opciones: ['Té de hierbas', 'Terapia cognitivo conductual', 'Evitar el café', 'Respiración pausada'],
        correcta: 1,
        explicacion: 'La terapia cognitivo conductual tiene evidencia de nivel I según la declaración de 2023. Las otras opciones no se recomiendan por falta de evidencia suficiente.',
      },
      {
        enunciado: 'Una amiga te dice que empieces a correr para que se te quiten los bochornos. ¿Qué dice la evidencia?',
        opciones: [
          'El ejercicio elimina los bochornos en un mes',
          'No hay evidencia suficiente de que reduzca los bochornos, pero tiene otros beneficios importantes',
          'El ejercicio empeora los bochornos',
        ],
        correcta: 1,
        explicacion: 'Una revisión Cochrane no encontró evidencia suficiente para los bochornos. Igual vale la pena: mejora tu músculo, tus huesos y tu salud cardiovascular.',
      },
      {
        enunciado: 'Tienes sobrepeso y bochornos molestos. ¿Qué estrategia tiene algún respaldo?',
        opciones: ['Una dieta de 800 calorías por un mes', 'Bajar de peso en forma moderada y sostenida', 'Comprar un suplemento de hierbas'],
        correcta: 1,
        explicacion: 'Un ensayo aleatorizado mostró mejoría de los bochornos con un programa intensivo de baja de peso. Las dietas extremas no se estudiaron para esto y te hacen perder músculo.',
      },
    ],
    fuentes: ['nams_nh2023', 'nams_ht2022', 'huang2010', 'taku2012', 'cochrane_ej2014'],
  },
  {
    id: 'm3', numero: 3, minutos: 10,
    titulo: 'Peso, grasa abdominal y metabolismo',
    objetivo: 'Entender qué cambia en tu cuerpo con la menopausia y qué parte puedes modificar.',
    secciones: [
      {
        titulo: 'Lo que cambia no es solo el peso',
        parrafos: [
          'Un estudio que siguió por años a mujeres estadounidenses (estudio SWAN) midió su composición corporal. El peso subía de a poco desde antes de la transición y no se aceleró con ella.',
          'Lo que sí cambió fue la composición: desde el inicio de la transición, la grasa aumentó al doble de velocidad y el músculo empezó a disminuir, hasta unos dos años después de la última regla. Luego ambos se estabilizaron.',
          'Por eso puedes pesar lo mismo y notar más cintura y menos firmeza. La báscula no lo muestra; una huincha en la cintura sí.',
        ],
      },
      {
        titulo: '¿Se pone lento el metabolismo?',
        parrafos: [
          'Un estudio con miles de mediciones de gasto de energía mostró que, ajustado por masa magra, el gasto diario se mantiene bastante estable entre los 20 y los 60 años.',
          'En un estudio más pequeño en mujeres, el gasto en reposo fue algo menor en las de mediana edad que en las jóvenes, pero no fue menor en las posmenopáusicas que en las de su misma edad aún con reglas.',
          'En resumen, la menopausia no apaga tu metabolismo. Lo que más pesa es la pérdida de músculo y moverse menos, y ambas cosas se pueden trabajar.',
        ],
      },
      {
        titulo: 'Por qué importa la cintura',
        parrafos: [
          'La Asociación Americana del Corazón describe que durante la transición empeoran la distribución de la grasa, el colesterol y la salud de los vasos sanguíneos. Es un buen momento para prevenir.',
        ],
      },
    ],
    acciones: [
      'Mide tu cintura una vez al mes, a la altura del ombligo, de pie y al final de una espiración normal. Anótala junto a tu peso.',
      'Pide en tu control que te midan presión, colesterol y glucosa si no lo han hecho en el último año.',
      'Cuenta tus pasos o minutos de caminata durante una semana para saber desde dónde partes.',
      'Elige un cambio para este mes, por ejemplo reemplazar la bebida azucarada por agua o agregar proteína al desayuno.',
    ],
    establecido: [
      'Durante la transición aumenta la grasa y disminuye el músculo, aunque el peso no se acelere.',
      'La transición es un período de aumento del riesgo cardiovascular.',
    ],
    incierto: [
      'Cuánto del cambio se debe a las hormonas y cuánto a la edad y al estilo de vida; los estudios intentan separarlos, con resultados parciales.',
      'El estudio de gasto en reposo es pequeño (120 mujeres) y necesita confirmación.',
    ],
    consultar: [
      'Si subes de peso rápido sin cambios en tu alimentación, o tienes mucho cansancio, frío o caída de pelo: pide evaluación, puede haber otra causa como la tiroides.',
    ],
    evaluacion: [
      {
        enunciado: 'Según el estudio SWAN, ¿qué cambia más claramente al inicio de la transición?',
        opciones: ['El peso sube de golpe', 'Aumenta la grasa y disminuye el músculo', 'Baja la estatura'],
        correcta: 1,
        explicacion: 'El peso no se aceleró con la transición; lo que cambió fue la composición: más grasa y menos músculo.',
      },
      {
        enunciado: '¿Qué medición casera refleja mejor estos cambios?',
        opciones: ['Solo el peso', 'La cintura', 'El número de calzado'],
        correcta: 1,
        explicacion: 'La cintura refleja la grasa abdominal, que se relaciona con el riesgo cardiovascular. El peso puede no cambiar.',
      },
      {
        enunciado: '¿Es cierto que la menopausia "apaga" el metabolismo?',
        opciones: [
          'Sí, el gasto de energía cae a la mitad',
          'No: el gasto se mantiene bastante estable en la adultez; influyen más la pérdida de músculo y moverse menos',
          'Sí, por eso no se puede bajar de peso después de la menopausia',
        ],
        correcta: 1,
        explicacion: 'Los estudios no muestran una caída brusca del metabolismo por la menopausia. Cuidar el músculo y moverte más son las palancas que tienes.',
      },
    ],
    fuentes: ['swan2019', 'pontzer2021', 'ree2023', 'aha2020'],
  },
  {
    id: 'm4', numero: 4, minutos: 10,
    titulo: 'Proteína para cuidar tu músculo',
    objetivo: 'Calcular cuánta proteína necesitas y repartirla en comidas fáciles de preparar.',
    secciones: [
      {
        titulo: 'Cuánta proteína',
        parrafos: [
          'Un grupo de expertos europeos (PROT-AGE) recomienda que las personas mayores de 65 años coman al menos 1,0 a 1,2 g de proteína por kilo de peso al día, y 1,2 g o más si hacen ejercicio. Las personas con enfermedad renal avanzada pueden necesitar menos.',
          'Para una mujer de 70 kg, 1,0 a 1,2 g por kilo son entre 70 y 84 g al día.',
          'Esa recomendación se hizo para mayores de 65. Para mujeres de 45 a 65 años no hay una cifra específica; usarla como guía es razonable, pero es una extrapolación.',
        ],
      },
      {
        titulo: 'Cómo se ve en el plato (valores aproximados)',
        parrafos: [
          '1 huevo: unos 6 g. 1 taza de leche: unos 8 g. 1 yogur: entre 5 y 15 g según el tipo; los griegos o altos en proteína tienen más, revisa la etiqueta.',
          '1 taza de porotos, lentejas o garbanzos cocidos: unos 15 g. 100 g de pollo, pescado o carne cocidos (del tamaño de la palma de tu mano): unos 25 g. Un cuarto de tarro de jurel (unos 100 g escurridos): unos 20 g.',
          'Ejemplo de un día con unos 80 g: desayuno con 2 huevos revueltos con tomate y una rebanada de pan integral (unos 15 g); almuerzo con un plato de lentejas con arroz y ensalada más un huevo duro (unos 25 g); once con un yogur alto en proteína y fruta (unos 15 g); cena con pescado o pollo y verduras (unos 25 g).',
        ],
      },
      {
        titulo: '¿Y los suplementos de proteína?',
        parrafos: [
          'Un metaanálisis en mujeres posmenopáusicas encontró que la proteína de suero de leche (whey) mejoró la fuerza y la masa muscular de las piernas solo cuando se combinó con ejercicio de fuerza. Sin ejercicio no mostró beneficios.',
          'Si alcanzas tu meta con comida, no necesitas suplemento. La comida es la primera opción.',
        ],
      },
    ],
    acciones: [
      'Calcula tu meta: tu peso en kilos multiplicado por 1,0 y por 1,2. Anota ese rango.',
      'Revisa tus desayunos y onces de esta semana. Si no tienen proteína, agrega huevo, leche, yogur, quesillo o legumbres.',
      'Incluye legumbres al menos dos veces esta semana y pescado al menos una vez; el jurel en tarro es económico.',
      'Si usas un suplemento, tómalo los días que haces ejercicio de fuerza y considera que reemplaza comida, no la suma sin control.',
    ],
    establecido: [
      'Las personas mayores necesitan más proteína que los adultos jóvenes para mantener el músculo, y el ejercicio aumenta esa necesidad.',
      'La proteína de suero ayuda al músculo solo junto con ejercicio de fuerza.',
    ],
    incierto: [
      'La cifra exacta para mujeres de 45 a 65 años.',
      'Si conviene repartir la proteína en partes iguales en cada comida; PROT-AGE indica que la evidencia sobre el horario aún no basta para recomendarlo.',
    ],
    consultar: [
      'Si tienes enfermedad renal, sigue las indicaciones de tu equipo de salud sobre la proteína.',
    ],
    evaluacion: [
      {
        enunciado: 'Pesas 65 kg. Según PROT-AGE, ¿cuál es un rango razonable de proteína al día?',
        opciones: ['20 a 30 g', '65 a 78 g', '150 a 200 g'],
        correcta: 1,
        explicacion: '65 kg por 1,0 da 65 g, y por 1,2 da 78 g. Recuerda que la cifra se definió para mayores de 65 años.',
      },
      {
        enunciado: '¿Cuándo mostró beneficio el suplemento de proteína de suero en mujeres posmenopáusicas?',
        opciones: ['Siempre, aunque no hagas ejercicio', 'Solo combinado con ejercicio de fuerza', 'Nunca'],
        correcta: 1,
        explicacion: 'En el metaanálisis, el beneficio en fuerza y masa muscular apareció solo con entrenamiento de fuerza.',
      },
      {
        enunciado: '¿Cuál de estas onces aporta más proteína?',
        opciones: ['Té con dos galletas', 'Yogur alto en proteína con fruta', 'Pan con mermelada'],
        correcta: 1,
        explicacion: 'Un yogur alto en proteína puede aportar 10 a 15 g. Las otras opciones aportan muy poca.',
      },
    ],
    fuentes: ['protage2013', 'whey2022', 'khalafi2023'],
  },
  {
    id: 'm5', numero: 5, minutos: 12,
    titulo: 'Fuerza y movimiento: tu plan de 12 semanas',
    objetivo: 'Empezar y hacer progresar un plan de ejercicio de fuerza en casa, de forma segura.',
    secciones: [
      {
        titulo: 'Cuánto moverse',
        parrafos: [
          'La OMS recomienda a todos los adultos entre 150 y 300 minutos a la semana de actividad moderada, como caminar rápido, y ejercicios de fuerza al menos dos días por semana. Algo es mejor que nada, y reducir el tiempo sentada también ayuda.',
          'Un metaanálisis de 101 estudios en mujeres posmenopáusicas mostró que el ejercicio aumenta la masa muscular y reduce la grasa, incluida la de la cintura. El ejercicio aeróbico ayudó más con la grasa y el de fuerza con el músculo; combinarlos es una buena estrategia.',
        ],
      },
      {
        titulo: 'Plan de fuerza en casa (2 a 3 días no seguidos)',
        parrafos: [
          'Semanas 1 a 4: sentarse y pararse de una silla, flexiones apoyada en la pared, remo con una banda elástica o una mochila con peso, puente de glúteos en el suelo. 2 series de 8 a 10 repeticiones cada uno.',
          'Semanas 5 a 8: 3 series de 10 a 12. Agrega peso: una mochila con botellas de agua o paquetes de arroz. Cambia la flexión de pared por flexión apoyada en el borde de una mesa firme.',
          'Semanas 9 a 12: 3 series de 8 a 12 con más peso o más lento al bajar. Agrega subir y bajar un escalón.',
          'Cómo saber si el peso es adecuado: al terminar cada serie deberías sentir que podrías hacer solo 2 o 3 repeticiones más con buena técnica. Cuando logres 12 con facilidad en todas las series, sube el peso.',
        ],
      },
      {
        titulo: 'Si tienes osteoporosis',
        parrafos: [
          'En el ensayo LIFTMOR, mujeres con baja masa ósea que hicieron 8 meses de fuerza de alta intensidad mejoraron su densidad ósea y su función física. Lo hicieron siempre con supervisión de profesionales.',
          'Si tienes osteoporosis o fracturas previas, ese tipo de entrenamiento debe hacerse con supervisión. Empieza con el plan de este módulo y conversa con tu equipo antes de cargar mucho peso.',
        ],
      },
      {
        titulo: 'Cuándo detenerte',
        parrafos: [SENALES_DETENERSE],
      },
    ],
    acciones: [
      'Agenda en tu calendario 2 o 3 días fijos de fuerza esta semana, por ejemplo lunes, miércoles y viernes.',
      'Camina 10 minutos después de almuerzo o de cena los días que puedas, y suma de a 5 minutos cada semana.',
      'Prepara tu mochila de pesas con botellas de agua de 1 litro (cada una pesa cerca de 1 kg).',
      'Anota series, repeticiones y peso. Ver el avance motiva.',
    ],
    establecido: [
      'El ejercicio mejora la composición corporal en mujeres posmenopáusicas: más músculo y menos grasa.',
      'La OMS recomienda fuerza al menos dos días por semana para todos los adultos.',
    ],
    incierto: [
      'Cuál es la combinación óptima de ejercicio aeróbico y de fuerza para cada mujer.',
      'Si el entrenamiento de alta intensidad sin supervisión es seguro en mujeres con osteoporosis; LIFTMOR fue supervisado.',
    ],
    consultar: [
      'Antes de empezar, si tienes enfermedad del corazón, dolor de pecho al esforzarte, mareos o una lesión reciente.',
      'Si tienes osteoporosis o fracturas previas y quieres entrenar con pesos altos.',
    ],
    evaluacion: [
      {
        enunciado: '¿Cuántos días a la semana de ejercicios de fuerza recomienda la OMS?',
        opciones: ['Ninguno, basta con caminar', 'Al menos dos', 'Todos los días'],
        correcta: 1,
        explicacion: 'La OMS recomienda fuerza al menos dos días por semana, además de 150 a 300 minutos de actividad moderada.',
      },
      {
        enunciado: 'Terminas una serie de sentadillas y sientes que podrías hacer 10 más sin problema. ¿Qué haces?',
        opciones: ['Nada, está perfecto', 'Aumento el peso o las repeticiones', 'Dejo de hacer ese ejercicio'],
        correcta: 1,
        explicacion: 'La carga adecuada deja solo 2 o 3 repeticiones de reserva. Si te sobran muchas, es hora de progresar.',
      },
      {
        enunciado: 'Tienes osteoporosis y quieres hacer fuerza con pesos altos. ¿Qué es lo más seguro?',
        opciones: ['Hacerlo sola con videos', 'Hacerlo con supervisión profesional', 'No hacer ningún ejercicio'],
        correcta: 1,
        explicacion: 'En LIFTMOR la fuerza de alta intensidad fue segura y útil, pero siempre supervisada. No hacer ejercicio no protege tus huesos.',
      },
    ],
    fuentes: ['oms2020', 'khalafi2023', 'liftmor2018'],
  },
  {
    id: 'm6', numero: 6, minutos: 9,
    titulo: 'Huesos: calcio, vitamina D y algo más',
    objetivo: 'Cubrir tu calcio con comida y saber cuándo un suplemento tiene sentido.',
    secciones: [
      {
        titulo: 'Por qué después de la menopausia',
        parrafos: [
          'La falta de estrógenos es la principal causa de pérdida de hueso después de la menopausia. Otros factores que suman son la edad, la herencia, fumar, la delgadez y algunos medicamentos y enfermedades.',
          'La sociedad norteamericana de menopausia recomienda a todas las mujeres posmenopáusicas una buena alimentación con suficiente proteína, calcio y vitamina D, actividad física regular, no fumar y evitar el exceso de alcohol.',
        ],
      },
      {
        titulo: 'Calcio en la comida (valores aproximados)',
        parrafos: [
          'La declaración de la sociedad europea EMAS menciona 1.000 a 1.200 mg de calcio al día cuando se usa junto con vitamina D.',
          '1 taza de leche: unos 250 a 300 mg. 1 yogur: unos 150 a 250 mg. 1 lámina gruesa de queso (unos 20 g): unos 150 mg. Las sardinas y el jurel en tarro aportan calcio si comes sus espinas blandas.',
          'Ejemplo: leche en el desayuno, yogur en la once y una lámina de queso en el pan suman cerca de 700 mg; el resto viene de verduras, legumbres y otros alimentos.',
        ],
      },
      {
        titulo: 'La vitamina D no es una píldora mágica',
        parrafos: [
          'En el ensayo VITAL, con más de 25.000 personas sanas de mediana edad y mayores, 2.000 UI diarias de vitamina D no redujeron las fracturas frente a placebo. Esas personas no tenían déficit ni osteoporosis.',
          'EMAS concluye que la vitamina D puede servir junto con calcio, sobre todo en personas mayores o con déficit severo. La decisión de suplementar se toma con tu médico, idealmente con un examen.',
        ],
      },
    ],
    acciones: [
      'Cuenta cuántas porciones de lácteos o alternativas con calcio comes al día. Apunta a 2 o 3.',
      'Si no tomas lácteos, busca bebidas vegetales fortificadas con calcio (revisa la etiqueta) y come legumbres y pescado con espinas.',
      'Pregunta en tu control si te corresponde una densitometría.',
      'Mantén tu plan de fuerza: el hueso responde a la carga.',
    ],
    establecido: [
      'La falta de estrógenos acelera la pérdida de hueso después de la menopausia.',
      'La vitamina D sola no previno fracturas en personas sanas sin déficit.',
    ],
    incierto: [
      'Si la vitamina D con calcio beneficia a mujeres de mediana edad sin déficit; la evidencia es más clara en personas mayores o con déficit severo.',
    ],
    consultar: [
      'Si tuviste una fractura con una caída menor, usas corticoides por tiempo prolongado o tienes una madre o padre con fractura de cadera.',
    ],
    evaluacion: [
      {
        enunciado: '¿Cuál es la principal causa de pérdida de hueso después de la menopausia?',
        opciones: ['Tomar café', 'La falta de estrógenos', 'Comer poca fruta'],
        correcta: 1,
        explicacion: 'La caída de estrógenos es el principal factor. La edad, fumar y algunos medicamentos suman riesgo.',
      },
      {
        enunciado: '¿Qué mostró el ensayo VITAL en personas sanas sin déficit?',
        opciones: ['La vitamina D redujo las fracturas a la mitad', 'La vitamina D no redujo las fracturas frente a placebo', 'La vitamina D aumentó las fracturas'],
        correcta: 1,
        explicacion: 'No hubo diferencia en fracturas. La vitamina D puede tener un lugar en personas con déficit o mayores, junto con calcio.',
      },
      {
        enunciado: '¿Qué combinación aporta más calcio?',
        opciones: ['Una taza de leche y un yogur', 'Un pan con mantequilla', 'Una taza de té'],
        correcta: 0,
        explicacion: 'Leche y yogur suman cerca de 400 a 550 mg. Pan con mantequilla y té aportan muy poco.',
      },
    ],
    fuentes: ['nams_osteo2021', 'emas_vitd2023', 'vital2022'],
  },
  {
    id: 'm7', numero: 7, minutos: 10,
    titulo: 'Dormir mejor',
    objetivo: 'Aplicar las herramientas de la terapia cognitivo conductual para el insomnio.',
    secciones: [
      {
        titulo: 'El tratamiento de primera línea',
        parrafos: [
          'El Colegio Americano de Médicos recomienda la terapia cognitivo conductual para el insomnio como el primer tratamiento para el insomnio crónico en adultos, antes que los medicamentos.',
          'En un ensayo con 106 mujeres en perimenopausia o posmenopausia con insomnio y bochornos, seis sesiones telefónicas de esta terapia mejoraron el sueño más que la educación sobre menopausia. La mejoría se mantuvo a los seis meses. La cantidad de bochornos no cambió, pero molestaron menos.',
        ],
      },
      {
        titulo: 'Lo que incluye',
        parrafos: [
          'Horario fijo para levantarte, todos los días, incluso el fin de semana.',
          'La cama es para dormir y para la vida sexual. Si llevas un rato largo despierta y frustrada, levántate, haz algo tranquilo con luz baja y vuelve cuando tengas sueño.',
          'Ajustar el tiempo en la cama al tiempo que realmente duermes. Esta parte se llama restricción de sueño y conviene hacerla guiada por un profesional.',
          'Revisar los pensamientos que mantienen la alerta, como "si no duermo 8 horas mañana será un desastre".',
        ],
      },
      {
        titulo: 'Sobre enfriar la pieza',
        parrafos: [
          'Ropa liviana y una pieza fresca pueden darte comodidad. La revisión de 2023 no las recomienda como tratamiento de los bochornos porque no ha demostrado que los reduzcan.',
        ],
      },
    ],
    acciones: [
      'Elige tu hora de levantarte y respétala los siete días de esta semana.',
      'Lleva un diario de sueño: hora de acostarte, cuánto tardaste en dormirte, despertares y hora de levantarte.',
      'Si después de dos semanas sigues durmiendo mal, pide derivación a terapia cognitivo conductual para el insomnio.',
    ],
    establecido: [
      'La terapia cognitivo conductual es el primer tratamiento recomendado para el insomnio crónico.',
      'En mujeres con bochornos mejora el sueño aunque no reduzca la cantidad de bochornos.',
    ],
    incierto: [
      'Cuánto se logra aplicando las herramientas por cuenta propia frente a hacerlo con un profesional; el ensayo usó sesiones guiadas.',
    ],
    consultar: [
      'Ronquidos fuertes, pausas en la respiración o mucho sueño de día: puede haber apnea del sueño.',
      'Insomnio con tristeza persistente o ansiedad intensa.',
    ],
    evaluacion: [
      {
        enunciado: '¿Cuál es el primer tratamiento recomendado para el insomnio crónico?',
        opciones: ['Pastillas para dormir', 'Terapia cognitivo conductual para el insomnio', 'Dormir siesta larga'],
        correcta: 1,
        explicacion: 'El Colegio Americano de Médicos la recomienda como tratamiento inicial, con fuerza de recomendación alta.',
      },
      {
        enunciado: 'Llevas mucho rato despierta en la cama y frustrada. ¿Qué indica la terapia?',
        opciones: ['Quedarte en la cama hasta dormirte', 'Levantarte, hacer algo tranquilo con luz baja y volver con sueño', 'Mirar el celular en la cama'],
        correcta: 1,
        explicacion: 'Así la cama vuelve a asociarse con dormir y no con estar despierta.',
      },
      {
        enunciado: 'En el ensayo con mujeres con bochornos, ¿qué logró la terapia?',
        opciones: ['Eliminó los bochornos', 'Mejoró el sueño y redujo cuánto molestaban los bochornos', 'No tuvo efecto'],
        correcta: 1,
        explicacion: 'El sueño mejoró y los bochornos interfirieron menos, aunque su cantidad no cambió.',
      },
    ],
    fuentes: ['acp2016', 'msflash2016', 'nams_nh2023'],
  },
  {
    id: 'm8', numero: 8, minutos: 10,
    titulo: 'Tu relación con la comida',
    objetivo: 'Reconocer señales de alimentación desordenada y armar un patrón de comida flexible.',
    secciones: [
      {
        titulo: 'Los problemas con la comida también ocurren a los 50',
        parrafos: [
          'En una encuesta a mujeres austriacas de 40 a 60 años, cerca de 5% cumplía criterios de un trastorno alimentario y otro 5% tenía síntomas parciales, como atracones con pérdida de control. Las con síntomas parciales sufrían casi tanto como las con el diagnóstico completo.',
          'A esta edad lo más frecuente son los atracones, más que la anorexia. Los cambios del cuerpo y la menopausia pueden aumentar la insatisfacción con la imagen corporal.',
          'Hacer dietas cada vez más estrictas no es la solución y puede empeorar la relación con la comida.',
        ],
      },
      {
        titulo: 'Un patrón, no una dieta',
        parrafos: [
          'La sociedad europea EMAS revisó la dieta mediterránea en la menopausia: es un patrón no restrictivo, basado en verduras, frutas, legumbres, cereales integrales, frutos secos, pescado y aceite de oliva.',
          'Según esa revisión, puede mejorar la presión, el colesterol, la glucosa y el ánimo. A largo plazo se asocia a menos eventos cardiovasculares y mejor densidad ósea, aunque buena parte de esa evidencia es observacional.',
          'En Chile se traduce fácil: legumbres dos o tres veces por semana, pescado o jurel en tarro, palta y aceite en vez de frituras, fruta de la estación, pan integral y verduras en almuerzo y cena.',
        ],
      },
      {
        titulo: 'Comer con estructura',
        parrafos: [
          'Tener horarios regulares y no saltarte comidas reduce la llegada a la noche con mucha hambre.',
          'Ningún alimento está prohibido. Si quieres algo dulce, sírvelo en un plato, siéntate y disfrútalo sin culpa.',
        ],
      },
    ],
    acciones: [
      'Esta semana, come sentada y sin pantalla al menos una comida al día.',
      'Planifica tus cuatro comidas: desayuno, almuerzo, once y cena. Que cada una tenga proteína y verduras o fruta.',
      'Agrega legumbres dos veces esta semana: lentejas, porotos o garbanzos.',
      'Si comes grandes cantidades sintiendo que no puedes parar, más de una vez por semana, conversa con un profesional.',
    ],
    establecido: [
      'Los trastornos alimentarios, sobre todo los atracones, también afectan a mujeres de mediana edad.',
      'La dieta mediterránea mejora factores de riesgo cardiovascular.',
    ],
    incierto: [
      'Si la dieta mediterránea reduce los bochornos; la evidencia es limitada y la sociedad norteamericana no recomienda cambios de dieta como tratamiento de los bochornos.',
      'La frecuencia de trastornos alimentarios en mujeres chilenas de esta edad; los datos citados son de Austria.',
    ],
    consultar: [
      'Atracones con pérdida de control, vómitos provocados, uso de laxantes o diuréticos para bajar de peso, o ayunos prolongados para compensar.',
      'Si pensar en la comida o en tu cuerpo ocupa gran parte de tu día.',
    ],
    evaluacion: [
      {
        enunciado: '¿Qué tipo de problema alimentario es más frecuente en mujeres de mediana edad?',
        opciones: ['Anorexia', 'Atracones', 'Ninguno, no ocurren a esta edad'],
        correcta: 1,
        explicacion: 'En mujeres de 40 a 60 años predominan los atracones y los cuadros no clásicos.',
      },
      {
        enunciado: '¿Cómo describe EMAS la dieta mediterránea?',
        opciones: ['Una dieta muy restrictiva', 'Un patrón no restrictivo basado en alimentos frescos', 'Una dieta sin carbohidratos'],
        correcta: 1,
        explicacion: 'Es un patrón flexible: verduras, frutas, legumbres, integrales, pescado y aceite de oliva.',
      },
      {
        enunciado: 'Después de un día difícil comes mucho más de lo que querías. ¿Qué te ayuda más al día siguiente?',
        opciones: ['Saltarte el desayuno para compensar', 'Volver a tus horarios habituales de comida', 'Empezar una dieta muy estricta'],
        correcta: 1,
        explicacion: 'Compensar con ayunos o restricción suele llevar a otro exceso. Retomar la estructura corta ese ciclo.',
      },
    ],
    fuentes: ['mangweth2014', 'mangweth_rev2014', 'emas_med2020', 'nams_nh2023'],
  },
];

export const moduloCursoPorId = (id: string) => MODULOS_CURSO.find((m) => m.id === id);
export const fuenteCursoPorId = (id: string) => FUENTES_CURSO.find((f) => f.id === id);
