// Cloudflare: every file comes from the site folder as it is, with security headers added.
// A browser that asks for part of a video (Safari on iPhone always does) gets just that part, answered with 206.
const SEC = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self' https://formsubmit.co; frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self' https://formsubmit.co mailto:",
};
const secure = (res, status) => { const h = new Headers(res.headers); for (const k in SEC) h.set(k, SEC[k]); return new Response(res.body, { status: status || res.status, statusText: res.statusText, headers: h }); };

export default {
  async fetch(request, env) {
    const isVideo = new URL(request.url).pathname.endsWith('.mp4');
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
