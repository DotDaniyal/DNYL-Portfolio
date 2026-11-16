import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { processContactSubmission } from './api/contact.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProduction = process.env.NODE_ENV === 'production';
const PORT = parseInt(process.env.PORT || '3000', 10);

async function createServer() {
  const app = express();

  // Trust proxy headers for secure protocol detection and client IP extraction behind load balancers/CDNs
  app.set('trust proxy', 1);

  // 1. HTTPS Enforcement Middleware (Production, excluding localhost)
  app.use((req, res, next) => {
    const proto = req.headers['x-forwarded-proto'] || (req.secure ? 'https' : 'http');
    const host = (req.headers.host || '').toLowerCase();
    const isLocalHost =
      host.startsWith('localhost') ||
      host.startsWith('127.0.0.1') ||
      host.startsWith('0.0.0.0');

    if (isProduction && proto === 'http' && !isLocalHost) {
      return res.redirect(301, `https://${req.headers.host || 'dnyl.vercel.app'}${req.url}`);
    }
    next();
  });

  // 2. Comprehensive Security Headers Middleware (AI Studio Preview & Local HTTP Compatible)
  app.use((req, res, next) => {
    const proto = req.headers['x-forwarded-proto'] || (req.secure ? 'https' : 'http');
    const isHttps = proto === 'https';

    if (isHttps) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

    const cspDirectives = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: https:",
      "connect-src 'self' https://api.github.com https://api.resend.com",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com"
    ];
    if (isHttps) {
      cspDirectives.push('upgrade-insecure-requests');
    }

    res.setHeader('Content-Security-Policy', cspDirectives.join('; ') + ';');
    next();
  });

  // Parse JSON and URL-encoded request bodies with size limits
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // API Route: Health Check & System Security Status
  app.get('/api/health', (req, res) => {
    const isHttps = req.headers['x-forwarded-proto'] === 'https' || req.secure;
    res.json({
      status: 'healthy',
      app: 'DNYL Portfolio Security & Transmission Engine',
      sslActive: isHttps,
      hstsEnabled: isHttps,
      recipient: process.env.CONTACT_RECIPIENT_EMAIL || 'mdaniyalhayyat@gmail.com',
      whatsapp: process.env.VITE_WHATSAPP_PHONE_NUMBER || '923331001904',
      emailServiceActive: Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim().startsWith('re_'))
    });
  });

  // API Route: Contact Form Transmission (Direct Email Sending Gateway)
  app.post('/api/contact', async (req, res) => {
    try {
      const clientIp = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
        .toString()
        .split(',')[0]
        .trim();

      const result = await processContactSubmission(req.body, clientIp);
      res.status(result.status).json(result.body);
    } catch (err: any) {
      console.error('[SERVER ERROR] /api/contact unhandled exception:', err);
      res.status(500).json({
        success: false,
        error: 'An unexpected server error occurred while processing your message.'
      });
    }
  });

  app.get('/api/contact', (req, res) => {
    const isHttps = req.headers['x-forwarded-proto'] === 'https' || req.secure;
    res.json({
      status: 'online',
      gateway: 'DNYL Direct Email & Messaging Gateway',
      sslSecured: isHttps,
      recipient: process.env.CONTACT_RECIPIENT_EMAIL || 'mdaniyalhayyat@gmail.com',
      whatsapp: process.env.VITE_WHATSAPP_PHONE_NUMBER || '923331001904',
      emailServiceConfigured: Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim().startsWith('re_'))
    });
  });

  // Development vs Production Serving
  if (!isProduction) {
    // Support clean legal URLs in dev mode matching Vercel cleanUrls
    app.use((req, _res, next) => {
      if (req.method === 'GET') {
        if (req.path === '/privacy') {
          req.url = '/privacy.html';
        } else if (req.path === '/terms') {
          req.url = '/terms.html';
        }
      }
      next();
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        port: PORT,
        host: '0.0.0.0',
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {}
      },
      appType: 'mpa'
    });

    app.use(vite.middlewares);

    // Fallback for unmatched non-API GET routes in dev mode
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      res.status(404).sendFile(path.resolve(__dirname, '404.html'));
    });
  } else {
    // Production: serve built static assets from dist with clean HTML URL extensions
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { extensions: ['html'] }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      res.status(404).sendFile(path.resolve(distPath, '404.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[DNYL SERVER] Ready and listening on http://0.0.0.0:${PORT} (${isProduction ? 'production' : 'development'})`);
  });
}

createServer().catch((err) => {
  console.error('[DNYL SERVER FATAL] Failed to start server:', err);
  process.exit(1);
});
