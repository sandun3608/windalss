/**
 * Windalls Production Server (Zero-Dependency Node.js 18+)
 * - Serves static website files (HTML, CSS, JS, SVG, Images)
 * - Provides atomic JSON REST API (/api/data, /api/submit, /api/register, /api/health)
 * - Supports Render local/persistent disk (DATA_DIR) + optional Upstash Redis REST cloud persistence
 * - Supports optional instant Email / Webhook notifications on new enquiries & proposals
 */
'use strict';

const http = require('http');
const tls = require('tls');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = __dirname;
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(ROOT_DIR, 'data');
const DATA_FILE = path.join(DATA_DIR, 'site-data.json');

const UPSTASH_URL = (process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
const UPSTASH_TOKEN = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
const UPSTASH_KEY = (process.env.UPSTASH_DATA_KEY || 'windalls_cms_data_v1').trim();
const upstashMeta = { lastReadStatus: '', lastWriteOk: null, lastError: '' };

const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const RESEND_FROM = process.env.RESEND_FROM || 'Windalls Website <onboarding@resend.dev>';
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';
const NOTIFY_EMAIL = (process.env.NOTIFY_EMAIL || '').trim();
const DEFAULT_BUSINESS_EMAIL = 'service@windalls.com.au';
const ENQUIRY_WEBHOOK_URL = process.env.ENQUIRY_WEBHOOK_URL || '';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function encodeMimeSubject(subject) {
  const s = String(subject || '').replace(/[\r\n]+/g, ' ').trim();
  return /[^\x20-\x7E]/.test(s)
    ? `=?UTF-8?B?${Buffer.from(s, 'utf8').toString('base64')}?=`
    : s;
}

function chunkBase64(text) {
  const b64 = Buffer.from(String(text || ''), 'utf8').toString('base64');
  const lines = [];
  for (let i = 0; i < b64.length; i += 76) {
    lines.push(b64.slice(i, i + 76));
  }
  return lines.join('\r\n');
}

function formatQuotePriceLine(q) {
  if (!q || !String(q.amount || '').trim()) return 'To be confirmed upon inspection';
  const clean = String(q.amount).trim();
  const withDollar = /^\$/.test(clean) ? clean : `$${clean}`;
  return [withDollar, q.basis, q.gst].filter(Boolean).join(' ');
}

function buildBrandEmailShell({ badge, title, refLabel, bodyHtml, brand }) {
  const b = brand || {};
  const brandName = b.name || 'Windalls';
  const tagline = b.tagline || 'A Fresh Way Forward.';
  const subtitle = b.subtitle || 'Commercial Cleaning & Facilities Management';
  const brandEmail = b.email || DEFAULT_BUSINESS_EMAIL;
  const domain = (b.domain || 'www.windalls.com.au').replace(/^https?:\/\//i, '');
  const siteUrl = `https://${domain}`;
  const copyright = b.copyright || '© 2026 Windalls. All Rights Reserved.';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F3F5F8;font-family:'Plus Jakarta Sans','Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F3F5F8;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;width:100%;background-color:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E4E8EF;box-shadow:0 8px 28px rgba(3,16,36,0.06);">
          <tr>
            <td style="height:5px;background:linear-gradient(90deg,#0876F8 0%,#3E8BF2 60%,#1C45C8 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="background-color:#031024;padding:26px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td valign="middle" style="padding-right:12px;">
                          <img src="${escapeHtml(siteUrl)}/assets/icons/icon-192.png" width="38" height="38" alt="${escapeHtml(brandName)}" style="display:block;border-radius:999px;border:1px solid rgba(255,255,255,0.18);" />
                        </td>
                        <td valign="middle">
                          <div style="font-size:20px;font-weight:800;letter-spacing:0.06em;color:#FFFFFF;line-height:1.1;text-transform:uppercase;">${escapeHtml(brandName)}</div>
                          <div style="font-size:12px;color:#93C5FD;margin-top:3px;font-weight:500;">${escapeHtml(tagline)} &middot; ${escapeHtml(subtitle)}</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle">
                    <div style="display:inline-block;background-color:#0876F8;color:#FFFFFF;font-size:10px;font-weight:700;letter-spacing:0.09em;text-transform:uppercase;padding:6px 11px;border-radius:999px;">${escapeHtml(badge)}</div>
                    ${refLabel ? `<div style="font-size:12px;color:#CBD5E1;margin-top:6px;font-weight:600;">${escapeHtml(refLabel)}</div>` : ''}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#06142B;padding:22px 28px;color:#CBD5E1;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="font-size:12px;line-height:1.6;">
                    <div style="font-weight:700;color:#FFFFFF;font-size:13px;">${escapeHtml(brandName)} &mdash; ${escapeHtml(subtitle)}</div>
                    <div style="color:#94A3B8;margin-top:4px;">Melbourne HQ (Hawthorn, VIC) &amp; Sydney, NSW &middot; Australia</div>
                    <div style="margin-top:6px;">
                      <a href="mailto:${escapeHtml(brandEmail)}" style="color:#60A5FA;text-decoration:none;font-weight:600;">${escapeHtml(brandEmail)}</a>
                      <span style="color:#475569;"> &nbsp;&middot;&nbsp; </span>
                      <a href="${escapeHtml(siteUrl)}" style="color:#60A5FA;text-decoration:none;font-weight:600;">${escapeHtml(domain)}</a>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:14px;border-top:1px solid rgba(255,255,255,0.1);margin-top:14px;font-size:11px;color:#64748B;">
                    ${escapeHtml(copyright)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildQuotationEmailHtml({ clientName, quoteRef, subject, textBody, quoteDetails, brand }) {
  const b = brand || {};
  const brandEmail = b.email || DEFAULT_BUSINESS_EMAIL;
  const q = quoteDetails && typeof quoteDetails === 'object' ? quoteDetails : null;
  const feeDisplay = q ? formatQuotePriceLine(q) : '';
  const safeClient = clientName || 'Valued Client';

  const metaRows = q ? [
    ['Prepared For', safeClient],
    q.company ? ['Organisation', q.company] : null,
    q.location ? ['Site Location', q.location] : null,
    q.facilityType ? ['Facility Type', q.facilityType] : null,
    q.serviceType ? ['Service Category', q.serviceType] : null,
    q.frequency ? ['Cleaning Frequency', q.frequency] : null,
    q.inspectionDate ? ['Site Inspection', q.inspectionDate] : null,
    q.validUntil ? ['Valid Until', q.validUntil] : null
  ].filter(Boolean) : [];

  const metaGridHtml = metaRows.length ? `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:18px 0;border:1px solid #E4E8EF;border-radius:12px;overflow:hidden;border-collapse:separate;">
      <tr>
        <td colspan="2" style="background-color:#F8FAFC;padding:10px 14px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#1C45C8;border-bottom:1px solid #E4E8EF;">
          Client &amp; Facility Summary
        </td>
      </tr>
      ${Array.from({ length: Math.ceil(metaRows.length / 2) }, (_, rowIdx) => {
        const left = metaRows[rowIdx * 2];
        const right = metaRows[rowIdx * 2 + 1];
        const borderBottom = rowIdx < Math.ceil(metaRows.length / 2) - 1 ? 'border-bottom:1px solid #EEF2F7;' : '';
        return `
          <tr>
            <td width="50%" valign="top" style="padding:10px 14px;${borderBottom}border-right:1px solid #EEF2F7;">
              <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#858585;">${escapeHtml(left[0])}</div>
              <div style="font-size:13px;font-weight:600;color:#031024;margin-top:3px;">${escapeHtml(left[1])}</div>
            </td>
            <td width="50%" valign="top" style="padding:10px 14px;${borderBottom}">
              ${right ? `
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#858585;">${escapeHtml(right[0])}</div>
                <div style="font-size:13px;font-weight:600;color:#031024;margin-top:3px;">${escapeHtml(right[1])}</div>
              ` : '&nbsp;'}
            </td>
          </tr>`;
      }).join('')}
    </table>` : '';

  const priceBannerHtml = q ? `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:18px 0;background-color:#F4F8FF;border:1.5px solid #BFDBFE;border-left:5px solid #0876F8;border-radius:12px;">
      <tr>
        <td style="padding:16px 18px;">
          <div style="font-size:10px;font-weight:700;letter-spacing:0.09em;text-transform:uppercase;color:#1C45C8;">Quoted Service Investment (AUD)</div>
          <div style="font-size:24px;font-weight:800;color:#031024;margin-top:4px;line-height:1.2;">${escapeHtml(feeDisplay)}</div>
          <div style="font-size:12px;color:#4B5565;margin-top:6px;">
            Quote Reference: <strong style="color:#031024;">${escapeHtml(quoteRef)}</strong>
            ${q.validUntil ? ` &nbsp;&middot;&nbsp; Valid Until: <strong style="color:#031024;">${escapeHtml(q.validUntil)}</strong>` : ''}
          </div>
        </td>
      </tr>
    </table>` : '';

  const scopeSource = (q && q.scope) ? q.scope : textBody;
  const scopeHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:18px 0;background-color:#FFFFFF;border:1px solid #E4E8EF;border-radius:12px;">
      <tr>
        <td style="background-color:#F8FAFC;padding:10px 14px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#031024;border-bottom:1px solid #E4E8EF;">
          ${q ? 'Scope of Works &amp; Commercial Terms' : 'Quotation Details'}
        </td>
      </tr>
      <tr>
        <td style="padding:14px 16px;font-size:13.5px;line-height:1.68;color:#2C3545;white-space:pre-line;">${escapeHtml(scopeSource)}</td>
      </tr>
    </table>`;

  const standardsHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:18px 0;background-color:#F8FAFC;border:1px solid #E4E8EF;border-radius:12px;">
      <tr>
        <td style="padding:14px 16px;">
          <div style="font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#0876F8;margin-bottom:8px;">Windalls Service &amp; Quality Standards</div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              <td width="50%" valign="top" style="font-size:12px;color:#2C3545;padding:3px 8px 3px 0;">&#10003; Industry heritage since 2017</td>
              <td width="50%" valign="top" style="font-size:12px;color:#2C3545;padding:3px 0;">&#10003; Site-specific cleaning specifications</td>
            </tr>
            <tr>
              <td width="50%" valign="top" style="font-size:12px;color:#2C3545;padding:3px 8px 3px 0;">&#10003; WHS, SWMS &amp; SDS compliant operations</td>
              <td width="50%" valign="top" style="font-size:12px;color:#2C3545;padding:3px 0;">&#10003; Active oversight &amp; Client Portal access</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>`;

  const acceptMailto = `mailto:${encodeURIComponent(brandEmail)}?subject=${encodeURIComponent(`Acceptance of Quotation ${quoteRef}`)}&body=${encodeURIComponent(`Hi Windalls Team,\n\nWe would like to proceed with Quotation ${quoteRef}.\n\nKind regards,\n${safeClient}`)}`;

  const bodyHtml = `
    <p style="margin:0 0 12px 0;font-size:15px;font-weight:700;color:#031024;">Hi ${escapeHtml(safeClient)},</p>
    <p style="margin:0 0 14px 0;font-size:14px;line-height:1.65;color:#2C3545;">
      Thank you for the opportunity to assess your facility requirements. Please find our tailored Windalls commercial cleaning quotation below.
    </p>
    ${priceBannerHtml}
    ${metaGridHtml}
    ${scopeHtml}
    ${standardsHtml}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:20px;">
      <tr>
        <td style="font-size:13.5px;line-height:1.6;color:#2C3545;padding-bottom:14px;">
          Once you are ready to proceed, please reply to this email or click below to confirm. Upon acceptance, we will schedule your commencement date and issue your Client Portal login credentials.
        </td>
      </tr>
      <tr>
        <td>
          <a href="${escapeHtml(acceptMailto)}" style="display:inline-block;background-color:#0876F8;color:#FFFFFF;font-size:13.5px;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:10px;">Confirm &amp; Proceed with Quotation</a>
        </td>
      </tr>
    </table>
    <p style="margin:22px 0 0 0;font-size:13.5px;line-height:1.6;color:#2C3545;">
      Kind regards,<br />
      <strong style="color:#031024;">Windalls Operations Team</strong>
    </p>`;

  return buildBrandEmailShell({
    badge: 'Official Quotation',
    title: subject || `Windalls Quotation — ${quoteRef}`,
    refLabel: quoteRef ? `Ref: ${quoteRef}` : '',
    bodyHtml,
    brand
  });
}

function buildReplyEmailHtml({ subject, textBody, brand }) {
  const bodyHtml = `
    <div style="font-size:14px;line-height:1.7;color:#111827;white-space:pre-line;">${escapeHtml(textBody)}</div>
  `;
  return buildBrandEmailShell({
    badge: 'Operations Desk',
    title: subject || 'Windalls Operations Update',
    refLabel: '',
    bodyHtml,
    brand
  });
}

function sendSmtpEmail({ to, subject, text, html }) {
  return new Promise((resolve, reject) => {
    if (!SMTP_USER || !SMTP_PASS) {
      return reject(new Error('SMTP credentials not configured'));
    }
    const socket = tls.connect({ host: SMTP_HOST, port: SMTP_PORT, servername: SMTP_HOST }, () => {});
    socket.setTimeout(15000);

    let buffer = '';
    let step = 0;
    const b64User = Buffer.from(SMTP_USER).toString('base64');
    const b64Pass = Buffer.from(SMTP_PASS).toString('base64');
    const encodedSubject = encodeMimeSubject(subject);
    let mimeHeadersAndBody;

    if (html) {
      const boundary = `----=_Windalls_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
      mimeHeadersAndBody = [
        `From: "Windalls Operations" <${SMTP_USER}>`,
        `To: <${to}>`,
        `Subject: ${encodedSubject}`,
        'MIME-Version: 1.0',
        `Content-Type: multipart/alternative; boundary="${boundary}"`,
        '',
        `--${boundary}`,
        'Content-Type: text/plain; charset=utf-8',
        'Content-Transfer-Encoding: base64',
        '',
        chunkBase64(text),
        '',
        `--${boundary}`,
        'Content-Type: text/html; charset=utf-8',
        'Content-Transfer-Encoding: base64',
        '',
        chunkBase64(html),
        '',
        `--${boundary}--`,
        '.'
      ].join('\r\n');
    } else {
      mimeHeadersAndBody = [
        `From: "Windalls Operations" <${SMTP_USER}>`,
        `To: <${to}>`,
        `Subject: ${encodedSubject}`,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=utf-8',
        'Content-Transfer-Encoding: base64',
        '',
        chunkBase64(text),
        '.'
      ].join('\r\n');
    }
    const mailBody = mimeHeadersAndBody;

    const fail = (err) => {
      try { socket.destroy(); } catch (e) {}
      reject(err);
    };

    socket.on('timeout', () => fail(new Error('SMTP timeout')));
    socket.on('error', fail);
    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split('\r\n');
      buffer = lines.pop();
      for (const line of lines) {
        if (!line || /^\d{3}-/.test(line)) continue;
        const code = parseInt(line.slice(0, 3), 10);
        if (code >= 400) return fail(new Error(`SMTP ${line}`));
        if (step === 0 && code === 220) {
          step = 1;
          socket.write(`EHLO windalls.com.au\r\n`);
        } else if (step === 1 && code === 250) {
          step = 2;
          socket.write(`AUTH LOGIN\r\n`);
        } else if (step === 2 && code === 334) {
          step = 3;
          socket.write(`${b64User}\r\n`);
        } else if (step === 3 && code === 334) {
          step = 4;
          socket.write(`${b64Pass}\r\n`);
        } else if (step === 4 && code === 235) {
          step = 5;
          socket.write(`MAIL FROM:<${SMTP_USER}>\r\n`);
        } else if (step === 5 && code === 250) {
          step = 6;
          socket.write(`RCPT TO:<${to}>\r\n`);
        } else if (step === 6 && (code === 250 || code === 251)) {
          step = 7;
          socket.write(`DATA\r\n`);
        } else if (step === 7 && code === 354) {
          step = 8;
          socket.write(`${mailBody}\r\n`);
        } else if (step === 8 && code === 250) {
          step = 9;
          socket.write(`QUIT\r\n`);
          socket.end();
          return resolve(true);
        }
      }
    });
  });
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

function loadDefaultData() {
  const defaultFile = path.join(ROOT_DIR, 'js', 'default-data.js');
  const code = fs.readFileSync(defaultFile, 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { filename: 'default-data.js' });
  return JSON.parse(JSON.stringify(sandbox.window.WINDALLS_DEFAULT_DATA || {}));
}

const DEFAULT_DATA = loadDefaultData();
let memoryState = null;
let writeQueue = Promise.resolve();

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function nowStamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}

function appendLog(state, action, details, actor, role) {
  if (!Array.isArray(state.activityLogs)) state.activityLogs = [];
  state.activityLogs.unshift({
    id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 999),
    timestamp: nowStamp() + ' UTC',
    actor: actor || 'Website Visitor',
    role: role || 'public',
    action,
    details
  });
  if (state.activityLogs.length > 100) state.activityLogs.length = 100;
}

async function readUpstash() {
  if (!UPSTASH_URL || !UPSTASH_TOKEN || typeof fetch !== 'function') {
    upstashMeta.lastReadStatus = 'disabled';
    return { status: 'disabled', data: null };
  }
  try {
    const res = await fetch(`${UPSTASH_URL}/get/${encodeURIComponent(UPSTASH_KEY)}`, {
      headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` }
    });
    if (!res.ok) {
      upstashMeta.lastReadStatus = 'error';
      upstashMeta.lastError = `HTTP ${res.status}`;
      console.warn('Upstash read warning:', res.status);
      return { status: 'error', data: null };
    }
    const body = await res.json();
    if (!body || body.result === null || body.result === undefined) {
      upstashMeta.lastReadStatus = 'empty';
      return { status: 'empty', data: null };
    }
    let parsed = body.result;
    for (let i = 0; i < 3 && typeof parsed === 'string'; i++) {
      parsed = JSON.parse(parsed);
    }
    if (parsed && typeof parsed === 'object' && parsed.brand && parsed.home) {
      upstashMeta.lastReadStatus = 'ok';
      return { status: 'ok', data: parsed };
    }
    upstashMeta.lastReadStatus = 'empty';
    return { status: 'empty', data: null };
  } catch (err) {
    upstashMeta.lastReadStatus = 'error';
    upstashMeta.lastError = err.message || 'Read failed';
    console.warn('Upstash read warning:', err.message);
    return { status: 'error', data: null };
  }
}

async function writeUpstash(state) {
  if (!UPSTASH_URL || !UPSTASH_TOKEN || typeof fetch !== 'function') return false;
  try {
    const res = await fetch(`${UPSTASH_URL}/set/${encodeURIComponent(UPSTASH_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${UPSTASH_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(state)
    });
    upstashMeta.lastWriteOk = res.ok;
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      upstashMeta.lastError = `HTTP ${res.status}${errText ? ': ' + errText.slice(0, 120) : ''}`;
      console.warn('Upstash write HTTP warning:', upstashMeta.lastError);
    } else {
      upstashMeta.lastError = '';
    }
    return res.ok;
  } catch (err) {
    upstashMeta.lastWriteOk = false;
    upstashMeta.lastError = err.message || 'Write failed';
    console.warn('Upstash write warning:', err.message);
    return false;
  }
}

function migrateStateToLatest(state) {
  if (!state || state.version === DEFAULT_DATA.version) return false;
  if (Array.isArray(state.proposals)) state.proposals = state.proposals.filter((x) => x.id !== 'prop-101');
  if (Array.isArray(state.enquiries)) state.enquiries = state.enquiries.filter((x) => x.id !== 'enq-201');
  if (Array.isArray(state.applications)) state.applications = state.applications.filter((x) => x.id !== 'app-301');
  if (Array.isArray(state.activityLogs)) state.activityLogs = state.activityLogs.filter((x) => x.id !== 'log-init');
  if (Array.isArray(state.users)) {
    state.users = state.users.filter((u) => !['usr-staff', 'usr-client', 'usr-emp'].includes(u.id));
  }
  if (state.portalData) {
    if (Array.isArray(state.portalData.projects)) {
      state.portalData.projects = state.portalData.projects.filter((x) => !['PRJ-2026-01', 'PRJ-2026-02'].includes(x.id));
    }
    if (Array.isArray(state.portalData.employeeShifts)) {
      state.portalData.employeeShifts = state.portalData.employeeShifts.filter((x) => !['sh-1', 'sh-2'].includes(x.id));
    }
    if (Array.isArray(state.portalData.employeeChecklists)) {
      state.portalData.employeeChecklists = state.portalData.employeeChecklists.filter((x) => !['chk-1', 'chk-2', 'chk-3', 'chk-4', 'chk-5'].includes(x.id));
    }
    if (Array.isArray(state.portalData.clientSites)) {
      state.portalData.clientSites = state.portalData.clientSites.filter((x) => !['Hawthorn Corporate Towers — Level 4 & 5', 'Southbank Client Suite'].includes(x.name));
    }
    if (Array.isArray(state.portalData.clientDocuments)) {
      state.portalData.clientDocuments = state.portalData.clientDocuments.filter((x) => !['Site Cleaning Specification — 2026.pdf', 'Monthly Quality Inspection Report — Nov 2026.pdf', 'Public Liability & WHS Compliance Pack.pdf'].includes(x.name));
    }
  }
  state.version = DEFAULT_DATA.version;
  return true;
}

async function getState() {
  if (memoryState) return memoryState;

  const remote = await readUpstash();
  if (remote.status === 'ok' && remote.data) {
    const migrated = migrateStateToLatest(remote.data);
    memoryState = remote.data;
    if (migrated) await saveState(memoryState);
    return memoryState;
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && parsed.brand && parsed.home) {
        const migrated = migrateStateToLatest(parsed);
        memoryState = parsed;
        if (migrated && remote.status !== 'error') await saveState(memoryState);
        return memoryState;
      }
    }
  } catch (err) {
    console.warn('Disk read warning:', err.message);
  }

  memoryState = clone(DEFAULT_DATA);
  if (remote.status !== 'error') {
    await saveState(memoryState);
  }
  return memoryState;
}

function saveState(nextState) {
  memoryState = nextState;
  writeQueue = writeQueue.then(async () => {
    try {
      ensureDir(DATA_DIR);
      const tmpFile = DATA_FILE + '.tmp';
      fs.writeFileSync(tmpFile, JSON.stringify(nextState, null, 2), 'utf8');
      fs.renameSync(tmpFile, DATA_FILE);
    } catch (err) {
      console.warn('Disk write warning:', err.message);
    }
    await writeUpstash(nextState);
  });
  return writeQueue;
}

function resolveBusinessEmail(state) {
  return NOTIFY_EMAIL || (state && state.brand && state.brand.email) || DEFAULT_BUSINESS_EMAIL;
}

async function notifyBusinessEmail({ kind, subject, textBody, entry, state }) {
  const toEmail = resolveBusinessEmail(state);
  if (ENQUIRY_WEBHOOK_URL && typeof fetch === 'function') {
    fetch(ENQUIRY_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: kind || 'notification', toEmail, subject, text: textBody, entry: entry || null })
    }).catch(() => {});
  }
  if (toEmail) {
    try {
      await sendClientEmail({ toEmail, subject, textBody });
    } catch (err) {
      console.warn('Notification email warning:', err.message);
    }
  }
}

async function notifyNewSubmission(kind, entry, state) {
  const subjectMap = {
    proposals: `New Proposal Request — ${entry.name || 'Client'} (${entry.company || ''})`,
    enquiries: `New Website Enquiry — ${entry.subject || entry.name || 'Contact'}`,
    applications: `New ${entry.type || 'Careers'} Submission — ${entry.name || ''}`,
    registration: `New Portal Access Request — ${entry.name || ''} (${entry.role || ''})`
  };
  const subject = subjectMap[kind] || 'New Windalls Website Notification';
  const summaryLines = Object.keys(entry || {})
    .filter((k) => k !== 'password' && k !== 'id')
    .map((k) => `${k}: ${entry[k]}`)
    .join('\n');
  await notifyBusinessEmail({
    kind,
    subject,
    textBody: `${subject}\n\n${summaryLines}`,
    entry,
    state
  });
}

async function sendClientEmail({ toEmail, subject, textBody, htmlBody }) {
  if (SMTP_USER && SMTP_PASS) {
    try {
      await sendSmtpEmail({ to: toEmail, subject, text: textBody, html: htmlBody });
      return { ok: true, sentVia: 'smtp' };
    } catch (smtpErr) {
      console.warn('SMTP send warning:', smtpErr.message);
    }
  }

  if (RESEND_API_KEY && typeof fetch === 'function') {
    const resendPayload = {
      from: RESEND_FROM,
      to: [toEmail],
      subject,
      text: textBody
    };
    if (htmlBody) resendPayload.html = htmlBody;
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(resendPayload)
    });
    if (r.ok) {
      return { ok: true, sentVia: 'resend' };
    }
  }

  return { ok: false };
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(body);
}

function readRequestBody(req, maxBytes = 12 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function serveStaticFile(reqPath, res) {
  const cleanUrl = (reqPath || '/').split('?')[0];
  let relPath = decodeURIComponent(cleanUrl);
  if (relPath === '/' || relPath === '') relPath = '/index.html';

  const normalized = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
  let absPath = path.join(ROOT_DIR, normalized);

  if (!absPath.startsWith(ROOT_DIR) || absPath.includes(`${path.sep}data${path.sep}`) || absPath.endsWith('server.js') || absPath.endsWith('package.json')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(absPath) || fs.statSync(absPath).isDirectory()) {
    absPath = path.join(ROOT_DIR, 'index.html');
  }

  const ext = path.extname(absPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const isAsset = absPath.includes(`${path.sep}assets${path.sep}`);
  const cacheControl = isAsset ? 'public, max-age=300, must-revalidate' : 'no-cache';

  fs.readFile(absPath, (err, content) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  try {
    if (urlPath === '/api/health' && req.method === 'GET') {
      const state = await getState();
      return sendJson(res, 200, {
        ok: true,
        persistence: UPSTASH_URL && UPSTASH_TOKEN ? 'upstash+disk' : 'disk',
        notifyEmail: resolveBusinessEmail(state),
        emailConfigured: Boolean((SMTP_USER && SMTP_PASS) || RESEND_API_KEY),
        upstashReadStatus: upstashMeta.lastReadStatus || 'n/a',
        upstashWriteOk: upstashMeta.lastWriteOk,
        upstashError: upstashMeta.lastError || null,
        version: state.version || DEFAULT_DATA.version
      });
    }

    if ((urlPath === '/api/data' || urlPath === '/api/data.php') && req.method === 'GET') {
      const state = await getState();
      return sendJson(res, 200, state);
    }

    if ((urlPath === '/api/data' || urlPath === '/api/data.php') && req.method === 'POST') {
      const payload = await readRequestBody(req);
      if (!payload || !payload.brand || !payload.home) {
        return sendJson(res, 400, { ok: false, error: 'Invalid Windalls data payload' });
      }
      await saveState(payload);
      return sendJson(res, 200, { ok: true });
    }

    if (urlPath === '/api/submit' && req.method === 'POST') {
      const payload = await readRequestBody(req, 1024 * 1024);
      const kind = payload && payload.kind;
      const entry = payload && payload.entry;
      if (!['proposals', 'enquiries', 'applications'].includes(kind) || !entry || typeof entry !== 'object') {
        return sendJson(res, 400, { ok: false, error: 'Invalid submission payload' });
      }
      const state = await getState();
      if (!Array.isArray(state[kind])) state[kind] = [];
      const prefix = kind === 'proposals' ? 'prop-' : kind === 'enquiries' ? 'enq-' : 'app-';
      const savedEntry = Object.assign({
        id: prefix + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        status: 'new'
      }, entry);

      // Avoid duplicate insertion if optimistic save already pushed exact id
      if (!state[kind].some((item) => item.id === savedEntry.id)) {
        state[kind].unshift(savedEntry);
        const label = kind === 'proposals' ? 'New Proposal Request' : kind === 'enquiries' ? 'New Contact Enquiry' : 'New Career / Partner Form';
        appendLog(state, label, `${savedEntry.name || 'Visitor'} (${savedEntry.email || ''}) submitted via website.`, savedEntry.name || 'Visitor', 'visitor');
        await saveState(state);
        notifyNewSubmission(kind, savedEntry, state);
      }
      return sendJson(res, 200, { ok: true, entry: savedEntry });
    }

    if (urlPath === '/api/users/upsert' && req.method === 'POST') {
      const payload = await readRequestBody(req, 128 * 1024);
      const u = payload && payload.user;
      if (!u || typeof u !== 'object' || !u.email) {
        return sendJson(res, 400, { ok: false, error: 'Valid user payload is required.' });
      }
      const state = await getState();
      if (!Array.isArray(state.users)) state.users = [];
      const cleanEmail = String(u.email || '').trim().toLowerCase();
      const idx = state.users.findIndex((x) =>
        (u.id && x.id === u.id) || (x.email && x.email.trim().toLowerCase() === cleanEmail)
      );
      const isNewUser = idx < 0;
      if (idx >= 0) {
        state.users[idx] = Object.assign({}, state.users[idx], u, { email: cleanEmail });
      } else {
        state.users.push(Object.assign({}, u, { email: cleanEmail }));
      }
      await saveState(state);
      if (isNewUser) {
        notifyBusinessEmail({
          kind: 'user-created',
          subject: `New ${u.role || 'Portal'} Account Created — ${u.name || cleanEmail} (${u.userCode || ''})`,
          textBody: `Account Created\n\nName: ${u.name || ''}\nEmail: ${cleanEmail}\nRole: ${u.role || ''}\nID: ${u.userCode || ''}\nOrganisation: ${u.organisation || ''}`,
          state
        });
      }
      return sendJson(res, 200, { ok: true });
    }

    if (urlPath === '/api/notify' && req.method === 'POST') {
      const payload = await readRequestBody(req, 64 * 1024);
      const subject = String((payload && payload.subject) || 'Windalls Portal Notification').trim();
      const details = String((payload && payload.details) || '').trim();
      const actor = String((payload && payload.actor) || 'Windalls Portal').trim();
      const kind = String((payload && payload.kind) || 'activity').trim();
      if (!subject && !details) {
        return sendJson(res, 400, { ok: false, error: 'Notification subject or details required.' });
      }
      const state = await getState();
      await notifyBusinessEmail({
        kind,
        subject: `Windalls Notification — ${subject}`,
        textBody: `Event: ${subject}\nBy: ${actor}\nTime: ${nowStamp()} UTC\n\n${details}`,
        state
      });
      return sendJson(res, 200, { ok: true, toEmail: resolveBusinessEmail(state) });
    }

    if (urlPath === '/api/login' && req.method === 'POST') {
      const payload = await readRequestBody(req, 64 * 1024);
      const normalized = String((payload && payload.identifier) || '').trim().toLowerCase();
      const compactId = normalized.replace(/[^a-z0-9]/g, '');
      const rawPassword = String((payload && payload.password) || '');
      const trimmedPassword = rawPassword.trim();

      const state = await getState();
      const users = Array.isArray(state.users) ? state.users : [];
      const user = users.find((u) => {
        const emailMatch = (u.email || '').trim().toLowerCase() === normalized;
        const rawCode = (u.userCode || '').trim().toLowerCase();
        const codeMatch = rawCode && (rawCode === normalized || (compactId && rawCode.replace(/[^a-z0-9]/g, '') === compactId));
        const idMatch = (u.id || '').trim().toLowerCase() === normalized;
        return emailMatch || codeMatch || idMatch;
      });
      if (!user) {
        return sendJson(res, 200, { ok: false, reason: 'not_found', error: 'Account not found for that Email or ID.' });
      }
      if (user.password !== rawPassword && user.password !== trimmedPassword) {
        return sendJson(res, 200, { ok: false, reason: 'bad_password', error: 'Incorrect password for this Email / ID. Check using the eye icon.' });
      }
      if (user.status === 'pending') {
        return sendJson(res, 200, { ok: false, error: 'Your account is pending approval from an administrator.' });
      }
      if (user.status === 'rejected') {
        return sendJson(res, 200, { ok: false, error: 'Your access request was declined. Please contact Windalls HQ.' });
      }
      if (user.status !== 'active') {
        return sendJson(res, 200, { ok: false, error: 'This account has been deactivated by the administrator.' });
      }
      user.lastLogin = nowStamp() + ' UTC';
      user.loginCount = (Number(user.loginCount) || 0) + 1;
      appendLog(state, 'Portal Sign In', `${user.name} (${user.userCode || user.email}) signed in as ${user.role}.`, user.name, user.role);
      await saveState(state);
      return sendJson(res, 200, { ok: true, user });
    }

    if (urlPath === '/api/register' && req.method === 'POST') {
      const payload = await readRequestBody(req, 256 * 1024);
      const name = String((payload && payload.name) || '').trim();
      const email = String((payload && payload.email) || '').trim().toLowerCase();
      const password = String((payload && payload.password) || '');
      const organisation = String((payload && payload.organisation) || '').trim();
      const role = payload && payload.role === 'employee' ? 'employee' : 'client';

      if (!name || !email || password.length < 6) {
        return sendJson(res, 400, { ok: false, error: 'Name, valid email and 6+ char password are required.' });
      }

      const state = await getState();
      if (!Array.isArray(state.users)) state.users = [];
      if (state.users.some((u) => u.email.trim().toLowerCase() === email)) {
        return sendJson(res, 409, { ok: false, error: 'An account with this email already exists.' });
      }

      const prefix = role === 'employee' ? 'EMP' : 'CLI';
      const userCode = String((payload && payload.userCode) || `${prefix}-${Math.floor(200 + Math.random() * 799)}`);
      const newUser = {
        id: (payload && payload.id) || ('usr-' + Date.now()),
        userCode,
        name,
        email,
        password,
        role,
        status: 'pending',
        organisation
      };
      state.users.push(newUser);
      appendLog(state, 'Portal Access Request', `${name} requested a ${role} account (${userCode}).`, name, 'visitor');
      await saveState(state);
      notifyNewSubmission('registration', newUser, state);
      return sendJson(res, 200, { ok: true, user: { id: newUser.id, userCode: newUser.userCode, status: newUser.status } });
    }

    if (urlPath === '/api/send-portal-invite' && req.method === 'POST') {
      const payload = await readRequestBody(req, 128 * 1024);
      const toEmail = String((payload && payload.toEmail) || '').trim();
      if (!toEmail || !toEmail.includes('@')) {
        return sendJson(res, 400, { ok: false, error: 'Valid customer email is required.' });
      }
      const clientName = String(payload.clientName || 'Valued Client').trim();
      const loginUrl = String(payload.loginUrl || 'https://windalls.com.au/#/login').trim();
      const userCode = String(payload.userCode || '').trim();
      const password = String(payload.password || '').trim();
      const projectName = String(payload.projectName || 'Commercial Cleaning Programme').trim();
      const startDate = String(payload.startDate || 'TBA').trim();
      const deadline = String(payload.deadline || 'Ongoing').trim();
      const projectHead = String(payload.projectHead || 'Windalls Operations Team').trim();

      const state = await getState();
      const subject = `Your Windalls Client Portal Access — ${projectName}`;
      const textBody = String(payload.messageText || '').trim() || [
        `Hi ${clientName},`,
        '',
        `Thank you for confirming your service agreement with Windalls. Your Client Portal account is now active so you can view your project schedule, team members, Project Head contact, start date and compliance documents anytime.`,
        '',
        `Portal Login Link: ${loginUrl}`,
        `Username / Email: ${toEmail}`,
        userCode ? `Client ID: ${userCode}` : null,
        password ? `Password: ${password}` : null,
        '',
        `Project: ${projectName}`,
        `Start Date: ${startDate}`,
        `End / Review Date: ${deadline}`,
        `Project Head: ${projectHead}`,
        '',
        `Kind regards,`,
        `Windalls Operations Team`
      ].filter((line) => line !== null).join('\n');

      const delivered = await sendClientEmail({ toEmail, subject, textBody });
      if (delivered.ok) {
        appendLog(state, 'Portal Invite Emailed', `Sent Client Portal email via ${delivered.sentVia} to ${toEmail} (${projectName}).`, 'Owner', 'admin');
        await saveState(state);
        return sendJson(res, 200, { ok: true, sentVia: delivered.sentVia });
      }

      appendLog(state, 'Portal Invite Prepared', `Prepared portal credentials email for ${clientName} (${toEmail}).`, 'Owner', 'admin');
      await saveState(state);
      return sendJson(res, 200, { ok: false, fallbackMailto: true, message: 'Server SMTP/Resend not configured — opening Gmail compose.' });
    }

    if (urlPath === '/api/send-quotation' && req.method === 'POST') {
      const payload = await readRequestBody(req, 128 * 1024);
      const toEmail = String((payload && payload.toEmail) || '').trim();
      if (!toEmail || !toEmail.includes('@')) {
        return sendJson(res, 400, { ok: false, error: 'Valid customer email is required.' });
      }
      const clientName = String(payload.clientName || 'Valued Client').trim();
      const quoteRef = String(payload.quoteRef || 'Quotation').trim();
      const subject = String(payload.subject || '').trim() || `Windalls Commercial Cleaning Quotation — ${quoteRef}`;
      const textBody = String(payload.messageText || '').trim();
      if (!textBody) {
        return sendJson(res, 400, { ok: false, error: 'Quotation message body is required.' });
      }

      const state = await getState();
      const isReply = payload && payload.kind === 'reply';
      const htmlBody = String(payload.htmlBody || '').trim() || (
        isReply
          ? buildReplyEmailHtml({ subject, textBody, brand: state.brand })
          : buildQuotationEmailHtml({
              clientName,
              quoteRef,
              subject,
              textBody,
              quoteDetails: payload.quoteDetails || null,
              brand: state.brand
            })
      );
      const delivered = await sendClientEmail({ toEmail, subject, textBody, htmlBody });
      if (delivered.ok) {
        appendLog(
          state,
          isReply ? 'Enquiry Reply Emailed' : 'Quotation Emailed',
          isReply
            ? `Sent reply via ${delivered.sentVia} to ${toEmail} (${subject}).`
            : `Sent quotation (${quoteRef}) via ${delivered.sentVia} to ${toEmail}.`,
          'Operations',
          'admin'
        );
        await saveState(state);
        return sendJson(res, 200, { ok: true, sentVia: delivered.sentVia });
      }

      appendLog(
        state,
        isReply ? 'Enquiry Reply Prepared' : 'Quotation Prepared',
        isReply
          ? `Prepared reply email for ${clientName} (${toEmail}).`
          : `Prepared quotation (${quoteRef}) email for ${clientName} (${toEmail}).`,
        'Operations',
        'admin'
      );
      await saveState(state);
      return sendJson(res, 200, { ok: false, fallbackMailto: true, message: 'Server SMTP/Resend not configured — opening Gmail compose.' });
    }

    if (req.method === 'GET' || req.method === 'HEAD') {
      return serveStaticFile(urlPath, res);
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    console.error('Server error:', err);
    return sendJson(res, 500, { ok: false, error: err.message || 'Server error' });
  }
});

getState().then(() => {
  server.listen(PORT, () => {
    console.log(`Windalls server listening on port ${PORT}`);
  });
});
