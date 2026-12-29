/* Ayudante de desarrollo: servidor local + Chrome/Edge sin ventana, sin dependencias (Node 22+). */
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { spawn, spawnSync } = require('child_process');

const RAIZ = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
const NAVEGADORES = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
const espera = ms => new Promise(ok => setTimeout(ok, ms));

function servir(raiz = RAIZ) {
  return new Promise(listo => {
    const servidor = http.createServer((req, res) => {
      const archivo = path.normalize(path.join(raiz, decodeURIComponent(req.url.split('?')[0])));
      const destino = archivo.endsWith(path.sep) ? path.join(archivo, 'index.html') : archivo;
      if (!destino.startsWith(path.normalize(raiz)) || !fs.existsSync(destino)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(destino)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(destino).pipe(res);
    });
    servidor.listen(0, '127.0.0.1', () => listo({ url: `http://127.0.0.1:${servidor.address().port}/`, cerrar: () => { servidor.closeAllConnections?.(); servidor.close(); } }));
  });
}

async function abrir() {
  const exe = NAVEGADORES.find(p => p && fs.existsSync(p));
  if (!exe) throw new Error('No encontré Chrome ni Edge. Indicá la ruta con la variable CHROME.');
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'seba-chrome-'));
  const proceso = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-first-run', '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const punto = await new Promise((ok, mal) => {
    let texto = '';
    proceso.stderr.on('data', d => { texto += d; const m = texto.match(/ws:\/\/127\.0\.0\.1:(\d+)/); if (m) ok(m[1]); });
    proceso.on('exit', () => mal(new Error('El navegador se cerró al arrancar.')));
  });
  const paginas = await (await fetch(`http://127.0.0.1:${punto}/json`)).json();
  const ws = new WebSocket(paginas.find(p => p.type === 'page').webSocketDebuggerUrl);
  await new Promise(ok => ws.addEventListener('open', ok, { once: true }));
  let id = 0; const pendientes = new Map(), errores = [];
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id) { const p = pendientes.get(m.id); pendientes.delete(m.id); return m.error ? p.mal(new Error(m.error.message)) : p.ok(m.result); }
    if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errores.push(m.params.args.map(a => a.value || a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errores.push(`${m.params.entry.text} ${m.params.entry.url || ''}`);
  });
  const cdp = (method, params = {}) => new Promise((ok, mal) => { pendientes.set(++id, { ok, mal }); ws.send(JSON.stringify({ id, method, params })); });
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable');
  return {
    errores, cdp, espera,
    ir: async url => { await cdp('Page.navigate', { url }); await espera(200); for (let i = 0; i < 100; i++) { const r = await cdp('Runtime.evaluate', { expression: 'document.readyState' }).catch(() => null); if (r?.result.value === 'complete') return; await espera(100); } },
    tamano: (width, height) => cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }),
    ejecutar: async expression => { const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
    captura: async archivo => { const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(path.dirname(archivo), { recursive: true }); fs.writeFileSync(archivo, Buffer.from(r.data, 'base64')); },
    cerrar: async () => {
      // Al cerrarse, el navegador puede no llegar a contestar: no se lo espera más de un segundo.
      await Promise.race([cdp('Browser.close').catch(() => {}), espera(1000)]); try { ws.close(); } catch (e) {}
      // Con sus procesos hijos: si no, en Windows quedan vivos y ahogan la máquina.
      if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(proceso.pid), '/T', '/F'], { stdio: 'ignore' }); else proceso.kill();
      proceso.stderr.destroy(); await espera(200);
      // En Windows el perfil temporal puede seguir tomado un rato: que quede ahí no es una falla del juego.
      try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 2, retryDelay: 200 }); } catch (e) {}
    }
  };
}
module.exports = { RAIZ, servir, abrir, espera };
