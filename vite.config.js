import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import fs from 'fs'
import path from 'path'

// Pemetaan file gambar Sosreng ke file fisik yang tersedia di public
const sosrengFileMap = {
  '/so.full.jpg': 'public/so.full.png',
  '/sbbq.full.jpg': 'public/sbbq.full.png',
  '/sb.full.jpg': 'public/sb.full.png',
  '/sp.full.jpg': 'public/sp.full.png',
  '/skp.full.jpg': 'public/skp.full.png',
  '/sm.full.jpg': 'public/sm.full.png',
  '/sbbq.500.jpg': 'public/500gr.jpg',
}

function sosrengStaticPlugin() {
  const serveSosrengFile = (req, res, next) => {
    const urlPath = req.url?.split('?')[0];
    if (urlPath && sosrengFileMap[urlPath]) {
      const filePath = path.resolve(process.cwd(), sosrengFileMap[urlPath]);
      if (fs.existsSync(filePath)) {
        const ext = path.extname(filePath).toLowerCase();
        const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
        res.setHeader('Content-Type', mime);
        return fs.createReadStream(filePath).pipe(res);
      }
    }
    next();
  };

  return {
    name: 'vite-plugin-sosreng-images',
    configureServer(server) {
      server.middlewares.use(serveSosrengFile);
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveSosrengFile);
    },
    generateBundle() {
      for (const [targetUrl, sourceRelPath] of Object.entries(sosrengFileMap)) {
        const fileName = targetUrl.replace(/^\//, '');
        const srcPath = path.resolve(process.cwd(), sourceRelPath);
        if (fs.existsSync(srcPath)) {
          this.emitFile({
            type: 'asset',
            fileName,
            source: fs.readFileSync(srcPath),
          });
        }
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), sosrengStaticPlugin()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
        configure: (proxy) => {
          proxy.on('error', (err, req, res) => {
            if (!res.headersSent) {
              res.writeHead(503, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ 
                success: false, 
                backend_offline: true, 
                message: 'Backend PHP server belum aktif di port 8000. Menggunakan fallback lokal.' 
              }));
            }
          });
        },
      },
    },
  },
})

