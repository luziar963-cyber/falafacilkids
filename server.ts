import crypto from 'crypto';
import dotenv from 'dotenv';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import {fileURLToPath} from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolvePort(): number {
  const portFlagIndex = process.argv.indexOf('--port');
  if (portFlagIndex !== -1 && process.argv[portFlagIndex + 1]) {
    const parsed = Number(process.argv[portFlagIndex + 1]);
    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }
  }
  if (process.env.NODE_ENV === 'production') {
    return Number(process.env.PORT || 3000);
  }
  return Number(process.env.DEFAULT_APP_PORT || 3000);
}

const PORT = resolvePort();
const PRIVATE_VIDEOS_DIR = path.resolve(__dirname, 'private_videos');
const STREAM_SECRET =
  process.env.MEDIA_STREAM_SECRET ||
  crypto.createHash('sha256').update(`falafacil-kids-${process.cwd()}`).digest('hex');

if (!fs.existsSync(PRIVATE_VIDEOS_DIR)) {
  fs.mkdirSync(PRIVATE_VIDEOS_DIR, {recursive: true});
}

type VideoSlot = '1' | '2';

interface ResolvedVideo {
  filePath: string;
  mimeType: string;
  isOwnerVideo: boolean;
  fileSize: number;
}

const VIDEO_METADATA: Record<
  VideoSlot,
  {
    title: string;
    subtitle: string;
    category: string;
  }
> = {
  '1': {
    title: 'Demonstração 1 · Música e Consciência Fonológica',
    subtitle: 'Trecho demonstrativo com personagens animados e estímulos sonoros para 2 a 4 anos.',
    category: 'Vídeo 1 · Desenho & Música',
  },
  '2': {
    title: 'Demonstração 2 · Brincadeiras com Sons e Vogais',
    subtitle: 'Atividade guiada com ritmo, repetição lúdica e apoio visual para a fala infantil.',
    category: 'Vídeo 2 · Atividade Fonológica',
  },
};

function resolveSlotVideo(slot: VideoSlot): ResolvedVideo | null {
  const candidates: Array<{name: string; mime: string; owner: boolean}> = [
    {name: `owner-video-${slot}.mp4`, mime: 'video/mp4', owner: true},
    {name: `owner-video-${slot}.webm`, mime: 'video/webm', owner: true},
    {name: `owner-video-${slot}.mov`, mime: 'video/quicktime', owner: true},
    {name: `preview-${slot}.mp4`, mime: 'video/mp4', owner: false},
  ];

  for (const item of candidates) {
    const fullPath = path.join(PRIVATE_VIDEOS_DIR, item.name);
    if (fs.existsSync(fullPath)) {
      const stat = fs.statSync(fullPath);
      if (stat.isFile() && stat.size > 0) {
        return {
          filePath: fullPath,
          mimeType: item.mime,
          isOwnerVideo: item.owner,
          fileSize: stat.size,
        };
      }
    }
  }
  return null;
}

function signToken(payload: string): string {
  return crypto.createHmac('sha256', STREAM_SECRET).update(payload).digest('hex');
}

function verifySignature(payload: string, providedSig: string): boolean {
  const expected = signToken(payload);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(providedSig, 'utf8');
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) {
    return cookies;
  }
  for (const pair of cookieHeader.split(';')) {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      const key = pair.slice(0, idx).trim();
      const val = pair.slice(idx + 1).trim();
      cookies[key] = decodeURIComponent(val);
    }
  }
  return cookies;
}

