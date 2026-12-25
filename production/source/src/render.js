const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT_DIR = path.resolve(__dirname, '../../..');
const SOURCE_DIR = path.resolve(__dirname, '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      let filePath;
      if (reqPath.startsWith('/node_modules/')) {
        filePath = path.join(ROOT_DIR, reqPath);
      } else {
        const clean = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
        filePath = path.join(SOURCE_DIR, clean);
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  const getArg = (flag, def) => {
    const idx = args.indexOf(flag);
    return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : def;
  };

  const mode = getArg('--mode', 'g1');
  const outDir = path.resolve(getArg('--out', path.join(ROOT_DIR, 'production/qa/frames')));
  fs.mkdirSync(outDir, { recursive: true });

  const { server, port } = await startServer();
  const browser = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    page.on('pageerror', (err) => console.error('PAGEERROR:', err));
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.error('CONSOLE_ERROR:', msg.text());
    });

    await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__SCENE_READY__ === true);

    if (mode === 'g1') {
      // Style proof representative frames across key locations & character angles
      const stamps = [
        ['g1_01_aerial_jam.png', 2.0],
        ['g1_02_cafe_leo.png', 15.8],
        ['g1_03_bush_clue.png', 22.0],
        ['g1_04_leo_tie.png', 35.5],
        ['g1_05_van_glide.png', 49.0]
      ];
      for (const [name, t] of stamps) {
        await page.evaluate((time) => window.renderAt(time), t);
        await page.screenshot({ path: path.join(outDir, name) });
        console.log('Captured', name, 'at t=' + t);
      }
    } else if (mode === 'g2') {
      // Motion proof: Leo walking + tying + chalk drawing burst
      const stamps = [30.2, 31.0, 31.8, 35.0, 35.6, 36.1, 37.0, 38.0];
      for (let i = 0; i < stamps.length; i++) {
        const t = stamps[i];
        await page.evaluate((time) => window.renderAt(time), t);
        const name = `g2_${String(i).padStart(2, '0')}_t${t.toFixed(1)}.png`;
        await page.screenshot({ path: path.join(outDir, name) });
        console.log('Captured', name);
      }
    } else if (mode === 'sequence') {
      const start = parseFloat(getArg('--start', '29.4'));
      const end = parseFloat(getArg('--end', '39.4'));
      const fps = parseInt(getArg('--fps', '30'), 10);
      const totalFrames = Math.round((end - start) * fps);
      for (let i = 0; i < totalFrames; i++) {
        const t = start + i / fps;
        await page.evaluate((time) => window.renderAt(time), t);
        const frameName = `frame_${String(i).padStart(6, '0')}.png`;
        await page.screenshot({ path: path.join(outDir, frameName) });
        if (i % 30 === 0 || i === totalFrames - 1) {
          console.log(`Rendered ${i + 1}/${totalFrames} (t=${t.toFixed(2)}s)`);
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
