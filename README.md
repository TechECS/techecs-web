# TechECS_EU · Web

La web de TechECS_EU. HTML y CSS, sin dependencias ni paso de compilación. Se publica la carpeta `site/`.

| Qué | Dónde |
|---|---|
| Portada | `site/index.html` |
| Estilos de la web | `site/css/web.css` |
| Marca: colores, letra, logotipo y favicon | `site/marca/` (copia, no se edita) |
| Qué versión de la marca se usa y qué se copia | `marca.json` |

## Marca

La identidad vive en [TechECS/techecs-marca](https://github.com/TechECS/techecs-marca). Esta web se descarga su última versión publicada:

- **Sola, cada 6 horas.** El workflow «Actualizar marca» mira si hay versión nueva, la copia, pasa las pruebas y la sube a `main`. Si las pruebas fallan, no sube nada.
- **Al momento.** Actions → Actualizar marca → Run workflow, con la versión vacía.
- **Volver a una versión anterior.** Lo mismo, escribiendo la versión (`v2.0.0`). Queda fijada hasta que lo ejecutes otra vez con la versión vacía.

El repositorio de marca tiene que ser público para que la web pueda leerlo sin token.

La web no escribe colores ni letras propios: si hace falta uno, se añade primero a la marca. Las pruebas lo comprueban.

## Publicación

Cloudflare está conectado a este repositorio (Workers Builds): cada cambio en `main` se publica en [www.techecs.eu](https://www.techecs.eu), y techecs.eu redirige allí. La configuración está en `wrangler.jsonc`. No hay orden de compilación, y la de despliegue es `npx wrangler deploy`.

## En local

```sh
npx http-server site                              # ver la web
node --test tests/*.test.mjs                      # pruebas
node scripts/marca.mjs ../techecs-marca v2.0.0    # copiar una versión de la marca a mano
```
