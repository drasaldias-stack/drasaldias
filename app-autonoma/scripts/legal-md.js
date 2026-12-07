// Genera legal/privacidad.md y legal/condiciones.md desde src/content/legal.ts.
// Uso: npm run legal:md (desde app-autonoma). Corre con tsx, que permite cargar el archivo TypeScript.
const { writeFileSync } = require('node:fs');
const { join } = require('node:path');

const { DOCUMENTOS_LEGALES, documentoMarkdown } = require('../src/content/legal.ts');

const carpeta = join(__dirname, '..', 'legal');
for (const doc of Object.values(DOCUMENTOS_LEGALES)) {
  const ruta = join(carpeta, `${doc.id}.md`);
  writeFileSync(ruta, documentoMarkdown(doc));
  console.log(`Escrito ${ruta}`);
}
