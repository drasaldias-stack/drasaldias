import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { DOCUMENTOS_LEGALES, documentoMarkdown, fechaDocumento } from '../../content/legal';

test('legal: los archivos Markdown están al día con src/content/legal.ts', () => {
  for (const doc of Object.values(DOCUMENTOS_LEGALES)) {
    const archivo = readFileSync(join(__dirname, '..', '..', '..', 'legal', `${doc.id}.md`), 'utf8');
    assert.equal(archivo, documentoMarkdown(doc), `legal/${doc.id}.md desactualizado: corre npm run legal:md`);
  }
});

test('legal: borrador marcado, fecha válida y sin guiones largos', () => {
  for (const doc of Object.values(DOCUMENTOS_LEGALES)) {
    assert.match(doc.fecha, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!fechaDocumento(doc.fecha).includes('undefined'));
    const md = documentoMarkdown(doc);
    if (doc.borrador) assert.ok(md.includes('Borrador sujeto a revisión legal'));
    assert.ok(!md.includes('—'), `${doc.id}: contiene guion largo`);
    for (const f of doc.fuentes) assert.match(f.url, /^https:\/\//);
  }
});

test('legal: un documento publicado no conserva datos pendientes entre corchetes', () => {
  for (const doc of Object.values(DOCUMENTOS_LEGALES)) {
    if (doc.borrador) continue;
    assert.ok(!/\[[^\]]+\]/.test(documentoMarkdown(doc)), `${doc.id}: quedan datos entre corchetes`);
  }
});
