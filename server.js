// Local mock API: no network dependencies, credentials, or external data.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const products = JSON.parse(fs.readFileSync(path.join(__dirname, 'products.json'), 'utf8'));
const PORT = Number(process.env.PORT || 3000);
const publicDir = path.join(__dirname, 'public');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
function createHandler(req,res) {
  const url = new URL(req.url, 'http://localhost');
  if(url.pathname === '/api/products') {
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('Cache-Control','no-store');
    if(req.method !== 'GET') {res.writeHead(405);return res.end(JSON.stringify({error:'Method not allowed'}));}
    const mode = url.searchParams.get('mode') || 'normal';
    if(mode === 'error') {res.writeHead(503);return res.end(JSON.stringify({error:'Simulated service outage'}));}
    if(mode === 'empty') {res.writeHead(200);return res.end('[]');}
    if(mode === 'invalid') {res.writeHead(200);return res.end(JSON.stringify([{product_id:'INVALID',name:'Bad',category:'Office',price:-1,stock:2,record_key:'invalid'}]));}
    res.writeHead(200);return res.end(JSON.stringify(products));
  }
  if(req.method !== 'GET') {res.writeHead(405);return res.end('Method not allowed');}
  const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  if(!['index.html','style.css','app.js'].includes(file)) {res.writeHead(404);return res.end('Not found');}
  fs.readFile(path.join(publicDir,file),(err,data)=>{if(err){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':types[path.extname(file)],'Cache-Control':'no-store'});res.end(data);});
}
if(require.main === module) http.createServer(createHandler).listen(PORT,()=>console.log(`Retail demo: http://localhost:${PORT}`));
module.exports = {createHandler,products};
