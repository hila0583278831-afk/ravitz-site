// Cloudflare: every file comes from the site folder as it is, with security headers added.
// A browser that asks for part of a video (Safari on iPhone always does) gets just that part, answered with 206.
// POST /api/contact sends the meeting request by email through Resend, once RESEND_API_KEY is set in Cloudflare
// (Settings > Variables and Secrets). Until then it answers 503 and the page falls back to FormSubmit.
const SEC = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self' https://formsubmit.co; frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self' https://formsubmit.co mailto:",
};
const secure = (res, status) => { const h = new Headers(res.headers); for (const k in SEC) h.set(k, SEC[k]); return new Response(res.body, { status: status || res.status, statusText: res.statusText, headers: h }); };

// the pages that may send the form here
const ORIGINS = ['https://ravitz-site.floral-lake-7e82.workers.dev', 'https://hila0583278831-afk.github.io', 'https://zravitz.com', 'https://www.zravitz.com'];
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
const TYPES = ['A property owner', 'A developer', 'A tower committee', 'Looking for lifestyle services'];

async function contact(request, env) {
  const origin = request.headers.get('Origin') || '';
  const cors = { 'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0], 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
  const out = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors, ...SEC, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method !== 'POST') return out(405, { success: 'false', message: 'POST only' });
  if (origin && !ORIGINS.includes(origin)) return out(403, { success: 'false', message: 'Not allowed' });
  if (!env.RESEND_API_KEY) return out(503, { success: 'false', fallback: true, message: 'Email is not set up yet' });
  if (Number(request.headers.get('Content-Length') || 0) > 20000) return out(413, { success: 'false', message: 'Too long' });

  let d; try { d = await request.json(); } catch { return out(400, { success: 'false', message: 'Bad request' }); }
  if (d._honey) return out(200, { success: 'true' });   // a robot filled the hidden field: say thanks, send nothing
  const f = { name: clean(d.name, 120), phone: clean(d.phone, 40), email: clean(d.email, 160), type: clean(d.type, 60), message: clean(d.message, 4000) };
  if (!f.name || !/[0-9]{6,}/.test(f.phone.replace(/\D/g, ''))) return out(400, { success: 'false', message: 'Name and phone are required' });
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) f.email = '';
  if (!TYPES.includes(f.type)) f.type = f.type ? 'Other: ' + f.type : '-';

  const rows = [['Name', f.name], ['Phone', f.phone], ['Email', f.email || '-'], ['I am', f.type], ['Message', f.message || '-']];
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;background:#EFEBE3;padding:28px"><div style="max-width:560px;margin:auto;background:#fff;border-top:4px solid #C6A46A;padding:28px 32px">
<p style="margin:0 0 4px;font-size:12px;letter-spacing:.2em;color:#7A5A26">RAVITZ WEBSITE</p><h1 style="margin:0 0 20px;font-size:20px;color:#1E332E">Private meeting request</h1>
<table style="width:100%;border-collapse:collapse;font-size:15px;color:#1E332E">${rows.map(([k, v]) => `<tr><td style="padding:10px 12px 10px 0;border-top:1px solid #E5DED2;width:90px;color:#7A5A26;vertical-align:top">${k}</td><td style="padding:10px 0;border-top:1px solid #E5DED2;white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>
${f.email ? '<p style="margin:20px 0 0;font-size:13px;color:#6B6B63">Reply to this email to answer the client directly.</p>' : ''}</div></div>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const send = (body) => fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const from = env.MAIL_FROM || 'RAVITZ Website <onboarding@resend.dev>';

  const r = await send({ from, to: [env.MAIL_TO || 'office@zravitz.com'], reply_to: f.email || undefined, subject: 'RAVITZ website: private meeting request from ' + f.name.slice(0, 60), html, text });
  if (!r.ok) return out(502, { success: 'false', fallback: true, message: 'Could not send' });

  // optional: a short thank-you to the visitor (turn on with SEND_CONFIRMATION = 1, after the domain is verified in Resend)
  if (env.SEND_CONFIRMATION === '1' && f.email) {
    await send({ from, to: [f.email], reply_to: env.MAIL_TO || 'office@zravitz.com', subject: 'We received your request | RAVITZ',
      text: `Dear ${f.name},\n\nThank you for contacting RAVITZ. We received your request and will be in touch shortly.\n\nRAVITZ Property Management, Jerusalem\n054-505-4046 · 053-493-8746 · office@zravitz.com`,
      html: `<div style="font-family:Arial,Helvetica,sans-serif;background:#EFEBE3;padding:28px"><div style="max-width:560px;margin:auto;background:#fff;border-top:4px solid #C6A46A;padding:28px 32px;color:#1E332E;font-size:15px;line-height:1.6"><p style="margin:0 0 4px;font-size:12px;letter-spacing:.2em;color:#7A5A26">RAVITZ</p><p>Dear ${esc(f.name)},</p><p>Thank you for contacting RAVITZ. We received your request and will be in touch shortly.</p><p style="margin-top:24px;color:#6B6B63;font-size:13px">RAVITZ Property Management, Jerusalem<br>054-505-4046 · 053-493-8746 · office@zravitz.com</p></div></div>` }).catch(() => {});
  }
  return out(200, { success: 'true' });
}

export default {
  async fetch(request, env) {
    const u = new URL(request.url), path = u.pathname;
    // one address for search engines: www.zravitz.com moves to zravitz.com
    if (u.hostname === 'www.zravitz.com') return Response.redirect('https://zravitz.com' + path + u.search, 301);
    if (path === '/api/contact') return contact(request, env);
    const isVideo = path.endsWith('.mp4');
    if (!isVideo || !['GET', 'HEAD'].includes(request.method)) return secure(await env.ASSETS.fetch(request));
    const range = request.headers.get('Range');
    // first let the asset store answer the range itself; only if it can't, cut the part out here
    const direct = await env.ASSETS.fetch(request);
    if (!range || direct.status === 206 || direct.status === 304 || direct.status !== 200) { const r = secure(direct); r.headers.set('Accept-Ranges', 'bytes'); return r; }
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!m || (m[1] === '' && m[2] === '')) { const r = secure(direct); r.headers.set('Accept-Ranges', 'bytes'); return r; }
    const buf = await direct.arrayBuffer(), size = buf.byteLength, head = new Headers(direct.headers);
    for (const k in SEC) head.set(k, SEC[k]); head.set('Accept-Ranges', 'bytes'); head.delete('Content-Encoding');
    let start, end;
    if (m[1] === '') { start = Math.max(0, size - Number(m[2])); end = size - 1; }      // bytes=-500: the last 500
    else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
    if (start >= size || start > end) { head.delete('Content-Length'); head.set('Content-Range', `bytes */${size}`); return new Response(null, { status: 416, headers: head }); }
    head.set('Content-Range', `bytes ${start}-${end}/${size}`); head.set('Content-Length', String(end - start + 1));
    return new Response(request.method === 'HEAD' ? null : buf.slice(start, end + 1), { status: 206, headers: head });
  },
};
