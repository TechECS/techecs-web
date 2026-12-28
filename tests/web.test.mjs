import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const leer = (r) => readFileSync(r, 'utf8');
const paginas = ['site/index.html', 'site/404.html', 'site/aviso-legal.html'];

test('los archivos enlazados existen y las anclas también', () => {
  for (const f of paginas) {
    const html = leer(f);
    for (const [, ruta] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (/^(https:\/\/|mailto:)/.test(ruta) || ruta === '/') continue;
      if (ruta.startsWith('#')) assert.ok(html.includes(`id="${ruta.slice(1)}"`), `${f}: ${ruta}`);
      else {
        const [archivo, ancla] = ruta.split('#');
        assert.ok(existsSync(join('site', archivo)), `${f}: ${ruta}`);
        if (ancla) assert.ok(leer(join('site', archivo)).includes(`id="${ancla}"`), `${f}: ${ruta}`);
      }
    }
  }
});

test('la web no escribe colores ni letras propios: usa los de la marca', () => {
  const css = leer('site/css/web.css');
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b(?=[;\s,)])|rgba?\(|hsla?\(/i);
  assert.doesNotMatch(css, /font-family/);
});

test('las variables de marca que usa la web existen en la copia', () => {
  const definidas = new Set((leer('site/marca/tokens.css') + leer('site/marca/temas.css')).match(/--te-[\w-]+(?=:)/g));
  for (const [v] of leer('site/css/web.css').matchAll(/(?<=var\()--te-[\w-]+/g)) assert.ok(definidas.has(v), v);
});

test('la portada no carga nada de otros sitios', () => {
  for (const f of paginas) assert.doesNotMatch(leer(f), /<script|<iframe|src="https?:|rel="stylesheet" href="https?:/, f);
});

test('el mapa del sitio lista la dirección canónica de cada página que Google puede indexar', () => {
  const indexables = paginas.filter((f) => !/name="robots" content="noindex"/.test(leer(f)));
  const canonicas = indexables.map((f) => leer(f).match(/rel="canonical" href="([^"]+)"/)[1]);
  const mapa = [...leer('site/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(mapa.sort(), canonicas.sort());
  assert.match(leer('site/robots.txt'), /^Sitemap: https:\/\/www\.techecs\.eu\/sitemap\.xml$/m);
});
