// Klag bedre: statistik uden cookies og uden script i browseren.
//
// Siden tæller besøg på serveren og gemmer kun samlede tal pr. dag: hvilken
// side, hvilket land, hvilken hjemmeside folk kom fra, hvilken slags program der
// hentede siden, og hvilken AI-knap der blev trykket på. IP-adresser og hele
// user agent-strenge bliver aldrig gemt. Uden en D1-database bundet som STATS
// tæller siden ingenting og virker som før.

const AI = {
  chatgpt: "https://chatgpt.com/",
  claude: "https://claude.ai/new",
  copilot: "https://copilot.microsoft.com/",
  vibe: "https://chat.mistral.ai/",
};

const COUNTED = {
  "/": "side",
  "/vejledning.txt": "vejledning",
  "/vejledning.md": "vejledning",
  "/llms.txt": "llms",
};

const OLD_PATHS = new Set(["/", "/index.html", "/vejledning.txt", "/vejledning.md", "/llms.txt", "/og.png"]);

const SCHEMA = "CREATE TABLE IF NOT EXISTS hits (day TEXT NOT NULL, kind TEXT NOT NULL, path TEXT NOT NULL, ai TEXT NOT NULL DEFAULT '', ref TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', agent TEXT NOT NULL DEFAULT '', n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, kind, path, ai, ref, country, agent))";

const UPSERT = "INSERT INTO hits (day, kind, path, ai, ref, country, agent, n) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 1) ON CONFLICT (day, kind, path, ai, ref, country, agent) DO UPDATE SET n = n + 1";

let ready = null;

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);

  // Produktionsadressen på pages.dev sender videre til klagbedre.dk.
  // Forhåndsvisninger (abc123.klagbedre.pages.dev) får lov at blive.
  if (url.hostname.endsWith(".pages.dev") && url.hostname.split(".").length === 3) {
    return Response.redirect("https://klagbedre.dk" + url.pathname + url.search, 301);
  }

  if (url.pathname.startsWith("/aaben/")) {
    const ai = url.pathname.slice("/aaben/".length).replace(/\/$/, "");
    if (!Object.hasOwn(AI, ai)) return next();
    count(context, { kind: "aaben", path: "/aaben/" + ai, ai });
    return new Response(null, { status: 302, headers: { Location: AI[ai], "Cache-Control": "no-store" } });
  }

  if (url.pathname === "/fra-moltke" || url.pathname.startsWith("/fra-moltke/")) {
    const rest = url.pathname.slice("/fra-moltke".length) || "/";
    count(context, { kind: "gammelt-link", path: OLD_PATHS.has(rest) ? rest : "(andet)" });
    // 301, så søgemaskiner flytter alt til klagbedre.dk. no-store, så browsere
    // ikke husker springet, og gamle links stadig bliver talt.
    return new Response(null, { status: 301, headers: { Location: url.origin + rest + url.search, "Cache-Control": "no-store" } });
  }

  if (url.pathname === "/statistik") return statistik(context);

  const res = await next();
  const kind = COUNTED[url.pathname];
  if (kind && res.status === 200) count(context, { kind, path: url.pathname });
  return res;
}

function count(context, hit) {
  const { request, env } = context;
  try {
    if (!env.STATS || request.method !== "GET") return;
    if (new URL(request.url).hostname !== "klagbedre.dk") return;
    const purpose = (request.headers.get("sec-purpose") || request.headers.get("purpose") || "").toLowerCase();
    if (purpose.includes("prefetch")) return;
    const self = "klagbedre.dk";
    const values = [
      today(),
      hit.kind,
      hit.path,
      hit.ai || "",
      refHost(request.headers.get("referer"), self),
      ((request.cf && request.cf.country) || "").slice(0, 2),
      agentOf(request.headers.get("user-agent") || "", request.headers.get("accept-language")),
    ];
    context.waitUntil(write(env.STATS, values).catch(() => {}));
  } catch (e) {
    // Tællingen må aldrig stoppe siden.
  }
}

async function write(db, values) {
  if (!ready) ready = db.prepare(SCHEMA).run().catch((e) => { ready = null; throw e; });
  await ready;
  await db.prepare(UPSERT).bind(...values).run();
}

