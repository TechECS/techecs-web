import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// El archivo es un módulo para Cloudflare: se carga como texto para no necesitar package.json.
const codigo = readFileSync('src/index.js', 'utf8');
const { default: worker } = await import(`data:text/javascript,${encodeURIComponent(codigo)}`);
const env = { ASSETS: { fetch: () => new Response('web') } };

test('techecs.eu redirige a www conservando la página', () => {
  const r = worker.fetch(new Request('http://techecs.eu/hola?a=1'), env);
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), 'https://www.techecs.eu/hola?a=1');
});

test('www sirve la web', async () => {
  assert.equal(await worker.fetch(new Request('https://www.techecs.eu/'), env).text(), 'web');
});

test('solo se publican techecs.eu y www, ningún otro subdominio', () => {
  const dominios = [...readFileSync('wrangler.jsonc', 'utf8').matchAll(/"pattern": "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(dominios.sort(), ['techecs.eu', 'www.techecs.eu']);
});
