// node ab.mjs <dirA> <dirB> [--n 8] [--routes /,/about] [--spin ms on B] [--desktop] [--fair] [--out f]
import { serve, launch, SLOW_4G, median, rankSum, ROUTES } from "./lib.mjs"; import { loadOnce } from "./load.mjs"; import fs from "node:fs"; import { parseArgs } from "node:util"; import os from "node:os";
const CABLE = { latencyMs: 40, bytesPerSec: 10e6 / 8 }; // Lighthouse desktop profile
const { values: v, positionals: [A, B] } = parseArgs({ allowPositionals: true, options: { n: { type: "string", default: "8" }, routes: { type: "string" }, spin: { type: "string", default: "0" }, desktop: { type: "boolean" }, fair: { type: "boolean" }, out: { type: "string" } } });
const routes = v.routes?.split(",") ?? ROUTES, n = +v.n, M = ["ttfb", "fcp", "lcp", "cls", "tbt", "load"], load0 = os.loadavg()[0];
if (n < 6) throw new Error("the rank-sum test cannot reach p < 0.01 below 6 runs per side"); const a = await serve(A, 4100), b = await serve(B, 4200, { spinMs: +v.spin }), br = await launch(), out = {}; let errs = 0, loads = 0;
for (const r of routes) {
  const S = { a: [], b: [] };
  for (const s of [a, b]) { s.shape(); await loadOnce(br, s.origin + r, { cpu: 1, desktop: v.desktop }); s.shape({ ...(v.desktop ? CABLE : SLOW_4G), fair: v.fair }); }
  for (let i = 0; i < n; i++) for (const k of i % 2 ? ["b", "a"] : ["a", "b"]) { const x = await loadOnce(br, (k === "a" ? a : b).origin + r, v.desktop ? { cpu: 1, desktop: true } : {}); loads++; errs += x.errors.length; S[k].push(x); }
  out[r] = {}; console.log(`\n${r}  lcp: ${S.a[0].lcpEl?.slice(0, 40)} -> ${S.b[0].lcpEl?.slice(0, 40)}  bytes: ${S.a[0].requests}req/${Object.values(S.a[0].bytes).reduce((x, y) => x + y)} -> ${S.b[0].requests}req/${Object.values(S.b[0].bytes).reduce((x, y) => x + y)}`);
  for (const m of M) { const x = S.a.map((q) => q[m]), y = S.b.map((q) => q[m]), ma = median(x), mb = median(y), p = rankSum(x, y), d = mb - ma, f = (z) => (m === "cls" ? z.toFixed(4) : Math.round(z));
    const floor = { cls: 0.002, tbt: 10 }[m] ?? 30, verdict = p < 0.01 && Math.abs(d) > floor ? (d < 0 ? "FASTER" : "SLOWER") : "same";
    out[r][m] = { a: { median: ma, min: Math.min(...x), max: Math.max(...x) }, b: { median: mb, min: Math.min(...y), max: Math.max(...y) }, delta: d, p, verdict, n };
    console.log(`  ${m.padEnd(5)} ${f(ma)} [${f(Math.min(...x))}-${f(Math.max(...x))}] -> ${f(mb)} [${f(Math.min(...y))}-${f(Math.max(...y))}]  d=${f(d)} p=${p.toFixed(4)} ${verdict}`); }
}
console.log(`\nloads=${loads} pageErrors=${errs} serverErrors=${[...new Set([...a.errors, ...b.errors])].length} loadavg=${load0.toFixed(1)}`);
if (v.out) fs.writeFileSync(v.out, JSON.stringify(out, null, 1)); await br.close(); a.stop(); b.stop(); process.exit();
