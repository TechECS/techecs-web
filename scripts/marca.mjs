// Copia en la web los archivos de una versión de la marca ya descargada y apunta sus huellas.
//   node scripts/marca.mjs ../techecs-marca v1.0.0 [--fijar]
// Qué se copia y a dónde: marca.json. No usa la red ni hace commits.
import { createHash } from 'node:crypto';
import { cpSync, lstatSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const huella = (ruta) => createHash('sha256').update(readFileSync(ruta)).digest('hex');

// La marca solo puede escribir recursos en site/marca/ y el favicon: nunca páginas, scripts ni workflows.
const DESTINO = /^site\/(marca\/([\w-]+\/)*[\w-]+\.(css|svg|png|woff2|txt)|favicon\.ico)$/;

export function actualizar(web, marca, version, fijada = false) {
  if (!/^v\d+\.\d+\.\d+$/.test(version)) throw new Error(`Versión no válida: ${version}`);
  const config = JSON.parse(readFileSync(join(web, 'marca.json'), 'utf8'));
  const base = realpathSync(marca) + sep;
  const copias = Object.entries(config.archivos).map(([origen, destino]) => {
    if (!DESTINO.test(destino)) throw new Error(`Destino no permitido: ${destino}`);
    const ruta = join(marca, origen);
    if (!lstatSync(ruta, { throwIfNoEntry: false })?.isFile() || !realpathSync(ruta).startsWith(base)) {
      throw new Error(`La versión ${version} no tiene ${origen}`);
    }
    return [ruta, destino];
  });
  // Se comprueba todo antes de tocar nada: si falta un archivo, la web se queda como estaba.
  rmSync(join(web, 'site/marca'), { recursive: true, force: true });
  const huellas = {};
  for (const [ruta, destino] of copias) {
    mkdirSync(dirname(join(web, destino)), { recursive: true });
    cpSync(ruta, join(web, destino));
    huellas[destino] = huella(join(web, destino));
  }
  writeFileSync(join(web, 'marca.json'), JSON.stringify({ ...config, version, fijada }, null, 2) + '\n');
  writeFileSync(join(web, 'marca.lock.json'), JSON.stringify({ version, huellas }, null, 2) + '\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [marca, version, opcion] = process.argv.slice(2);
  if (!marca || !version) {
    console.error('Uso: node scripts/marca.mjs <carpeta de techecs-marca> <versión> [--fijar]');
    process.exit(1);
  }
  actualizar(resolve(fileURLToPath(import.meta.url), '../..'), marca, version, opcion === '--fijar');
  console.log(`Marca actualizada a ${version}.`);
}
