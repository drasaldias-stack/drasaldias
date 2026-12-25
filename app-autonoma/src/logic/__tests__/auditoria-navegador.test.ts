import { test } from 'node:test';
import assert from 'node:assert/strict';

import { COMPONENTES } from '../../content/componentes';
import { leerProgreso } from '../avance';
import { generarMenu } from '../menu';
import { menuCompatible } from '../menu-guardado';
import { leerConMiles, leerDecimal, leerTallaCm } from '../numeros';
import type { Exclusion, PreferenciasCocina } from '../tipos';

// Ingredientes que delatan cada exclusión. «Leche o bebida vegetal» queda fuera a propósito: la persona elige cuál usar.
const DELATA: Partial<Record<Exclusion, RegExp>> = {
  lacteos: /yogur|queso|quesillo|crema|mantequilla(?! de maní)/i,
  gluten: /avena|pasta|\bpan\b|cuscús|harina|salsa de soya/i,
  huevo: /huevo/i,
  pescado: /pescado|atún|jurel|salmón/i,
  cerdo: /cerdo|jamón|tocino/i,
  vacuno: /vacuno/i,
  pollo: /\bpollo/i,
  soya: /soya|tofu/i,
  frutos_secos: /nuez|nueces|almendra|maní/i,
  mostaza: /mostaza/i,
  sesamo: /sésamo|tahini/i,
  cebolla: /cebolla/i,
  champinones: /champiñ/i,
  cilantro: /cilantro/i,
};

test('recetas: cada alérgeno o exclusión presente en los ingredientes está declarado en «contiene»', () => {
  for (const c of COMPONENTES) {
    const alimentos = c.ingredientes.filter((i) => !/bebida vegetal/i.test(i.nombre)).map((i) => i.nombre).join(' | ');
    for (const [ex, patron] of Object.entries(DELATA) as [Exclusion, RegExp][]) {
      if (patron.test(alimentos)) assert.ok(c.contiene.includes(ex), `${c.id} lleva ${ex} y no lo declara`);
    }
  }
});

test('menú guardado: deja de servir si alguna receta no respeta las exclusiones actuales', () => {
  const prefs: PreferenciasCocina = { personas: 1, minutos: 90, equipos: ['horno'], patron: 'omnivoro', exclusiones: [] };
  const conMostaza = Array.from({ length: 40 }, (_, s) => generarMenu(prefs, COMPONENTES, s)).find(
    (r) => r.ok && r.menu.porRol.salsa.elecciones.some((e) => e.id === 's_vinagreta'),
  );
  assert.ok(conMostaza?.ok);
  assert.equal(menuCompatible(conMostaza.menu, prefs, COMPONENTES), true);
  assert.equal(menuCompatible(conMostaza.menu, { ...prefs, exclusiones: ['mostaza'] }, COMPONENTES), false);
});

test('números: coma decimal, punto de miles y talla en metros', () => {
  assert.equal(leerDecimal('78,5'), 78.5);
  assert.equal(leerDecimal(''), null);
  assert.equal(leerDecimal('abc'), null);
  assert.equal(leerConMiles('1.500'), 1500);
  assert.equal(leerConMiles('1500'), 1500);
  assert.equal(leerTallaCm('1,65'), 165);
  assert.equal(leerTallaCm('165'), 165);
  assert.equal(leerTallaCm('16'), 16);
});

test('sesión en curso: se retoma solo si es la misma sesión y el mismo día', () => {
  const p = { clave: '2-A', fecha: '2026-12-24', vuelta: 2, hechos: { '1-0': true, '1-1': false, x: true } };
  assert.deepEqual(leerProgreso(p, '2-A', '2026-12-24'), { ...p, hechos: { '1-0': true } });
  assert.equal(leerProgreso(p, '2-B', '2026-12-24'), null);
  assert.equal(leerProgreso(p, '2-A', '2026-12-25'), null);
  assert.equal(leerProgreso({ ...p, vuelta: 0 }, '2-A', '2026-12-24'), null);
  assert.equal(leerProgreso('x', '2-A', '2026-12-24'), null);
});
