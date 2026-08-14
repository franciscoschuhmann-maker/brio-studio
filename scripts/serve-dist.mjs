/**
 * Servidor estático de `dist/` en PRIMER PLANO.
 *
 * ¿Por qué no `astro preview`? Porque en Astro 7 se demoniza: el proceso de npm
 * termina enseguida y Playwright lo interpreta como "el server murió". Este
 * script se queda vivo, que es lo que `webServer` necesita.
 *
 * Reproduce el comportamiento de Cloudflare Pages en lo que importa para los
 * tests: `trailingSlash: 'never'`, index.html por directorio y un 404.html que
 * responde con status 404 de verdad.
 *
 *   node scripts/serve-dist.mjs [puerto]
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, readFileSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createBrotliCompress, createGzip, constants as zlibConstants } from 'node:zlib';

const PORT = Number(process.argv[2] ?? process.env.PORT ?? 4321);
const ROOT = 'dist';

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.ico': 'image/x-icon',
};

/** Resuelve una URL a un archivo dentro de dist/, sin salirse del directorio. */
function resolver(urlPath) {
  const limpio = decodeURIComponent(urlPath.split('?')[0] ?? '/');
  // normalize + startsWith frena los `../` de path traversal.
  const destino = normalize(join(ROOT, limpio));
  if (!destino.startsWith(normalize(ROOT))) return null;

  const candidatos = [destino, `${destino}.html`, join(destino, 'index.html')];
  for (const candidato of candidatos) {
    if (existsSync(candidato) && statSync(candidato).isFile()) return candidato;
  }
  return null;
}

/** Tipos que conviene comprimir. Fuentes e imágenes ya vienen comprimidas. */
const COMPRIMIBLES = new Set(['.html', '.css', '.js', '.json', '.svg', '.txt', '.xml']);

/**
 * Devuelve el compresor que corresponda según Accept-Encoding.
 *
 * Existe para que las mediciones de rendimiento sean honestas: Cloudflare sirve
 * todo con Brotli, y medir Lighthouse contra un servidor sin comprimir infla el
 * LCP con bytes que en producción no viajan.
 */
function compresor(accept, ext) {
  if (!COMPRIMIBLES.has(ext)) return null;
  const acepta = String(accept ?? '');
  if (acepta.includes('br')) {
    return {
      encoding: 'br',
      stream: createBrotliCompress({
        params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 5 },
      }),
    };
  }
  if (acepta.includes('gzip')) return { encoding: 'gzip', stream: createGzip() };
  return null;
}

/**
 * Ejecuta las Pages Functions localmente.
 *
 * En producción las corre Cloudflare. Acá se importan a mano para que las
 * pruebas end-to-end recorran el MISMO código que atiende en el borde, en vez
 * de un simulacro que puede divergir sin que nadie se entere.
 *
 * El entorno sale de `process.env`, así que por defecto no hay destino
 * configurado y la función responde 503: es exactamente el caso que el
 * formulario tiene que manejar sin mentir.
 */
async function atenderFuncion(req, res) {
  const ruta = (req.url ?? '/').split('?')[0];
  if (!ruta.startsWith('/api/')) return false;

  const modulo = join(process.cwd(), 'functions', ruta.replace(/^\//, '') + '.ts');
  if (!existsSync(modulo)) return false;

  const cuerpo = [];
  for await (const trozo of req) cuerpo.push(trozo);

  const { onRequest } = await import(pathToFileURL(modulo).href);
  const origen = `http://${req.headers.host ?? `localhost:${PORT}`}`;
  const peticion = new Request(new URL(req.url ?? '/', origen).toString(), {
    method: req.method,
    headers: req.headers,
    body: ['GET', 'HEAD'].includes(req.method ?? '') ? undefined : Buffer.concat(cuerpo),
  });

  const respuesta = await onRequest({ request: peticion, env: process.env });
  res.writeHead(respuesta.status, Object.fromEntries(respuesta.headers.entries()));
  res.end(Buffer.from(await respuesta.arrayBuffer()));
  return true;
}

const server = createServer((req, res) => {
  if ((req.url ?? '').startsWith('/api/')) {
    atenderFuncion(req, res)
      .then((atendida) => {
        if (atendida) return;
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404');
      })
      .catch((error) => {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(String(error));
      });
    return;
  }

  const archivo = resolver(req.url ?? '/');

  if (!archivo) {
    const pagina404 = join(ROOT, '404.html');
    if (existsSync(pagina404)) {
      res.writeHead(404, { 'Content-Type': TIPOS['.html'] });
      res.end(readFileSync(pagina404));
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404');
    }
    return;
  }

  const ext = extname(archivo);
  const zip = compresor(req.headers['accept-encoding'], ext);

  const headers = {
    'Content-Type': TIPOS[ext] ?? 'application/octet-stream',
    'Cache-Control': 'no-store',
    Vary: 'Accept-Encoding',
  };
  if (zip) headers['Content-Encoding'] = zip.encoding;

  res.writeHead(200, headers);

  const origen = createReadStream(archivo);
  if (zip) {
    origen.pipe(zip.stream).pipe(res);
  } else {
    origen.pipe(res);
  }
});

server.listen(PORT, () => {
  console.log(`dist/ servido en http://localhost:${PORT}`);
});
