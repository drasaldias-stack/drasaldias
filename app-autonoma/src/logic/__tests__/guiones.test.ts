import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CLASES, duracionAnunciada, minutosDeGuion } from '../../content/clases';
import { componentePorId } from '../../content/componentes';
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

test('la duración anunciada coincide con lo que la persona recibe', () => {
  for (const c of CLASES) {
    // Sin video, `minutos` es la duración estimada del video que saldrá del guion.
    if (!c.videoUrl) assert.equal(c.minutos, minutosDeGuion(c.guion!), `${c.id}: minutos no calza con el guion`);
    assert.ok(c.minutos >= 2 && c.minutos <= 6, `${c.id}: ${c.minutos} min fuera de lo esperable para un guion de clase corta`);
    // Sin video, la pantalla solo muestra resumen y puntos: no puede anunciar la duración del guion como lectura.
    const anuncio = duracionAnunciada(c);
    if (!c.videoUrl) assert.match(anuncio, /^[12] min de lectura$/, `${c.id}: ${anuncio}`);
    else assert.equal(anuncio, `${c.minutos} min de video`);
  }
  assert.equal(duracionAnunciada({ ...CLASES[0], videoUrl: 'https://ejemplo.cl/v.mp4', minutos: 4 }), '4 min de video');
});

test('el arroz cocido no se guarda refrigerado más de 24 horas', () => {
  // Criterio de Food Standards Scotland, pendiente de confirmación médica (ver incierto de c03).
  const arroz = componentePorId('c_arroz')!;
  assert.equal(arroz.refrigeradorDias, 1);
  assert.ok(arroz.congelable);
  assert.match(arroz.conservacion ?? '', /24 horas/);
});
