import { execFileSync, spawn } from "node:child_process";
import http2 from "node:http2";
import http from "node:http";
import fs from "node:fs";
import zlib from "node:zlib";
import crypto from "node:crypto";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

const here = import.meta.dirname;
export const ROUTES = ["/", "/about", "/projects/sous", "/projects/delta-palette", "/projects/mirai-arcade", "/projects/ucf-spots", "/projects/mcp-doc-server"];
export const CHROME = process.env.CHROME_PATH ?? fs.globSync(path.join(os.homedir(), "Library/Caches/ms-playwright/chromium-*/chrome-mac*/*.app/Contents/MacOS/*"))[0];
if (!fs.existsSync(path.join(here, "key.pem"))) execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", "key.pem", "-out", "cert.pem", "-days", "3650", "-subj", "/CN=localhost", "-addext", "subjectAltName=DNS:localhost"], { cwd: here, stdio: "ignore" });
const key = fs.readFileSync(path.join(here, "key.pem")), cert = fs.readFileSync(path.join(here, "cert.pem"));
const spki = crypto.createHash("sha256").update(new crypto.X509Certificate(cert).publicKey.export({ type: "spki", format: "der" })).digest("base64");
export const CHROME_ARGS = [`--ignore-certificate-errors-spki-list=${spki}`];
export const launch = (opts = {}) => chromium.launch({ executablePath: CHROME, args: ["--headless=new", ...CHROME_ARGS], ...opts });

// Link shaper for one connection: fixed latency per request, shared bandwidth, strict RFC 9218 urgency order
// (round-robin for incremental responses). Vercel's edge delivers CSS and fonts before async scripts this way.
export const SLOW_4G = { latencyMs: 562.5, bytesPerSec: 1474560 / 8 };
function shaper({ latencyMs, bytesPerSec, fair }) {
  const q = []; let timer, last, credit = 0, turn = 0;
  const tick = () => {
    const now = performance.now(); credit = Math.min(credit + ((now - last) / 1000) * bytesPerSec, 16384); last = now;
    while (credit > 0 && q.length) {
      const top = Math.min(...q.map((e) => e.u)), same = q.filter((e) => e.u === top), e = same.find((x) => !x.inc) ?? same[turn++ % same.length];
      const n = Math.min(1400, e.body.length - e.at, Math.ceil(credit)); e.res.write(e.body.subarray(e.at, e.at + n)); e.at += n; credit -= n;
      if (e.at >= e.body.length || e.res.destroyed) { e.res.end(); q.splice(q.indexOf(e), 1); }
    }
    if (!q.length) { clearInterval(timer); timer = undefined; }
  };
  return (req, res, hit) => setTimeout(() => {
    res.writeHead(hit.status, hit.h); if (!hit.body.length) return res.end();
    const p = req.headers.priority ?? ""; q.push({ res, body: hit.body, at: 0, u: fair ? 0 : +(p.match(/u=(\d)/)?.[1] ?? 3), inc: fair || /\bi\b/.test(p) });
    if (!timer) { last = performance.now(); credit = 0; timer = setInterval(tick, 2); }
  }, latencyMs);
}

// next start behind an in-memory h2 + brotli front, like the production CDN.
export async function serve(dir, port, { spinMs = 0, link } = {}) {
  const up = port + 1000;
  // A server left over from a crash would silently serve an older build.
  if (await new Promise((r) => http.get({ port: up }, () => r(true)).on("error", () => r(false)))) throw new Error(`port ${up} is already in use`);
  const child = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(up)], { cwd: dir, stdio: "ignore" });
  process.once("exit", () => child.kill());
  const cache = new Map(), shapers = new WeakMap(); let shaping = link;
  const errors = [];
  const origin = (url, headers) => new Promise((ok, no) => {
    http.get({ port: up, path: url, headers }, (r) => {
      const b = []; r.on("data", (d) => b.push(d)); r.on("end", () => ok({ status: r.statusCode, headers: r.headers, body: Buffer.concat(b) }));
    }).on("error", no);
  });
  for (let i = 0; ; i++) { try { await origin("/", {}); break; } catch (e) { if (i > 100) throw e; await new Promise((r) => setTimeout(r, 100)); } }
  const server = http2.createSecureServer({ key, cert, allowHTTP1: true }, async (req, res) => {
    if (req.url.startsWith("/_vercel/")) { res.writeHead(200, { "content-type": "text/javascript" }); return res.end(); }
    const pass = {};
    for (const [k, v] of Object.entries(req.headers)) if (/^(accept|rsc|next-|range)/.test(k) && k !== "accept-encoding" && k !== "accept-language") pass[k] = v;
    const id = req.url + JSON.stringify(pass);
    let hit = cache.get(id);
    if (!hit) {
      const r = await origin(req.url, pass);
      if (r.status >= 400) errors.push(`${r.status} ${req.url}`);
      const h = Object.fromEntries(Object.entries(r.headers).filter(([k]) => !/^(connection|keep-alive|transfer-encoding|content-length|date|content-encoding)$/.test(k)));
      let body = r.body;
      if (spinMs && /\.js(\?|$)/.test(req.url)) body = Buffer.concat([Buffer.from(`{const t=performance.now();while(performance.now()-t<${spinMs});}`), body]);
      if (/text|javascript|json|svg|x-component/.test(h["content-type"] ?? "") && r.status === 200) { body = zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }); h["content-encoding"] = "br"; }
      h["content-length"] = body.length;
      hit = { status: r.status, h, body }; cache.set(id, hit);
    }
    if (!shaping) { res.writeHead(hit.status, hit.h); return res.end(hit.body); }
    const sess = req.stream?.session; if (!sess || res.destroyed) return; if (!shapers.has(sess)) shapers.set(sess, shaper(shaping)); shapers.get(sess)(req, res, hit);
  });
  await new Promise((r) => server.listen(port, r));
  return { origin: `https://localhost:${port}`, errors, shape: (l) => { shaping = l; }, stop: () => { server.close(); child.kill(); } };
}
export const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
// Two-sided Mann-Whitney U, normal approximation with tie correction.
export function rankSum(a, b) {
  const all = [...a.map((v) => [v, 0]), ...b.map((v) => [v, 1])].sort((x, y) => x[0] - y[0]);
  let R = 0, T = 0;
  for (let i = 0; i < all.length;) { let j = i; while (j < all.length && all[j][0] === all[i][0]) j++; const r = (i + j + 1) / 2; for (let k = i; k < j; k++) if (!all[k][1]) R += r; T += (j - i) ** 3 - (j - i); i = j; }
  const n = a.length, m = b.length, N = n + m, U = R - (n * (n + 1)) / 2, sd = Math.sqrt(((n * m) / 12) * (N + 1 - T / (N * (N - 1))));
  if (!sd) return 1;
  const z = Math.max(0, Math.abs(U - (n * m) / 2) - 0.5) / sd, t = 1 / (1 + 0.2316419 * z);
  return 2 * 0.3989423 * Math.exp((-z * z) / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
}
