// Separate local collector. Never include the totals file in the static site.
import { createServer } from "node:http";
import { readFileSync, writeFileSync, renameSync, existsSync } from "node:fs";
import { projectCode } from "../lib/project-code.ts";
const allowed = new Set(Object.values(projectCode));
const file = process.env.COUNT_FILE;
const origin = process.env.COUNT_ORIGIN;
if (!file || !origin) throw Error("Set COUNT_FILE and COUNT_ORIGIN");
const counts = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
createServer((req, res) => {
  if (
    req.method !== "POST" ||
    req.url !== "/count" ||
    req.headers.origin !== origin ||
    req.headers.dnt === "1" ||
    req.headers["sec-gpc"] === "1"
  ) {
    res.writeHead(403).end();
    return;
  }
  let code = "";
  req.on("data", (b) => {
    if (code.length < 40) code += b.toString();
  });
  req.on("end", () => {
    if (!allowed.has(code)) {
      res.writeHead(400).end();
      return;
    }
    counts[code] = (counts[code] ?? 0) + 1;
    writeFileSync(file + ".tmp", JSON.stringify(counts), { mode: 0o600 });
    renameSync(file + ".tmp", file);
    res.writeHead(204).end();
  });
}).listen(Number(process.env.COUNT_PORT ?? 4371), "127.0.0.1");
