import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CLASES } from '../../content/clases';
import { GUIONES } from '../../content/guiones';

test('cada clase tiene su guion con fuentes verificables', () => {
  assert.deepEqual(Object.keys(GUIONES).sort(), CLASES.map((c) => c.id).sort());
  for (const c of CLASES) {
    const g = c.guion;
    assert.ok(g, `${c.id} sin guion`);
    assert.ok(g.texto.length >= 5, `${c.id}: guion demasiado corto`);
    assert.ok(g.establecido.length > 0 && g.incierto.length > 0, `${c.id}: falta separar lo establecido de lo incierto`);
    assert.ok(g.referencias.length > 0, `${c.id} sin referencias`);
    for (const r of g.referencias) {
      assert.ok(r.cita.trim().length > 20, `${c.id}: cita vacía`);
      assert.ok(r.pmid || r.url, `${c.id}: referencia sin PMID ni dirección: ${r.cita}`);
      if (r.pmid) assert.match(r.pmid, /^\d{6,9}$/, `${c.id}: PMID mal formado`);
      if (r.doi) assert.match(r.doi, /^10\.\d{4,9}\//, `${c.id}: DOI mal formado`);
      if (r.url) assert.match(r.url, /^https:\/\//, `${c.id}: dirección sin https`);
    }
    for (const p of g.texto) assert.ok(!/[–—]/.test(p), `${c.id}: guion con raya larga`);
  }
});

test('los guiones siguen pendientes hasta que la médica los apruebe', () => {
  // Al aprobar un guion, cambia su estado a 'aprobado' y ajusta esta prueba.
  for (const g of Object.values(GUIONES)) assert.equal(g.estado, 'pendiente-aprobacion-medica');
});
