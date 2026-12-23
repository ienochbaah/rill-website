import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist");
const BASE = "/rill-website/";
const SITE = "https://ienochbaah.github.io";

const pages = JSON.parse(await fs.readFile(path.join(SRC, "data/pages.json"), "utf8"));
const template = await fs.readFile(path.join(SRC, "template.html"), "utf8");
const routes = new Set(pages.map(page => page.route));

function routeKey(value) {
  let pagePath = String(value || "").replace(/^\/+/, "");
  pagePath = path.posix.normalize(pagePath);
  if (pagePath === "." || pagePath === "index.html") return "";
  if (pagePath.endsWith("/index.html")) return pagePath.slice(0, -10);
  if (pagePath.endsWith(".html")) return pagePath;
  return pagePath.endsWith("/") ? pagePath : pagePath + "/";
}

function rewriteUrl(raw, currentRoute) {
  if (!raw || /^(#|https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(raw)) return raw;
  const match = raw.match(/^([^?#]*)([?#].*)?$/);
  const pathname = match ? match[1] : raw;
  const suffix = match && match[2] ? match[2] : "";
  if (!pathname) return raw;
  if (pathname.startsWith(BASE)) return raw;
  if (pathname.startsWith("/")) return BASE + pathname.replace(/^\/+/, "") + suffix;

  const rootKey = routeKey(pathname);
  const currentDir = currentRoute.endsWith("/")
    ? currentRoute
    : path.posix.dirname(currentRoute || "index.html");
  const relativeKey = routeKey(path.posix.join(currentDir, pathname));
  const target = routes.has(rootKey)
    ? rootKey
    : routes.has(relativeKey)
      ? relativeKey
      : path.posix.normalize(pathname).replace(/^\.\//, "");
  return BASE + target + suffix;
}

function rewriteLinks(markup, route) {
  return markup.replace(/\b(href|src|action)=(["'])(.*?)\2/gi, (all, attr, quote, value) => {
    return attr + "=" + quote + rewriteUrl(value.replaceAll("{{BASE}}", BASE), route) + quote;
  });
}

function canonical(route) {
  if (["property-maintenance/", "rill-care/", "pricing-guide/", "tools/maintenance-planner/"].includes(route)) return SITE + BASE + "rill360/";
  return SITE + BASE + route;
}

function scriptTags() {
  const tags = [];
  tags.push('<script src="' + BASE + 'assets/rill-config.js" defer></script>');
  tags.push('<script src="' + BASE + 'assets/rill-pricing.js" defer></script>');
  tags.push('<script src="' + BASE + 'assets/rill360.js" defer></script>');
  tags.push('<script src="' + BASE + 'assets/site.js" defer></script>');
  return tags.join("\n  ");
}

await fs.rm(DIST, { recursive: true, force: true });
await fs.mkdir(DIST, { recursive: true });
await fs.cp(path.join(ROOT, "public"), DIST, { recursive: true });
await fs.cp(path.join(ROOT, "admin"), path.join(DIST, "admin"), { recursive: true });
await fs.mkdir(path.join(DIST, "assets"), { recursive: true });

await fs.copyFile(path.join(ROOT, "assets/rill-config.js"), path.join(DIST, "assets/rill-config.js"));
const pricing = JSON.parse(await fs.readFile(path.join(SRC, "data/pricing.json"), "utf8"));
await fs.writeFile(path.join(DIST, "assets/pricing.json"), JSON.stringify(pricing, null, 2) + "\n", "utf8");
await fs.writeFile(path.join(DIST, "assets/rill-pricing.js"), "window.RILL_PRICING = " + JSON.stringify(pricing) + ";\n", "utf8");
await fs.copyFile(path.join(SRC, "data/services.json"), path.join(DIST, "assets/services.json"));

const footer = (await fs.readFile(path.join(SRC, "footer.html"), "utf8")).replaceAll("{{BASE}}", BASE);
const sitemap = [];

for (const page of pages) {
  let content = await fs.readFile(path.join(SRC, "pages", page.source), "utf8");
  if (page.route.startsWith("areas/") && page.route !== "areas/") {
    content = content.replace(/travel adjustment/gi, "flat travel allowance");
    content = content.replaceAll("Request a plumbing visit", "Book RILL").replaceAll("Start a booking", "Book RILL").replaceAll("Get my estimate", "Book RILL");
    content = content.replace(/This location is listed in RILL’s published service-area directory\.[\s\S]*?RILL confirms availability before accepting a visit\./, "This location has a RILL service-area guide. Each request is checked against the 50 km road-distance coverage limit from Kasoa, the work scope and availability. A listing is not a guarantee of immediate attendance. Areas outside standard coverage require review and a custom quotation before acceptance. One flat travel allowance is included in the final confirmed price for approved covered areas.");
    content = content.replace(/RILL reviews requests from [^.]+ individually\.[\s\S]*?same-day attendance is guaranteed\./, "Each request is checked against the 50 km road-distance coverage limit from Kasoa, the work scope and availability. Areas outside standard coverage require review and a custom quotation before acceptance. One flat travel allowance is included in the final confirmed price for approved covered areas.");
  }
  const body = rewriteLinks(content.replaceAll("{{BASE}}", BASE), page.route);
  const output = page.route === ""
    ? "index.html"
    : page.route.endsWith(".html")
      ? page.route
      : page.route + "index.html";
  const canonicalUrl = canonical(page.route);

  const rendered = template
    .replaceAll("{{TITLE}}", page.title.replaceAll("&", "&amp;"))
    .replaceAll("{{DESCRIPTION}}", page.description.replaceAll("&", "&amp;").replaceAll('"', "&quot;"))
    .replaceAll("{{CANONICAL}}", canonicalUrl)
    .replaceAll("{{BODY_CLASS}}", page.bodyClass || "")
    .replaceAll("{{BASE}}", BASE)
    .replaceAll("{{CONTENT}}", body)
    .replaceAll("{{FOOTER}}", footer)
    .replaceAll("{{SCRIPTS}}", scriptTags());

  const outputPath = path.join(DIST, output);
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, rendered, "utf8");
  if (page.route !== "404.html") sitemap.push(canonicalUrl);
}

await fs.writeFile(
  path.join(DIST, "robots.txt"),
  "User-agent: *\nAllow: /\nSitemap: " + SITE + BASE + "sitemap.xml\n"
);
await fs.writeFile(
  path.join(DIST, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    sitemap.map(url => "  <url><loc>" + url + "</loc></url>").join("\n") +
    "\n</urlset>\n"
);

console.log("Built " + pages.length + " static HTML pages into dist/.");
