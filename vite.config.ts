import fs from 'node:fs/promises';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const MAX_JSON_BYTES = 2 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

function readRequestBody(req: IncomingMessage, maxBytes: number): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload exceeds size limit'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, statusCode: number, data: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function portfolioCmsPlugin(): Plugin {
  const publicDir = path.resolve(__dirname, 'public');
  const contentFile = path.join(publicDir, 'content.json');
  const imagesDir = path.join(publicDir, 'images');

  return {
    name: 'portfolio-cms-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/cms/')) {
          next();
          return;
        }

        if (req.method === 'GET' && req.url === '/api/cms/status') {
          sendJson(res, 200, { mode: 'dev-fs', writable: true });
          return;
        }

        if (req.method === 'POST' && req.url === '/api/cms/content') {
          try {
            const raw = await readRequestBody(req, MAX_JSON_BYTES);
            const parsed = JSON.parse(raw) as Record<string, unknown>;
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
              sendJson(res, 400, { error: 'Content payload must be a JSON object.' });
              return;
            }
            await fs.mkdir(publicDir, { recursive: true });
            await fs.writeFile(contentFile, `${JSON.stringify(parsed, null, 2)}\n`, 'utf-8');
            sendJson(res, 200, { ok: true, savedTo: 'public/content.json' });
          } catch (err) {
            const message = err instanceof Error ? err.message : 'Unable to save content.';
            sendJson(res, 400, { error: message });
          }
          return;
        }

        if (req.method === 'POST' && req.url === '/api/cms/upload') {
          try {
            const raw = await readRequestBody(req, MAX_UPLOAD_BYTES);
            const payload = JSON.parse(raw) as { filename?: string; dataUrl?: string };
            if (!payload.dataUrl || typeof payload.dataUrl !== 'string') {
              sendJson(res, 400, { error: 'Missing image data.' });
              return;
            }
            const match = payload.dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
            if (!match) {
              sendJson(res, 400, { error: 'Only JPEG, PNG, and WebP images are supported.' });
              return;
            }
            const mime = match[1];
            const ext = mime === 'image/png' ? '.png' : mime === 'image/webp' ? '.webp' : '.jpg';
            const rawBase = (payload.filename ?? 'photo').replace(/\.[^.]+$/, '');
            const safeBase = rawBase.toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-|-$/g, '') || 'photo';
            const finalName = `${safeBase}-${Date.now()}${ext}`;
            const buffer = Buffer.from(match[2], 'base64');

            await fs.mkdir(imagesDir, { recursive: true });
            await fs.writeFile(path.join(imagesDir, finalName), buffer);
            sendJson(res, 200, { ok: true, url: `/images/${finalName}` });
          } catch (err) {
            const message = err instanceof Error ? err.message : 'Image upload failed.';
            sendJson(res, 400, { error: message });
          }
          return;
        }

        sendJson(res, 404, { error: 'Unknown CMS endpoint.' });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), portfolioCmsPlugin()],
  server: {
    port: 5173,
    strictPort: false,
    watch: {
      ignored: ['**/slider/**', '**/dist/**'],
      awaitWriteFinish: {
        stabilityThreshold: 250,
        pollInterval: 100,
      },
    },
  },
});
