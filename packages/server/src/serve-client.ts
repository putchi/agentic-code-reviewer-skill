export function serveClient(clientHtml: string): Response {
  return new Response(clientHtml, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

// Safari plays <video> only from a server that answers byte ranges, and a file
// embedded in the compiled binary does not get Bun's automatic range support.
export async function serveVideo(path: string, req: Request): Promise<Response> {
  const bytes = new Uint8Array(await Bun.file(path).arrayBuffer());
  const base = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'max-age=3600' };
  const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!match || (!match[1] && !match[2])) return new Response(bytes, { headers: base });
  const start = match[1] ? Number(match[1]) : Math.max(0, bytes.length - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), bytes.length - 1) : bytes.length - 1;
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${bytes.length}` } });
  return new Response(bytes.subarray(start, end + 1), {
    status: 206,
    headers: { ...base, 'Content-Range': `bytes ${start}-${end}/${bytes.length}` },
  });
}
