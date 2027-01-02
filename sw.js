// Shows alerts pushed by the castle-alerts and exchange-alerts functions, with the page closed. Copied to site/sw.js.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let m = {};
  try { m = e.data.json(); } catch {}
  let body = m.body ?? "Something changed on the castle map.";
  // Exchange prices are as old as their hour; the server doesn't know this browser's time zone.
  if (m.pricesTo) body += `\nPrices to ${new Date(m.pricesTo * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}; check live rates in game.`;
  e.waitUntil(self.registration.showNotification(m.title ?? "Castle war", { body, data: { page: m.page === "exchange.html" ? m.page : "index.html", league: m.league ?? null, castle: m.castle ?? null, item: m.item ?? null } }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const { page: file = "index.html", league, castle, item } = e.notification.data ?? {}, url = new URL(file, self.registration.scope);
  if (league) url.searchParams.set("league", league);
  if (castle != null) url.searchParams.set("castle", castle);
  if (item) url.searchParams.set("item", item);
  e.waitUntil((async () => {
    const page = (await self.clients.matchAll({ type: "window" })).find((c) => { const at = new URL(c.url).pathname; return at.endsWith(`/${file}`) || (file === "index.html" && at.endsWith("/")); });
    if (page) {
      try { await page.navigate(url.href); await page.focus(); return; } catch {}
    }
    await self.clients.openWindow(url.href);
  })());
});
