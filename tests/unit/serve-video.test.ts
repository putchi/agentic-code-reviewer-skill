import { test, expect } from 'bun:test';
import { serveVideo } from '../../packages/server/src/serve-client';

const VIDEO = 'docs/assets/acr-tour.mp4';
const get = (range?: string) => serveVideo(VIDEO, new Request('http://x/api/intro-video', range ? { headers: { range } } : {}));

test('serveVideo answers full, ranged, suffix and unsatisfiable requests', async () => {
  const full = await get();
  const size = (await full.arrayBuffer()).byteLength;
  expect(full.status).toBe(200);
  expect(size).toBeGreaterThan(100_000);

  const head = await get('bytes=0-99');
  expect(head.status).toBe(206);
  expect(head.headers.get('content-range')).toBe(`bytes 0-99/${size}`);
  expect((await head.arrayBuffer()).byteLength).toBe(100);

  const open = await get('bytes=100-');
  expect(open.headers.get('content-range')).toBe(`bytes 100-${size - 1}/${size}`);

  const suffix = await get('bytes=-50');
  expect((await suffix.arrayBuffer()).byteLength).toBe(50);

  expect((await get(`bytes=${size + 10}-`)).status).toBe(416);
});
