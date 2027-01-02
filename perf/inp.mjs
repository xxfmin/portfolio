// node inp.mjs <dirA> [dirB] [--n 7]: worst Event Timing duration per scripted interaction at 4x CPU.
import { serve, launch, median, rankSum } from "./lib.mjs"; import { MOBILE } from "./load.mjs"; import fs from "node:fs"; import { parseArgs } from "node:util";
const { values: v, positionals: dirs } = parseArgs({ allowPositionals: true, options: { n: { type: "string", default: "7" }, spin: { type: "string", default: "0" }, out: { type: "string" } } });
const sides = []; for (const [i, d] of dirs.entries()) sides.push(await serve(d, 4100 + 100 * i, { spinMs: 0 })); const br = await launch();
const obs = () => { window.__e = []; window.__f = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => e.interactionId && window.__e.push(e.duration))).observe({ type: "event", durationThreshold: 16, buffered: true }); };
const spinClick = +v.spin;
const run = async (origin, slow) => { const o = {}, step = async (path, name, f, opts = MOBILE) => { const c = await br.newContext(opts), p = await c.newPage(); await p.addInitScript(obs);
    if (slow) await p.addInitScript((ms) => addEventListener("click", () => { const t = performance.now(); while (performance.now() - t < ms); }, true), slow);
    await p.goto(origin + path, { waitUntil: "networkidle" }); await p.waitForTimeout(900); const cdp = await c.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); o[name] = await f(p); await c.close(); };
  const worst = async (p) => { await p.waitForTimeout(350); return p.evaluate(() => Math.max(8, ...window.__e)); };
  await step("/about", "song play/pause", async (p) => { const b = p.getByRole("button").first(); await b.tap(); await p.waitForTimeout(250); await b.tap(); return worst(p); });
  await step("/projects/sous", "video start", async (p) => { await p.locator("video").first().scrollIntoViewIfNeeded(); const q = await p.locator("video").first().boundingBox(); await p.touchscreen.tap(q.x + 30, q.y + q.height - 30); return worst(p); });
  await step("/", "navigate to about", async (p) => { await p.getByRole("link", { name: "About me" }).tap(); await p.waitForURL("**/about"); return worst(p); });
  await step("/projects/ucf-spots", "navigate home", async (p) => { await p.getByRole("link", { name: "Back" }).tap(); await p.waitForURL((u) => u.pathname === "/"); return worst(p); });
  const frames = (p) => p.evaluate(() => { window.__run = true; let l = performance.now(); const f = (t) => { window.__f.push(t - l); l = t; if (window.__run) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const p95 = (p) => p.evaluate(() => { window.__run = false; const s = window.__f.slice(1).sort((a, b) => a - b); return s[Math.floor(s.length * 0.95)]; });
  const D = { viewport: { width: 1440, height: 900 } };
  await step("/", "BatCat pointer p95 frame", async (p) => { await frames(p); for (let i = 0; i < 60; i++) await p.mouse.move(400 + i * 8, 300 + (i % 20) * 6); return p95(p); }, D);
  await step("/about", "scroll p95 frame", async (p) => { await frames(p); for (let i = 0; i < 20; i++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(20); } return p95(p); }, D);
  return o; };
const R = sides.map(() => ({})); for (let i = 0; i < +v.n; i++) for (const k of i % 2 ? [...sides.keys()].reverse() : sides.keys()) for (const [q, x] of Object.entries(await run(sides[k].origin, k === 1 ? spinClick : 0))) (R[k][q] ??= []).push(x);
const out = {}; for (const q of Object.keys(R[0])) { const s = R.map((x) => ({ median: median(x[q]), min: Math.min(...x[q]), max: Math.max(...x[q]), n: x[q].length })); const p = R[1] && rankSum(R[0][q], R[1][q]); out[q] = { sides: s, p }; console.log(q.padEnd(26), s.map((x) => `${x.median.toFixed(1)} [${x.min.toFixed(1)}-${x.max.toFixed(1)}]`).join(" -> "), p === undefined ? "" : `p=${p.toFixed(4)}`); }
if (v.out) fs.writeFileSync(v.out, JSON.stringify(out, null, 1)); await br.close(); sides.forEach((s) => s.stop()); process.exit();
