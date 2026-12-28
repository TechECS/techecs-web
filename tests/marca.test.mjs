import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { actualizar, huella } from '../scripts/marca.mjs';

const json = (r) => JSON.parse(readFileSync(r, 'utf8'));
const config = json('marca.json');

test('la copia de la marca es la de la versión apuntada y nadie la ha editado aquí', () => {
  const lock = json('marca.lock.json');
  assert.equal(lock.version, config.version);
  assert.deepEqual(Object.keys(lock.huellas).sort(), Object.values(config.archivos).sort());
  for (const [ruta, h] of Object.entries(lock.huellas)) {
    assert.equal(huella(ruta), h, `${ruta} se cambia en ${config.repositorio}, no aquí`);
  }
});

// Una marca de mentira con los mismos archivos, para probar el script sin red.
function preparar() {
  const web = mkdtempSync(join(tmpdir(), 'web-')), marca = mkdtempSync(join(tmpdir(), 'marca-'));
  cpSync('marca.json', join(web, 'marca.json'));
  for (const origen of Object.keys(config.archivos)) {
    mkdirSync(dirname(join(marca, origen)), { recursive: true });
    writeFileSync(join(marca, origen), `nuevo ${origen}`);
  }
  mkdirSync(join(web, 'site/marca'), { recursive: true });
  writeFileSync(join(web, 'site/marca/viejo.svg'), 'viejo');
  return { web, marca };
}

test('actualizar copia la versión nueva y quita lo que ya no se usa', () => {
  const { web, marca } = preparar();
  actualizar(web, marca, 'v1.2.3', true);
  assert.equal(readFileSync(join(web, 'site/marca/tokens.css'), 'utf8'), 'nuevo brand/tokens.css');
  assert.ok(!existsSync(join(web, 'site/marca/viejo.svg')));
  assert.equal(json(join(web, 'marca.json')).version, 'v1.2.3');
  assert.equal(json(join(web, 'marca.json')).fijada, true);
});

test('si a la versión le falta un archivo, la web se queda como estaba', () => {
  const { web, marca } = preparar();
  rmSync(join(marca, 'brand/tokens.css'));
  assert.throws(() => actualizar(web, marca, 'v1.2.3'), /no tiene brand\/tokens\.css/);
  assert.ok(existsSync(join(web, 'site/marca/viejo.svg')));
});

test('la marca no puede escribir fuera de sus carpetas', () => {
  for (const malo of ['site/index.html', '.github/workflows/x.yml', 'site/marca/../x.css', 'site/marca/x.js']) {
    const { web, marca } = preparar();
    writeFileSync(join(web, 'marca.json'), JSON.stringify({ ...config, archivos: { 'brand/tokens.css': malo } }));
    assert.throws(() => actualizar(web, marca, 'v1.2.3'), /no permitido/, malo);
  }
  const { web, marca } = preparar();
  assert.throws(() => actualizar(web, marca, '$(rm)'), /no válida/);
});
