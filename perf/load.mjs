import { launch } from "./lib.mjs";
// Lighthouse mobile profile, applied (not simulated): 4x CPU, 562.5 ms RTT, 1.47 Mbps down.
export const MOBILE = { viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true };
const observe = () => {
  const m = (window.__m = { lcp: null, cls: 0, fcp: 0, long: [], sess: 0, first: 0, last: 0 });
  const on = (type, f) => new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({ type, buffered: true });
  on("largest-contentful-paint", (e) => (m.lcp = { t: e.startTime, size: e.size, url: e.url, load: e.loadTime, el: e.element && `${e.element.tagName}.${(e.element.textContent || e.element.currentSrc || e.element.poster || "").trim().slice(0, 40)}` }));
  on("paint", (e) => e.name === "first-contentful-paint" && (m.fcp = e.startTime));
  on("longtask", (e) => m.long.push([e.startTime, e.duration]));
  on("layout-shift", (e) => { if (e.hadRecentInput) return; if (m.sess && e.startTime - m.last < 1000 && e.startTime - m.first < 5000) m.sess += e.value; else { m.sess = e.value; m.first = e.startTime; } m.last = e.startTime; m.cls = Math.max(m.cls, m.sess); });
};
export async function loadOnce(browser, url, { cpu = 4, net = true, desktop = false } = {}) {
  const ctx = await browser.newContext(desktop ? { viewport: { width: 1440, height: 900 } } : MOBILE);
  try {
    const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
    const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("requestfailed", (r) => errors.push(r.url()));
    await page.addInitScript(observe);
    await cdp.send("Network.enable");
    const byId = new Map(), bytes = {}; let inflight = 0, quiet = Date.now();
    cdp.on("Network.requestWillBeSent", () => { inflight++; quiet = Date.now(); });
    cdp.on("Network.responseReceived", (e) => byId.set(e.requestId, e));
    const done = () => { inflight--; quiet = Date.now(); };
    cdp.on("Network.loadingFailed", done);
    cdp.on("Network.loadingFinished", (e) => { done(); const t = byId.get(e.requestId)?.type ?? "Other"; bytes[t] = (bytes[t] ?? 0) + e.encodedDataLength; });
    if (net) await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 562.5, downloadThroughput: 1474560 / 8, uploadThroughput: 675000 / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    await page.goto(url, { waitUntil: "load" });
    const end = Date.now() + 15000;
    while ((inflight > 0 || Date.now() - quiet < 700) && Date.now() < end) await page.waitForTimeout(50);
    const r = await page.evaluate(() => {
      const n = performance.getEntriesByType("navigation")[0], m = window.__m, res = performance.getEntriesByType("resource");
      const L = m.lcp?.url && res.find((x) => x.name === m.lcp.url);
      return { ttfb: n.responseStart, fcp: m.fcp, lcp: m.lcp?.t, cls: m.cls, tbt: m.long.filter(([s, d]) => s + d > m.fcp).reduce((a, [, d]) => a + d - 50, 0), load: n.loadEventEnd,
        lcpEl: m.lcp?.el, lcpUrl: m.lcp?.url, parts: L ? { loadDelay: L.requestStart - n.responseStart, loadTime: L.responseEnd - L.requestStart, renderDelay: m.lcp.t - L.responseEnd } : { renderDelay: m.lcp?.t - n.responseStart },
        long: m.long, res: res.map((x) => [x.name.replace(location.origin, "").slice(0, 110), x.initiatorType, Math.round(x.startTime), Math.round(x.responseEnd), x.encodedBodySize]) };
    });
    return { ...r, bytes, requests: byId.size, errors };
  } finally { await ctx.close(); }
}