function isAuthorizedMember(req: Request): boolean {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies['ffk_member'];
  if (!token) {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [encodedPayload, sig] = parts;
  if (!verifySignature(encodedPayload, sig)) {
    return false;
  }
  try {
    const data = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      email?: string;
      exp?: number;
    };
    return Boolean(data.email && data.exp && Date.now() < data.exp);
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use('/api', express.json({limit: '1mb'}));

  // Public manifest (never exposes file paths or direct MP4 URLs)
  app.get('/api/media/manifest', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const slots: VideoSlot[] = ['1', '2'];
    const videos = slots.map((slot) => {
      const resolved = resolveSlotVideo(slot);
      return {
        slot,
        ...VIDEO_METADATA[slot],
        available: Boolean(resolved),
        isOwnerVideo: resolved?.isOwnerVideo ?? false,
      };
    });
    res.json({videos});
  });

  // Member status check
  app.get('/api/members/status', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const cookies = parseCookies(req.headers.cookie);
    const authorized = isAuthorizedMember(req);
    let email: string | null = null;
    if (authorized && cookies['ffk_member']) {
      try {
        const [encoded] = cookies['ffk_member'].split('.');
        const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
          email?: string;
        };
        email = parsed.email || null;
      } catch {
        email = null;
      }
    }
    res.json({authorized, email});
  });

  // Member area session activation (validates buyer email format for member area streaming)
  app.post('/api/members/unlock', (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({error: 'Informe um e-mail válido para acessar a área de membros.'});
      return;
    }

    const payload = Buffer.from(
      JSON.stringify({
        email,
        exp: Date.now() + 1000 * 60 * 60 * 12, // 12h session
      }),
      'utf8',
    ).toString('base64url');
    const sig = signToken(payload);
    const cookieVal = `${payload}.${sig}`;

    res.cookie('ffk_member', cookieVal, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 12,
      path: '/',
    });

    res.json({authorized: true, email});
  });

  app.post('/api/members/logout', (_req: Request, res: Response) => {
    res.clearCookie('ffk_member', {path: '/'});
    res.json({authorized: false});
  });

  // Issue short-lived signed streaming URL for protected inline playback
  app.post('/api/media/session', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const slot = String(req.body?.slot || '') as VideoSlot;
    const scope = req.body?.scope === 'member' ? 'member' : 'showcase';

    if (slot !== '1' && slot !== '2') {
      res.status(400).json({error: 'Slot de vídeo inválido.'});
      return;
    }

    if (scope === 'member' && !isAuthorizedMember(req)) {
      res.status(401).json({error: 'Acesso restrito a membros autorizados.'});
      return;
    }

    const resolved = resolveSlotVideo(slot);
    if (!resolved) {
      res.status(404).json({error: 'Vídeo ainda não disponível.'});
      return;
    }

    const exp = Date.now() + 90 * 1000; // 90s signed window
    const nonce = crypto.randomBytes(8).toString('hex');
    const payload = `${slot}:${scope}:${exp}:${nonce}`;
    const sig = signToken(payload);

    res.json({
      streamUrl: `/api/media/stream/${slot}?scope=${scope}&exp=${exp}&nonce=${nonce}&sig=${sig}`,
      expiresAt: exp,
      isOwnerVideo: resolved.isOwnerVideo,
    });
  });

  // Protected streaming endpoint with Range support & anti-direct-download headers
  app.get('/api/media/stream/:slot', (req: Request, res: Response) => {
    const slot = String(req.params.slot || '') as VideoSlot;
    if (slot !== '1' && slot !== '2') {
      res.status(404).end();
      return;
    }

    // Block direct browser address-bar / top-level document navigation to stream URL
    const secFetchDest = req.headers['sec-fetch-dest'];
    if (secFetchDest === 'document') {
      res.status(403).send('Streaming protegido: reprodução permitida apenas dentro do player.');
      return;
    }

    const scope = String(req.query.scope || '');
    const exp = Number(req.query.exp || 0);
    const nonce = String(req.query.nonce || '');
    const sig = String(req.query.sig || '');

    if (!exp || !nonce || !sig || (scope !== 'showcase' && scope !== 'member')) {
      res.status(403).end();
      return;
    }

    if (Date.now() > exp) {
      res.status(403).send('Token de streaming expirado.');
      return;
    }

    if (scope === 'member' && !isAuthorizedMember(req)) {
      res.status(401).end();
      return;
    }

    const payload = `${slot}:${scope}:${exp}:${nonce}`;
    if (!verifySignature(payload, sig)) {
      res.status(403).end();
      return;
    }

    const resolved = resolveSlotVideo(slot);
    if (!resolved) {
      res.status(404).end();
      return;
    }

    const range = req.headers.range;
    const total = resolved.fileSize;

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Accept-Ranges', 'bytes');

    if (range) {
      const match = /bytes=(\d+)-(\d*)/.exec(range);
      if (!match) {
        res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
        return;
      }
      const start = Number(match[1]);
      const requestedEnd = match[2] ? Number(match[2]) : Math.min(start + 1024 * 1024 - 1, total - 1);
      const end = Math.min(requestedEnd, total - 1);

      if (start >= total || start > end) {
        res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
        return;
      }

      const chunkSize = end - start + 1;
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
      res.setHeader('Content-Length', String(chunkSize));
      res.setHeader('Content-Type', resolved.mimeType);

      const stream = fs.createReadStream(resolved.filePath, {start, end});
      stream.on('error', () => {
        if (!res.headersSent) {
          res.status(500).end();
        } else {
          res.end();
        }
      });
      res.on('close', () => stream.destroy());
      stream.pipe(res);
      return;
    }

    res.status(200);
    res.setHeader('Content-Length', String(total));
    res.setHeader('Content-Type', resolved.mimeType);
    const stream = fs.createReadStream(resolved.filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.status(500).end();
      } else {
        res.end();
      }
    });
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  });

  // Chunked owner video upload (bypasses 32MB proxy request body limit safely)
  const activeUploads = new Map<
    string,
    {slot: VideoSlot; ext: string; tempPath: string; receivedBytes: number; createdAt: number}
  >();

  app.post('/api/owner/upload/:slot/init', (req: Request, res: Response) => {
    const slot = String(req.params.slot || '') as VideoSlot;
    if (slot !== '1' && slot !== '2') {
      res.status(400).json({error: 'Slot inválido. Use 1 ou 2.'});
      return;
    }

    const fileName = typeof req.body?.fileName === 'string' ? req.body.fileName.toLowerCase() : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.toLowerCase() : '';
    const fileSize = Number(req.body?.fileSize || 0);

    if (!Number.isFinite(fileSize) || fileSize < 1024) {
      res.status(400).json({error: 'Arquivo de vídeo inválido ou vazio.'});
      return;
    }
    if (fileSize > 500 * 1024 * 1024) {
      res.status(400).json({error: 'O arquivo excede o limite máximo de 500 MB.'});
      return;
    }

    let ext = 'mp4';
    if (mimeType.includes('webm') || fileName.endsWith('.webm')) {
      ext = 'webm';
    } else if (mimeType.includes('quicktime') || fileName.endsWith('.mov')) {
      ext = 'mov';
    }

    const uploadId = crypto.randomBytes(12).toString('hex');
    const tempPath = path.join(PRIVATE_VIDEOS_DIR, `.tmp-owner-video-${slot}-${uploadId}.${ext}`);
    fs.writeFileSync(tempPath, Buffer.alloc(0));

    activeUploads.set(uploadId, {
      slot,
      ext,
      tempPath,
      receivedBytes: 0,
      createdAt: Date.now(),
    });

    res.json({uploadId});
  });

  app.post(
    '/api/owner/upload/:slot/chunk',
    express.raw({
      type: () => true,
      limit: '10mb',
    }),
    (req: Request, res: Response) => {
      const slot = String(req.params.slot || '') as VideoSlot;
      const uploadId = String(req.query.uploadId || '');
      const session = activeUploads.get(uploadId);

      if (!session || session.slot !== slot) {
        res.status(404).json({error: 'Sessão de envio não encontrada ou expirada.'});
        return;
      }

      const chunk = req.body as Buffer;
      if (!Buffer.isBuffer(chunk) || chunk.length === 0) {
        res.status(400).json({error: 'Parte do arquivo inválida.'});
        return;
      }

      fs.appendFileSync(session.tempPath, chunk);
      session.receivedBytes += chunk.length;

      res.json({receivedBytes: session.receivedBytes});
    },
  );

  app.post('/api/owner/upload/:slot/complete', (req: Request, res: Response) => {
    const slot = String(req.params.slot || '') as VideoSlot;
    const uploadId = typeof req.body?.uploadId === 'string' ? req.body.uploadId : '';
    const session = activeUploads.get(uploadId);

    if (!session || session.slot !== slot) {
      res.status(404).json({error: 'Sessão de envio não encontrada.'});
      return;
    }

    activeUploads.delete(uploadId);

    if (!fs.existsSync(session.tempPath) || session.receivedBytes < 1024) {
      if (fs.existsSync(session.tempPath)) {
        fs.unlinkSync(session.tempPath);
      }
      res.status(400).json({error: 'Arquivo de vídeo incompleto.'});
      return;
    }

    for (const oldExt of ['mp4', 'webm', 'mov']) {
      const oldPath = path.join(PRIVATE_VIDEOS_DIR, `owner-video-${slot}.${oldExt}`);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    const targetPath = path.join(PRIVATE_VIDEOS_DIR, `owner-video-${slot}.${session.ext}`);
    fs.renameSync(session.tempPath, targetPath);

    res.json({
      success: true,
      slot,
      isOwnerVideo: true,
      bytes: session.receivedBytes,
    });
  });

  // Direct upload endpoint (for smaller files)
  app.post(
    '/api/owner/upload/:slot',
    express.raw({
      type: () => true,
      limit: '250mb',
    }),
    (req: Request, res: Response) => {
      const slot = String(req.params.slot || '') as VideoSlot;
      if (slot !== '1' && slot !== '2') {
        res.status(400).json({error: 'Slot inválido. Use 1 ou 2.'});
        return;
      }

      const body = req.body as Buffer;
      if (!Buffer.isBuffer(body) || body.length < 1024) {
        res.status(400).json({error: 'Arquivo de vídeo inválido ou vazio.'});
        return;
      }

      const contentType = String(req.headers['content-type'] || '').toLowerCase();
      let ext = 'mp4';
      if (contentType.includes('webm')) {
        ext = 'webm';
      } else if (contentType.includes('quicktime')) {
        ext = 'mov';
      }

      // Remove old owner videos for this slot
      for (const oldExt of ['mp4', 'webm', 'mov']) {
        const oldPath = path.join(PRIVATE_VIDEOS_DIR, `owner-video-${slot}.${oldExt}`);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      const targetPath = path.join(PRIVATE_VIDEOS_DIR, `owner-video-${slot}.${ext}`);
      fs.writeFileSync(targetPath, body);

      res.json({
        success: true,
        slot,
        isOwnerVideo: true,
        bytes: body.length,
      });
    },
  );

  app.delete('/api/owner/video/:slot', (req: Request, res: Response) => {
    const slot = String(req.params.slot || '') as VideoSlot;
    if (slot !== '1' && slot !== '2') {
      res.status(400).json({error: 'Slot inválido.'});
      return;
    }
    for (const ext of ['mp4', 'webm', 'mov']) {
      const targetPath = path.join(PRIVATE_VIDEOS_DIR, `owner-video-${slot}.${ext}`);
      if (fs.existsSync(targetPath)) {
        fs.unlinkSync(targetPath);
      }
    }
    res.json({success: true, slot, isOwnerVideo: false});
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({error: 'Endpoint não encontrado.'});
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        port: PORT,
        ...(hmrDisabled ? {hmr: false, ws: false} : {ws: {server: httpServer}}),
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`FalaFácil Kids server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