function today(offsetDays = 0) {
  const d = new Date(Date.now() - offsetDays * 86400000);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Copenhagen", year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(d)
      .map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function refHost(ref, self) {
  if (!ref) return "";
  try {
    const u = new URL(ref);
    let h = u.hostname.toLowerCase();
    if (u.protocol === "android-app:") return h.replace(/[^a-z0-9.-]/g, "").slice(0, 100);
    h = h.replace(/^www\./, "");
    if (/^(m|l|lm)\.[^.]+\.[^.]+/.test(h)) h = h.replace(/^(m|l|lm)\./, "");
    if (h === self || h === "klagbedre.dk" || h.endsWith(".klagbedre.dk")) return "";
    return h.replace(/[^a-z0-9.-]/g, "").slice(0, 100);
  } catch (e) {
    return "";
  }
}

// Robotter, der udgiver sig for at være en browser, sender sjældent Accept-Language.
// Rigtige browsere gør det altid, så uden den tæller besøget som Robot.
function agentOf(ua, lang) {
  const rules = [
    [/ChatGPT-User/i, "ChatGPT"],
    [/OAI-SearchBot/i, "ChatGPT-søgning"],
    [/GPTBot/i, "GPTBot"],
    [/Claude-User/i, "Claude"],
    [/Claude-SearchBot/i, "Claude-søgning"],
    [/ClaudeBot/i, "ClaudeBot"],
    [/Perplexity-User/i, "Perplexity"],
    [/PerplexityBot/i, "Perplexity-søgning"],
    [/MistralAI-User/i, "Mistral"],
    [/Googlebot|bingbot|DuckDuckBot|Applebot|YandexBot|Baiduspider|SeznamBot|Qwantbot|Ecosia/i, "Søgemaskine"],
    [/facebookexternalhit|LinkedInBot|Slackbot|Twitterbot|WhatsApp|TelegramBot|Discordbot|SkypeUriPreview|redditbot|Iframely|Embedly|Pinterest|Mastodon|Bluesky|Cardyb/i, "Linkforhåndsvisning"],
    [/bot\b|bot\/|crawl|spider|slurp|curl|wget|python|httpx|go-http|java\/|okhttp|headless|axios|node-fetch|scrapy|feed|monitor|uptime|lighthouse|pagespeed|scan|censys|expanse|zgrab|nuclei|nmap|measurement|research/i, "Robot"],
    [/Mozilla\/5\.0/, "Browser"],
  ];
  for (const [re, label] of rules) {
    if (!re.test(ua)) continue;
    return label === "Browser" && !lang ? "Robot" : label;
  }
  return "Andet";
}

// Statistiksiden: klagbedre.dk/statistik, beskyttet af adgangskoden i STATS_PASSWORD.

async function statistik({ request, env }) {
  if (!env.STATS || !env.STATS_PASSWORD) return new Response("Ikke fundet", { status: 404 });
  if (!(await authorized(request, env.STATS_PASSWORD))) {
    return new Response("Log ind for at se statistikken.", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Klag bedre statistik", charset="UTF-8"', "Cache-Control": "no-store" },
    });
  }
  const url = new URL(request.url);
  const days = Math.min(Math.max(parseInt(url.searchParams.get("dage") || "30", 10) || 30, 1), 366);
  const since = today(days - 1);
  const db = env.STATS;
  if (!ready) ready = db.prepare(SCHEMA).run().catch((e) => { ready = null; throw e; });
  await ready;
  const q = (sql) => db.prepare(sql).bind(since);
  const [daily, refs, countries, ais, fetchers, pageAgents, old] = (
    await db.batch([
      q(`SELECT day,
           SUM(CASE WHEN kind='side' AND agent='Browser' THEN n ELSE 0 END) AS sider,
           SUM(CASE WHEN kind='aaben' AND agent='Browser' THEN n ELSE 0 END) AS aaben,
           SUM(CASE WHEN kind IN ('vejledning','llms') AND agent IN ('ChatGPT','Claude','Perplexity','Mistral') THEN n ELSE 0 END) AS ai_hent,
           SUM(CASE WHEN kind='gammelt-link' AND agent='Browser' THEN n ELSE 0 END) AS gamle
         FROM hits WHERE day >= ?1 GROUP BY day ORDER BY day DESC`),
      q(`SELECT ref AS k, SUM(n) AS n FROM hits WHERE day >= ?1 AND kind='side' AND agent='Browser' GROUP BY ref ORDER BY n DESC LIMIT 25`),
      q(`SELECT country AS k, SUM(n) AS n FROM hits WHERE day >= ?1 AND kind='side' AND agent='Browser' GROUP BY country ORDER BY n DESC LIMIT 15`),
      q(`SELECT ai AS k, SUM(n) AS n FROM hits WHERE day >= ?1 AND kind='aaben' AND agent='Browser' GROUP BY ai ORDER BY n DESC`),
      q(`SELECT agent || ' · ' || path AS k, SUM(n) AS n FROM hits WHERE day >= ?1 AND kind IN ('vejledning','llms') GROUP BY agent, path ORDER BY n DESC LIMIT 25`),
      q(`SELECT agent AS k, SUM(n) AS n FROM hits WHERE day >= ?1 AND kind='side' GROUP BY agent ORDER BY n DESC`),
      q(`SELECT path AS k, SUM(n) AS n FROM hits WHERE day >= ?1 AND kind='gammelt-link' GROUP BY path ORDER BY n DESC`),
    ])
  ).map((r) => r.results || []);
  const sum = (rows, key) => rows.reduce((a, r) => a + (r[key] || 0), 0);
  const html = page(days, [
    `<p class="big"><b>${fmt(sum(daily, "sider"))}</b> sidevisninger · <b>${fmt(sum(daily, "aaben"))}</b> klik på en AI-knap · <b>${fmt(sum(daily, "ai_hent"))}</b> gange har en AI hentet vejledningen for en bruger · <b>${fmt(sum(daily, "gamle"))}</b> via gamle links og QR-koder</p>`,
    table("Pr. dag", ["Dag", "Sidevisninger", "AI-knapper", "AI har hentet vejledningen", "Via gamle links"], daily.map((r) => [r.day, r.sider, r.aaben, r.ai_hent, r.gamle])),
    table("Hvor folk kommer fra", ["Hjemmeside", "Sidevisninger"], refs.map((r) => [r.k || "Direkte, QR-kode eller app", r.n])),
    table("Lande", ["Land", "Sidevisninger"], countries.map((r) => [r.k || "Ukendt", r.n])),
    table("Hvilken AI folk åbner", ["AI", "Klik"], ais.map((r) => [r.k, r.n])),
    table("Hvem henter vejledningen", ["Program · fil", "Gange"], fetchers.map((r) => [r.k, r.n])),
    table("Hvem henter forsiden", ["Program", "Gange"], pageAgents.map((r) => [r.k, r.n])),
    table("Gamle links fra moltke.website", ["Sti", "Gange"], old.map((r) => [r.k, r.n])),
  ]);
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}

