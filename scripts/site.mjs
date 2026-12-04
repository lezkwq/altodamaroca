import { spawnSync } from "node:child_process";
import { access, cp, readFile, rm, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const output = resolve(project, "dist");
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2"
};

async function check() {
  const html = await readFile(resolve(project, "index.html"), "utf8");
  const css = await readFile(resolve(project, "assets/css/site.css"), "utf8");
  const assets = new Set(Array.from(html.matchAll(/(?:href|src|srcset|content)="(assets\/[^" ]+)"/g), ([, path]) => path));
  for (const [, path] of css.matchAll(/url\("(\.\.\/[^" ]+)"\)/g)) {
    assets.add(`assets/css/${path}`);
  }
  await Promise.all(Array.from(assets, (path) => access(resolve(project, path))));

  const ids = Array.from(html.matchAll(/\bid="([^" ]+)"/g), ([, id]) => id);
  if (new Set(ids).size !== ids.length) {
    throw new Error("O documento contém identificadores repetidos.");
  }
  for (const [, hash] of html.matchAll(/href="#([^" ]+)"/g)) {
    if (!ids.includes(hash)) {
      throw new Error(`Destino interno ausente: #${hash}`);
    }
  }
  const syntax = spawnSync(process.execPath, ["--check", resolve(project, "assets/js/site.js")], { stdio: "inherit" });
  if (syntax.status !== 0) {
    throw new Error("O script do site contém erros de sintaxe.");
  }
  console.log(`${assets.size} referências locais e ${ids.length} identificadores verificados.`);
}

async function build() {
  await check();
  await rm(output, { recursive: true, force: true });
  await cp(resolve(project, "assets"), resolve(output, "assets"), { recursive: true });
  await cp(resolve(project, "index.html"), resolve(output, "index.html"));
  console.log("Versão estática pronta em dist/.");
}

async function serve(directory) {
  await access(resolve(directory, "index.html"));
  const port = Number(process.env.POUSADA_PORT || 4173);
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://localhost");
      const pathname = decodeURIComponent(url.pathname);
      const path = resolve(directory, `.${pathname === "/" ? "/index.html" : pathname}`);
      const type = mimeTypes[extname(path)];
      if (!path.startsWith(resolve(directory) + sep) || !type || !(await stat(path)).isFile()) {
        response.writeHead(404).end();
        return;
      }
      const body = request.method === "HEAD" ? undefined : await readFile(path);
      response.writeHead(200, { "Content-Type": type, "Cache-Control": "no-cache" }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  server.listen(port, "127.0.0.1", () => console.log(`Site local em http://127.0.0.1:${port}`));
}

switch (process.argv[2]) {
  case "serve": await serve(project); break;
  case "preview": await serve(output); break;
  case "check": await check(); break;
  case "build": await build(); break;
  default: throw new Error("Use serve, preview, check ou build.");
}
