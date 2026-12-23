import fs from "node:fs/promises";
import path from "node:path";
const ROOT=process.cwd(),SRC=path.join(ROOT,"src"),DIST=path.join(ROOT,"dist");
const BASE="/rill-website/",SITE="https://ienochbaah.github.io";
const pages=JSON.parse(await fs.readFile(path.join(SRC,"data/pages.json"),"utf8"));
const template=await fs.readFile(path.join(SRC,"template.html"),"utf8");
const routes=new Set(pages.map(p=>p.route));
function routeKey(value){let p=String(value||"").replace(/^\\/+ /,"");p=path.posix.normalize(p);if(p==="."||p==="index.html")return "";if(p.endsWith("/index.html"))return p.slice(0,-10);if(p.endsWith(".html"))return p;return p.endsWith("/")?p:p+"/";}
function rewriteUrl(raw,currentRoute){
 if(!raw||/^(#|https?:|mailto:|tel:|data:|javascript:|\\/\\/)/i.test(raw))return raw;
 const match=raw.match(/^([^?#]*)([?#].*)?$/),pathname=match?match[1]:raw,suffix=match&&match[2]?match[2]:"";
 if(!pathname)return raw;if(pathname.startsWith(BASE))return raw;if(pathname.startsWith("/"))return BASE+pathname.replace(/^\\/+ /,"")+suffix;
 const rootKey=routeKey(pathname),currentDir=currentRoute.endsWith("/")?currentRoute:path.posix.dirname(currentRoute||"index.html");
 const relativeKey=routeKey(path.posix.join(currentDir,pathname));
 const target=routes.has(rootKey)?rootKey:routes.has(relativeKey)?relativeKey:path.posix.normalize(pathname).replace(/^\\.\\//,"");
 return BASE+target+suffix;
}
function rewriteLinks(markup,route){return markup.replace(/\\b(href|src|action)=(["'])(.*?)\\2/gi,(all,attr,quote,value)=>attr+"="+quote+rewriteUrl(value.replaceAll("{{BASE}}",BASE),route)+quote);}
function canonical(route){return SITE+BASE+route;}
function scriptTags(page){const tags=[];if(page.needsBooking){tags.push('<script src="'+BASE+'assets/rill-config.js" defer></script>');tags.push('<script src="'+BASE+'assets/rill-booking.js" defer></script>');}tags.push('<script src="'+BASE+'assets/site.js" defer></script>');return tags.join("\\n");}
await fs.rm(DIST,{recursive:true,force:true});await fs.mkdir(DIST,{recursive:true});
await fs.cp(path.join(ROOT,"public"),DIST,{recursive:true});await fs.cp(path.join(ROOT,"admin"),path.join(DIST,"admin"),{recursive:true});
await fs.mkdir(path.join(DIST,"assets"),{recursive:true});
await fs.copyFile(path.join(ROOT,"assets/rill-config.js"),path.join(DIST,"assets/rill-config.js"));
await fs.copyFile(path.join(ROOT,"assets/rill-booking.js"),path.join(DIST,"assets/rill-booking.js"));
await fs.copyFile(path.join(SRC,"data/pricing.json"),path.join(DIST,"assets/pricing.json"));
await fs.copyFile(path.join(SRC,"data/services.json"),path.join(DIST,"assets/services.json"));
const footer=(await fs.readFile(path.join(SRC,"footer.html"),"utf8")).replaceAll("{{BASE}}",BASE),sitemap=[];
for(const page of pages){
 const content=await fs.readFile(path.join(SRC,"pages",page.source),"utf8");
 const body=rewriteLinks(content.replaceAll("{{BASE}}",BASE),page.route);
 const output=page.route===""?"index.html":page.route.endsWith(".html")?page.route:page.route+"index.html";
 const canonicalUrl=canonical(page.route);
 const rendered=template.replaceAll("{{TITLE}}",page.title.replaceAll("&","&amp;")).replaceAll("{{DESCRIPTION}}",page.description.replaceAll("&","&amp;").replaceAll('"',"&quot;")).replaceAll("{{CANONICAL}}",canonicalUrl).replaceAll("{{BODY_CLASS}}",page.bodyClass||"").replaceAll("{{BASE}}",BASE).replaceAll("{{CONTENT}}",body).replaceAll("{{FOOTER}}",footer).replaceAll("{{SCRIPTS}}",scriptTags(page));
 const out=path.join(DIST,output);await fs.mkdir(path.dirname(out),{recursive:true});await fs.writeFile(out,rendered,"utf8");
 if(page.route!=="404.html")sitemap.push(canonicalUrl);
}
await fs.writeFile(path.join(DIST,"robots.txt"),"User-agent: *\\nAllow: /\\nSitemap: "+SITE+BASE+"sitemap.xml\\n");
await fs.writeFile(path.join(DIST,"sitemap.xml"),'<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\\n'+sitemap.map(u=>"  <url><loc>"+u+"</loc></url>").join("\\n")+"\\n</urlset>\\n");
console.log("Built "+pages.length+" static HTML pages into dist/.");
