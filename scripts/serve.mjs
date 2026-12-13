import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {extname} from "node:path";
const source = new URL(
  process.argv.includes("--built") ? "../build/" : "../public/",
  import.meta.url
);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".png": "image/png",
  ".pdf": "application/pdf",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".txt": "text/plain"
};
const port = Number(process.env.PORT || 3000);
createServer(async (req, res) => {
  let path = new URL(req.url, "http://localhost").pathname.slice(1);
  if (!path) path = "index.html";
  if (!extname(path)) path = path.replace(/\/$/, "") + ".html";
  let data;
  try {
    if (
      !/^[a-zA-Z0-9_/.-]+$/.test(path) ||
      path.startsWith("/") ||
      path.includes("..")
    )
      throw Error();
    data = await readFile(new URL(path, source));
  } catch {
    res.statusCode = 404;
    path = "404.html";
    data = await readFile(new URL(path, source));
  }
  res.setHeader(
    "Content-Type",
    types[extname(path)] || "application/octet-stream"
  );
  res.end(data);
}).listen(port, process.env.HOST || "127.0.0.1", () =>
  console.log("Mahone Bay at http://localhost:" + port)
);
