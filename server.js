const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const types = {html:'text/html', css:'text/css', js:'text/javascript', woff2:'font/woff2', woff:'font/woff', ttf:'font/ttf', otf:'font/otf'};
const inbox = process.env.BEAUMONT_INBOX || path.join(os.homedir(), '.beaumont', 'requests.jsonl');
const recent = new Map();

async function receive(req, res) {
  if (req.headers['content-type'] !== 'application/json') return res.writeHead(415).end();
  let body = '';
  req.setEncoding('utf8');
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 16000) return res.writeHead(413).end();
  }
  let data;
  try { data = JSON.parse(body); } catch { return res.writeHead(400).end(); }
  const booking = data?.kind === 'appointment';
  const fields = booking ? ['Name','Location','Phone','Message','Email','GDPR'] : ['Email'];
  if ((!booking && data?.kind !== 'newsletter') ||
      fields.some(k => typeof data[k] !== 'string' || !data[k].trim() || data[k].length > 5000) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.Email) ||
      (booking && (data.GDPR !== 'GDPR' || !/^[+()0-9 .-]{7,30}$/.test(data.Phone) || data.Phone.replace(/\D/g,'').length < 7)))
    return res.writeHead(422).end();
  const ip = req.socket.remoteAddress;
  const times = (recent.get(ip) || []).filter(t => Date.now() - t < 60000);
  if (times.length >= 10) return res.writeHead(429).end();
  recent.set(ip, [...times, Date.now()]);
  const record = {received: new Date(), kind:data.kind};
  for (const key of fields) record[key] = data[key].trim();
  if (booking && ['Hair','Nails','Skincare'].includes(data.Service)) record.Service = data.Service;
  await fs.mkdir(path.dirname(inbox), {recursive:true, mode:0o700});
  await fs.appendFile(inbox, JSON.stringify(record)+'\n', {mode:0o600});
  res.writeHead(201, {'Content-Type':'application/json'}).end('{"saved":true}');
}

const server = http.createServer(async (req,res) => {
  try {
    if (req.method === 'POST' && req.url === '/api/requests') return await receive(req,res);
    const url = new URL(req.url,'http://localhost');
    const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    const type = types[path.extname(file).slice(1)];
    if (!['GET','HEAD'].includes(req.method) || !type ||
        !/^(?:[\w-]+\/)?[\w.-]+\.html$|^(?:js|css|fonts)\/[\w.-]+$/.test(file))
      return res.writeHead(404).end();
    const content = await fs.readFile(path.join(__dirname,file));
    res.writeHead(200, {'Content-Type':type}).end(content);
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
});
if (require.main === module) server.listen(process.env.PORT || 3000,'127.0.0.1', () => console.log('Open http://127.0.0.1:'+server.address().port));
module.exports = server;
