import fs from 'node:fs';import {MODULES} from '../src/java/catalog-data';
const url=new URL(process.argv[2]);if(url.protocol!=='https:'||url.pathname!=='/'||url.search||url.hash)throw new Error('Укажи окончательный HTTPS origin без пути и параметров.');
const routes=['/','/learn','/practice','/guide',...MODULES.flatMap(m=>['/learn/'+m.id,...m.lessons.map(l=>'/learn/'+m.id+'/'+l[0])])];
fs.writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(p=>'  <url><loc>'+new URL(p,url).href+'</loc></url>').join('\n')+'\n</urlset>\n');
fs.writeFileSync('public/robots.txt','User-agent: *\nAllow: /\nSitemap: '+new URL('/sitemap.xml',url).href+'\n');console.log('Sitemap saved for '+url.origin+'; publication has not run.');
