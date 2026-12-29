import http from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = resolve("dist");
const redirects = JSON.parse(readFileSync(root + "/ref/redirects.json", "utf8"));
const mime = {
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
  ".md": "text/markdown",
  ".proto": "text/plain",
  ".xml": "application/xml",
};
function markdown(header = "") {
  const accept = header
    .toLowerCase()
    .split(",")
    .map((x) => x.trim().split(/\s*;\s*/));
  function score(type) {
    for (const pattern of [type, "text/*", "*/*"]) {
      const match = accept.find((v) => v[0] === pattern);
      if (match) {
        const q = Number(match.find((x) => x.startsWith("q="))?.slice(2) ?? 1);
        return q >= 0 && q <= 1 ? q : 0;
      }
    }
    return 0;
  }
  return score("text/markdown") > score("text/html");
}
export function serve() {
  return http.createServer((req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'",
    );
    if (!["GET", "HEAD"].includes(req.method)) {
      res.writeHead(405).end();
      return;
    }
    let path;
    try {
      path = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (!/^\/[a-z0-9_.\-\/]*$/i.test(path) || path.includes("..") || path.includes("//")) {
      res.writeHead(400).end();
      return;
    }
    if (!extname(path) && !path.endsWith("/")) path += "/";
    if (Object.hasOwn(redirects, path)) {
      res.writeHead(308, { Location: redirects[path] }).end();
      return;
    }
    if (path.endsWith("/")) {
      res.setHeader("Vary", "Accept");
      path += markdown(req.headers.accept) ? "index.md" : "index.html";
    }
    let file = root + path;
    if (!existsSync(file) || !statSync(file).isFile()) {
      file = root + "/404.html";
      res.statusCode = 404;
    }
    res.setHeader(
      "Content-Type",
      (mime[extname(file)] || "application/octet-stream") + "; charset=utf-8",
    );
    res.setHeader("Cache-Control", "private, max-age=0, must-revalidate");
    res.end(req.method === "HEAD" ? undefined : readFileSync(file));
  });
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  serve().listen(4321, "127.0.0.1", () => console.log("http://127.0.0.1:4321"));
