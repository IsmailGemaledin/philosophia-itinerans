import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const types = {html:'text/html',js:'text/javascript',css:'text/css',json:'application/json'};
createServer(async (req,res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? '/index.html' : path;
  const mime = types[file.split('.').pop()];
  try {
    if (!mime || !/^\/(index\.html|(?:data|assets|philosophers)\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.(js|css|json))$/.test(file)) throw Error();
    const data = await readFile(new URL('..' + file, import.meta.url));
    res.writeHead(200,{'Content-Type':mime + '; charset=utf-8','Cache-Control':'no-store'});
    res.end(data);
  } catch {res.writeHead(404); res.end('Not found');}
}).listen(8781,'127.0.0.1',()=>console.log('Open http://127.0.0.1:8781/'));
