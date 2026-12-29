import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CLASES } from '../../content/clases';
import { COMPONENTES, componentePorId } from '../../content/componentes';
import { FORMATOS_VENTA } from '../../content/formatos';
import { duracionClase } from '../clases';
import { listaCompras } from '../compras';
import { normalizar, sesionVigente, VACIO } from '../estado';
import { generarMenu, menuCompatible, type Menu } from '../menu';
import { consumoSemanal } from '../porciones';
import type { Exclusion, PreferenciasCocina } from '../tipos';

const prefs: PreferenciasCocina = { personas: 1, minutos: 120, equipos: ['horno', 'olla', 'microondas'], patron: 'omnivoro', exclusiones: [] };

test('alérgenos: toda receta declara lo que sus ingredientes delatan', () => {
  // Un ingrediente que da nombre a una exclusión debe estar en `contiene`; si no, la receta llega a quien lo excluyó.
  const pistas: [Exclusion, RegExp][] = [
    ['mostaza', /mostaza/i], ['huevo', /^huevo/i], ['lacteos', /yogur|quesillo|queso|^leche$/i], ['pescado', /at[uú]n|jurel|pescado/i],
    ['frutos_secos', /nuez|nueces|almendra|\bman[ií]\b/i], ['sesamo', /tahini|s[eé]samo/i], ['soya', /soya|tofu/i], ['gluten', /pan integral|pasta|cusc[uú]s|avena|salsa de soya/i],
    ['cebolla', /cebolla/i], ['cerdo', /cerdo/i], ['vacuno', /vacuno/i], ['pollo', /\bpollo\b/i], ['champinones', /champi/i], ['cilantro', /cilantro/i],
  ];
  for (const c of COMPONENTES)
    for (const [exclusion, pista] of pistas) {
      const ing = c.ingredientes.find((i) => pista.test(i.nombre));
      if (ing) assert.ok(c.contiene.includes(exclusion), `${c.id} lleva «${ing.nombre}» y no declara ${exclusion}`);
    }
});

test('menú guardado: deja de valer si trae algo que la persona excluyó', () => {
  const r = generarMenu(prefs, COMPONENTES, 1);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(menuCompatible(r.menu, prefs, COMPONENTES), true);
  const conVinagreta: Menu = { ...r.menu, porRol: { ...r.menu.porRol, salsa: { ...r.menu.porRol.salsa, elecciones: [{ id: 's_vinagreta', doble: false }] } } };
  assert.equal(menuCompatible(conVinagreta, { ...prefs, exclusiones: ['mostaza'] }, COMPONENTES), false);
});

test('sesión en curso: se conserva unas horas, solo para la misma sesión, y se valida al cargar', () => {
  const s = { clave: 'desde_cero|3-A', vuelta: 2, hechos: { '1-0': true, '2-0': true }, momento: 1_000_000 };
  const hora = 3600000;
  assert.equal(sesionVigente(s, s.clave, s.momento + hora), s);
  assert.equal(sesionVigente(s, 'desde_cero|3-B', s.momento + hora), null);
  assert.equal(sesionVigente(s, s.clave, s.momento + 7 * hora), null);
  assert.equal(sesionVigente(null, s.clave, 0), null);
  assert.deepEqual(normalizar({ ...VACIO, sesionEnCurso: s }).sesionEnCurso, s);
  assert.equal(normalizar({ ...VACIO, sesionEnCurso: { clave: 'x', vuelta: 0, momento: 1 } }).sesionEnCurso, null);
  // Un estado guardado por una versión anterior no trae el campo.
  assert.equal(normalizar({ version: 1, perfil: null }).sesionEnCurso, null);
});

test('clases: sin video se anuncia lo que toma leer el texto', () => {
  for (const c of CLASES) if (!c.videoUrl) assert.equal(duracionClase(c), '1 min de lectura', c.id);
  assert.equal(duracionClase({ ...CLASES[0], videoUrl: 'https://ejemplo.cl/v', minutos: 8 }), '8 min');
});

test('lista de compras: un producto no aparece a la vez con cantidad y en la despensa', () => {
  for (const semilla of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const r = generarMenu(prefs, COMPONENTES, semilla);
    assert.ok(r.ok);
    if (!r.ok) continue;
    const lista = listaCompras(r.menu, COMPONENTES, 1, consumoSemanal(r.menu, COMPONENTES, null), FORMATOS_VENTA);
    const nombres = lista.categorias.flatMap((c) => c.items.map((i) => i.nombre));
    for (const b of lista.basicos) assert.ok(!nombres.includes(b), `semilla ${semilla}: ${b} repetido`);
  }
  // El aceite de cocinar (una cucharada por receta, 15 ml) se suma al de la vinagreta en vez de quedar aparte.
  let comprobadas = 0;
  for (let semilla = 1; semilla <= 40 && comprobadas < 3; semilla++) {
    const r = generarMenu(prefs, COMPONENTES, semilla);
    if (!r.ok || r.menu.porRol.salsa.elecciones[0].id !== 's_vinagreta') continue;
    const consumo = consumoSemanal(r.menu, COMPONENTES, null);
    let ml = 0;
    for (const o of Object.values(r.menu.porRol))
      for (const e of o.elecciones) {
        const c = componentePorId(e.id)!;
        for (const i of c.ingredientes) if (i.nombre === 'Aceite de oliva') ml += ((i.cantidad * consumo.get(c.id)!) / c.porciones) * (i.unidad === 'ml' ? 1 : i.unidad === 'cda' ? 15 : 5);
      }
    const aceite = listaCompras(r.menu, COMPONENTES, 1, consumo).categorias.flatMap((c) => c.items).find((i) => i.nombre === 'Aceite de oliva')!;
    assert.ok(aceite.cantidad >= ml - 1e-6 && aceite.cantidad < ml + 50, `semilla ${semilla}: ${aceite.cantidad} ml para ${ml}`);
    assert.ok(ml > 40, 'suma algo más que la vinagreta');
    comprobadas++;
  }
  assert.ok(comprobadas > 0);
});
