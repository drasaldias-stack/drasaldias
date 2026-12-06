import { test } from 'node:test';
import assert from 'node:assert/strict';

import { FUENTES_CURSO, MODULOS_CURSO, REVISION_CURSO } from '../../content/curso-menopausia';
import { aprobado, corregir, normalizarRegistro, registrarIntento, type PreguntaCurso } from '../curso';

const tres: PreguntaCurso[] = [0, 1, 2].map((c) => ({ enunciado: `p${c}`, opciones: ['a', 'b', 'c'], correcta: c, explicacion: 'x' }));

test('curso: se aprueba con 2 de 3; sin responder cuenta como incorrecta', () => {
  assert.deepEqual(corregir(tres, [0, 1, 2]), { correctas: 3, total: 3, aprobado: true });
  assert.deepEqual(corregir(tres, [0, 1, 0]), { correctas: 2, total: 3, aprobado: true });
  assert.deepEqual(corregir(tres, [0, null, 0]), { correctas: 1, total: 3, aprobado: false });
  assert.equal(corregir([], []).aprobado, false);
});

test('curso: se guarda el mejor intento y se valida lo leído del almacenamiento', () => {
  let reg = registrarIntento({}, 'm1', { correctas: 3, total: 3, aprobado: true }, '2026-12-01');
  reg = registrarIntento(reg, 'm1', { correctas: 1, total: 3, aprobado: false }, '2026-12-02');
  assert.equal(reg.m1.correctas, 3);
  assert.ok(aprobado(reg, 'm1'));
  assert.ok(!aprobado(reg, 'm2'));
  assert.deepEqual(
    normalizarRegistro({ m1: { correctas: 2, total: 3, fecha: '2026-12-01' }, m2: { correctas: 5, total: 3, fecha: '2026-12-01' }, m3: 'x' }),
    { m1: { correctas: 2, total: 3, fecha: '2026-12-01' } },
  );
  assert.deepEqual(normalizarRegistro(null), {});
});

test('contenido del curso: módulos completos y evaluaciones bien formadas', () => {
  assert.equal(MODULOS_CURSO.length, 8);
  const ids = new Set<string>();
  MODULOS_CURSO.forEach((m, i) => {
    assert.equal(m.numero, i + 1, `numeración de ${m.id}`);
    assert.ok(!ids.has(m.id), `id repetido ${m.id}`);
    ids.add(m.id);
    assert.ok(m.secciones.length > 0 && m.acciones.length >= 3, `${m.id}: secciones y al menos 3 acciones`);
    assert.ok(m.establecido.length > 0 && m.incierto.length > 0, `${m.id}: separa lo establecido de lo incierto`);
    assert.ok(m.consultar.length > 0, `${m.id}: señales para consultar`);
    assert.ok(m.evaluacion.length >= 3, `${m.id}: al menos 3 preguntas`);
    for (const q of m.evaluacion) {
      assert.ok(Number.isInteger(q.correcta) && q.correcta >= 0 && q.correcta < q.opciones.length, `${m.id}: índice correcto en rango`);
      assert.equal(new Set(q.opciones).size, q.opciones.length, `${m.id}: opciones repetidas`);
      assert.ok(q.explicacion.length > 20, `${m.id}: retroalimentación`);
    }
  });
});

test('contenido del curso: toda fuente citada existe y tiene PMID y DOI con formato válido', () => {
  const porId = new Map(FUENTES_CURSO.map((f) => [f.id, f]));
  assert.equal(porId.size, FUENTES_CURSO.length, 'ids de fuentes repetidos');
  assert.equal(new Set(FUENTES_CURSO.map((f) => f.pmid)).size, FUENTES_CURSO.length, 'PMID repetido');
  for (const f of FUENTES_CURSO) {
    assert.match(f.pmid, /^\d{7,8}$/, `PMID de ${f.id}`);
    assert.match(f.doi, /^10\.\d{4,9}\/\S+$/, `DOI de ${f.id}`);
  }
  const usadas = new Set<string>();
  for (const m of MODULOS_CURSO) {
    assert.ok(m.fuentes.length > 0, `${m.id} sin fuentes`);
    for (const id of m.fuentes) {
      assert.ok(porId.has(id), `${m.id} cita una fuente inexistente: ${id}`);
      usadas.add(id);
    }
  }
  for (const f of FUENTES_CURSO) assert.ok(usadas.has(f.id), `fuente sin usar: ${f.id}`);
});

test('contenido del curso: estilo (sin guiones largos) y marca de revisión médica', () => {
  const texto = JSON.stringify(MODULOS_CURSO);
  assert.ok(!texto.includes('—'), 'hay guiones largos en el curso');
  assert.ok(['pendiente', 'aprobado'].includes(REVISION_CURSO.estado));
  if (REVISION_CURSO.estado === 'aprobado') assert.ok(REVISION_CURSO.revisadoPor && REVISION_CURSO.fecha);
});
