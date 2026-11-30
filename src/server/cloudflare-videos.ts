import type { APIRoute } from 'astro';

declare const FixedLengthStream: new (length: number) => TransformStream<Uint8Array, Uint8Array>;

interface VideoAssets {
  fetch(url: string): Promise<Response>;
}

interface VideoEntry {
  size: number;
  sha256: string;
}

interface VideoManifest {
  version: 1;
  blockSize: number;
  videos: Record<string, VideoEntry>;
}

const assetPrefix = 'https://assets.local/_video';

function parseRange(header: string, size: number) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if (!match) return null;
  const [, first, last] = match;
  if (!first) {
    const length = Math.min(Number(last), size);
    return length > 0 ? { start: size - length, end: size - 1 } : null;
  }
  const start = Number(first);
  const end = last ? Math.min(Number(last), size - 1) : size - 1;
  return start <= end ? { start, end } : null;
}

async function writeVideoRange(
  writer: WritableStreamDefaultWriter<Uint8Array>, assets: VideoAssets, name: string,
  video: VideoEntry, blockSize: number, start: number, end: number,
) {
  try {
    for (let index = Math.floor(start / blockSize); index <= Math.floor(end / blockSize); index++) {
      const response = await assets.fetch(`${assetPrefix}/${name}.${video.sha256}/${index}.bin`);
      if (!response.ok || !response.body) throw new Error(`Missing video block: ${name} ${index}`);
      const offset = index * blockSize;
      const first = Math.max(0, start - offset);
      const last = Math.min(blockSize - 1, end - offset);
      const reader = response.body.getReader();
      let position = 0;
      try {
        while (position <= last) {
          const { value, done } = await reader.read();
          if (done) throw new Error(`Incomplete video block: ${name} ${index}`);
          const from = Math.max(0, first - position);
          const to = Math.min(value.byteLength, last + 1 - position);
          if (from < to) await writer.write(value.subarray(from, to));
          position += value.byteLength;
        }
      } finally {
        await reader.cancel().catch(() => {});
      }
    }
    await writer.close();
  } catch (error) {
    await writer.abort(error).catch(() => {});
  }
}

export const GET: APIRoute = async ({ params, request, locals }) => {
  const name = params.file ?? '';
  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(name)) return new Response(null, { status: 404 });

  const { runtime } = locals as { runtime?: { env: { ASSETS?: VideoAssets } } };
  const assets = runtime?.env.ASSETS;
  if (!assets) return new Response(null, { status: 503 });

  const response = await assets.fetch(`${assetPrefix}/manifest.json`);
  if (!response.ok) return new Response(null, { status: 503 });
  const manifest = await response.json() as VideoManifest;
  if (manifest.version !== 1 || !Number.isSafeInteger(manifest.blockSize) || manifest.blockSize < 1) {
    return new Response(null, { status: 503 });
  }
  if (!Object.hasOwn(manifest.videos, name)) return new Response(null, { status: 404 });
  const video = manifest.videos[name];
  const etag = `"${video.sha256}"`;
  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=3600',
    'Content-Type': 'video/mp4',
    ETag: etag,
  });
  const noneMatch = request.headers.get('If-None-Match');
  if (noneMatch?.split(',').some(value => ['*', etag, `W/${etag}`].includes(value.trim()))) {
    return new Response(null, { status: 304, headers });
  }

  const range = request.headers.get('Range');
  const ifRange = request.headers.get('If-Range');
  const partial = request.method === 'GET' && range !== null && (ifRange === null || ifRange === etag);
  const bounds = partial ? parseRange(range, video.size) : { start: 0, end: video.size - 1 };
  if (!bounds) {
    headers.set('Content-Range', `bytes */${video.size}`);
    headers.set('Cache-Control', 'no-store');
    return new Response(null, { status: 416, headers });
  }
  const { start, end } = bounds;
  const length = end - start + 1;
  headers.set('Content-Length', String(length));
  if (partial) headers.set('Content-Range', `bytes ${start}-${end}/${video.size}`);
  if (request.method === 'HEAD') return new Response(null, { headers });

  // Workerd derives the wire Content-Length from the response body.
  const { readable, writable } = new FixedLengthStream(length);
  void writeVideoRange(writable.getWriter(), assets, name, video, manifest.blockSize, start, end);
  return new Response(readable, { status: partial ? 206 : 200, headers });
};

export const HEAD = GET;