async function authorized(request, password) {
  const header = request.headers.get("authorization") || "";
  if (!header.startsWith("Basic ")) return false;
  try {
    const raw = Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0));
    const decoded = new TextDecoder().decode(raw);
    const given = decoded.slice(decoded.indexOf(":") + 1);
    const enc = new TextEncoder();
    const [a, b] = await Promise.all([
      crypto.subtle.digest("SHA-256", enc.encode(given)),
      crypto.subtle.digest("SHA-256", enc.encode(password)),
    ]);
    return crypto.subtle.timingSafeEqual(a, b);
  } catch (e) {
    return false;
  }
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n) => Number(n || 0).toLocaleString("da-DK");

function table(title, head, rows) {
  const body = rows.length
    ? rows.map((r) => "<tr>" + r.map((c, i) => (i ? `<td class="n">${fmt(c)}</td>` : `<td>${esc(c)}</td>`)).join("") + "</tr>").join("")
    : `<tr><td colspan="${head.length}">Ingen tal endnu</td></tr>`;
  return `<h2>${esc(title)}</h2><table><thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${body}</tbody></table>`;
}

function page(days, parts) {
  const links = [7, 30, 90, 365].map((d) => (d === days ? `<b>${d} dage</b>` : `<a href="?dage=${d}">${d} dage</a>`)).join(" · ");
  return `<!DOCTYPE html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Statistik – Klag bedre</title><style>
:root{color-scheme:light dark;--bg:light-dark(#F2EFE8,#0A0A0A);--ink:light-dark(#0A0A0A,#F2EFE8);--soft:light-dark(#4F4D4A,#B9B6B0);--line:light-dark(#D9D5CC,#2A2928)}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif;padding:max(4vw,16px)}
main{max-width:860px;margin:0 auto}h1{font-size:32px;margin:0 0 6px}h2{font-size:20px;margin:32px 0 8px}
.soft{color:var(--soft)}.big{font-size:18px}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--line)}.n{text-align:right;font-variant-numeric:tabular-nums}a{color:inherit}
</style></head><body><main><h1>Statistik for Klag bedre</h1><p class="soft">De seneste ${days} dage (dansk tid). Vis ${links}</p>${parts.join("")}
<p class="soft">Tallene er sidevisninger, ikke personer. Siden gemmer ingen IP-adresser eller cookies. "AI har hentet vejledningen" tæller, når ChatGPT, Claude, Perplexity eller Mistral henter vejledningen på en brugers vegne. Søgemaskiner, linkforhåndsvisninger og andre robotter er talt for sig.</p></main></body></html>`;
}
