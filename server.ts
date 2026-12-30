import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const DEFAULT_CAREERS_EMAIL = 'teachersrecruitmentgroup@gmail.com';
const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_RESUME_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);
const ALLOWED_RESUME_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 10;
const requestLog = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (requestLog.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    requestLog.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  requestLog.set(ip, timestamps);
  return false;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeFilename(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_{2,}/g, '_');
  const trimmed = base.slice(0, 120);
  return trimmed || 'resume.pdf';
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.length >= 7 && digits.length <= 15 && /^[+\d\s()-]+$/.test(phone);
}

function decodeBase64Resume(rawData: string): Buffer | null {
  const cleaned = rawData.includes(',') ? rawData.slice(rawData.indexOf(',') + 1) : rawData;
  const compact = cleaned.replace(/\s+/g, '');
  if (!compact || !/^[A-Za-z0-9+/]+={0,2}$/.test(compact)) {
    return null;
  }
  const buffer = Buffer.from(compact, 'base64');
  if (buffer.length === 0 || buffer.length > MAX_RESUME_BYTES) {
    return null;
  }
  return buffer;
}

function hasSmtpConfig(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '8mb' }));

  app.post('/api/careers/apply', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many applications submitted recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ ok: false, error: 'Invalid request payload.' });
      return;
    }

    const applicationId = cleanString(body.id, 40) || `APP-${Date.now().toString().slice(-6)}`;
    const fullName = cleanString(body.fullName, 120);
    const email = cleanString(body.email, 254);
    const contactNumber = cleanString(body.contactNumber, 30);
    const designation = cleanString(body.designation, 140);
    const currentDesignation = cleanString(body.currentDesignation, 140);
    const experience = cleanString(body.experience, 60);
    const location = cleanString(body.location, 120);
    const message = cleanString(body.message, 2000);

    if (!fullName || fullName.length < 2) {
      res.status(400).json({ ok: false, error: 'Please provide your full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
      return;
    }
    if (!isValidPhone(contactNumber)) {
      res.status(400).json({ ok: false, error: 'Please provide a valid contact number.' });
      return;
    }
    if (!designation) {
      res.status(400).json({ ok: false, error: 'Please select or enter the designation.' });
      return;
    }

    const resumeRaw = body.resume as Record<string, unknown> | undefined;
    if (!resumeRaw || typeof resumeRaw !== 'object') {
      res.status(400).json({ ok: false, error: 'Please attach your resume file.' });
      return;
    }

    const rawFileName = cleanString(resumeRaw.fileName, 200);
    const mimeType = cleanString(resumeRaw.mimeType, 120).toLowerCase();
    const base64Data = typeof resumeRaw.base64Data === 'string' ? resumeRaw.base64Data : '';
    const safeFileName = sanitizeFilename(rawFileName);
    const ext = path.extname(safeFileName).toLowerCase();

    if (!ALLOWED_RESUME_EXTENSIONS.has(ext) || (mimeType && !ALLOWED_RESUME_MIMES.has(mimeType))) {
      res.status(400).json({
        ok: false,
        error: 'Only PDF, DOC, or DOCX resume files are accepted.',
      });
      return;
    }

    const fileBuffer = decodeBase64Resume(base64Data);
    if (!fileBuffer) {
      res.status(400).json({
        ok: false,
        error: 'Invalid resume file or file exceeds the 5 MB limit.',
      });
      return;
    }

    const recipient = cleanString(process.env.CAREERS_NOTIFY_EMAIL, 254) || DEFAULT_CAREERS_EMAIL;

    if (!hasSmtpConfig()) {
      res.status(200).json({
        ok: true,
        id: applicationId,
        recipient,
        emailSent: false,
        emailStatus: 'pending_smtp',
        notice: `Application saved in Admin Console. Email delivery to ${recipient} requires SMTP credentials on the server.`,
      });
      return;
    }

    try {
      const smtpPort = Number(process.env.SMTP_PORT) || 587;
      const smtpUser = process.env.SMTP_USER!.trim();
      const smtpPass = process.env.SMTP_PASS!.trim();
      const smtpHost = process.env.SMTP_HOST!.trim();
      const fromAddress = process.env.SMTP_FROM?.trim() || smtpUser;

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const subject = sanitizeHeaderValue(
        `Career Application: ${designation} — ${fullName} (${applicationId})`
      );

      const textLines = [
        `New Career Application — FutureFusion Marketing`,
        `Application ID: ${applicationId}`,
        `Full Name: ${fullName}`,
        `Email ID: ${email}`,
        `Contact Number: ${contactNumber}`,
        `Designation Applied For: ${designation}`,
        `Current Designation: ${currentDesignation || 'Not specified'}`,
        `Experience: ${experience || 'Not specified'}`,
        `Location: ${location || 'Not specified'}`,
        `Resume Attached: ${safeFileName} (${Math.round(fileBuffer.length / 1024)} KB)`,
        ``,
        `Cover Note / Message:`,
        message || 'No additional message provided.',
      ];

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.5; max-width: 640px;">
          <h2 style="color: #0c2c6b; margin-bottom: 4px;">New Career Application</h2>
          <p style="color: #475569; margin-top: 0;">FutureFusion Marketing Careers Portal</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
            <tr><td style="padding: 8px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">Application ID</td><td style="padding: 8px; border: 1px solid #e2e8f0;">${escapeHtml(applicationId)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">Full Name</td><td style="padding: 8px; border: 1px solid #e2e8f0;">${escapeHtml(fullName)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">Email ID</td><td style="padding: 8px; border: 1px solid #e2e8f0;">${escapeHtml(email)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">Contact Number</td><td style="padding: 8px; border: 1px solid #e2e8f0;">${escapeHtml(contactNumber)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">Applying Designation</td><td style="padding: 8px; border: 1px solid #e2e8f0;">${escapeHtml(designation)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">Current Designation</td><td style="padding: 8px; border: 1px solid #e2e8f0;">${escapeHtml(currentDesignation || 'Not specified')}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">Experience</td><td style="padding: 8px; border: 1px solid #e2e8f0;">${escapeHtml(experience || 'Not specified')}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">Location</td><td style="padding: 8px; border: 1px solid #e2e8f0;">${escapeHtml(location || 'Not specified')}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: bold;">Resume Attachment</td><td style="padding: 8px; border: 1px solid #e2e8f0;">${escapeHtml(safeFileName)} (${Math.round(fileBuffer.length / 1024)} KB)</td></tr>
          </table>
          <div style="padding: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px;">
            <strong>Cover Note / Message:</strong><br/>
            <p style="margin: 6px 0 0; white-space: pre-wrap;">${escapeHtml(message || 'No additional message provided.')}</p>
          </div>
        </div>
      `;

      const safeContentType = ALLOWED_RESUME_MIMES.has(mimeType)
        ? mimeType
        : ext === '.pdf'
        ? 'application/pdf'
        : ext === '.docx'
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'application/msword';

      await transporter.sendMail({
        from: fromAddress,
        to: recipient,
        replyTo: sanitizeHeaderValue(email),
        subject,
        text: textLines.join('\n'),
        html: htmlBody,
        attachments: [
          {
            filename: safeFileName,
            content: fileBuffer,
            contentType: safeContentType,
          },
        ],
      });

      res.status(200).json({
        ok: true,
        id: applicationId,
        recipient,
        emailSent: true,
        emailStatus: 'sent',
      });
    } catch (err) {
      console.error('[Careers Email Error]', err instanceof Error ? err.message : 'Unknown SMTP error');
      res.status(200).json({
        ok: true,
        id: applicationId,
        recipient,
        emailSent: false,
        emailStatus: 'failed',
        notice: 'Application saved in Admin Console, but automated email delivery failed. Please check SMTP configuration.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
