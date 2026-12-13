// Cloudflare: every file comes from the site folder as it is. A browser that asks for part of a video
// (Safari on iPhone always does) gets just that part, answered with 206 Partial Content.
export default {
  async fetch(request, env) {
    const range = request.headers.get('Range');
    const isVideo = new URL(request.url).pathname.endsWith('.mp4');
    if (!isVideo || !['GET', 'HEAD'].includes(request.method)) return env.ASSETS.fetch(request);
    const plain = new Request(request.url, { method: 'GET', headers: { Accept: request.headers.get('Accept') || '*/*' } });
    const res = await env.ASSETS.fetch(plain);
    if (res.status !== 200) return res;
    const head = new Headers(res.headers); head.set('Accept-Ranges', 'bytes');
    const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!m || (m[1] === '' && m[2] === '')) return new Response(request.method === 'HEAD' ? null : res.body, { status: 200, headers: head });
    const buf = await res.arrayBuffer(), size = buf.byteLength;
    let start, end;
    if (m[1] === '') { start = Math.max(0, size - Number(m[2])); end = size - 1; }      // bytes=-500: the last 500
    else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
    if (start >= size || start > end) { head.set('Content-Range', `bytes */${size}`); return new Response(null, { status: 416, headers: head }); }
    head.set('Content-Range', `bytes ${start}-${end}/${size}`); head.set('Content-Length', String(end - start + 1)); head.delete('Content-Encoding');
    return new Response(request.method === 'HEAD' ? null : buf.slice(start, end + 1), { status: 206, headers: head });
  },
};
