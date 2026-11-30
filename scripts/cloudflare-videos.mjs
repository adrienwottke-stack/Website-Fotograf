import { createHash } from 'node:crypto';
import { mkdir, open, readdir, realpath, rename, unlink, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const blockSize = 8 * 1024 * 1024;
const videoFile = /^([a-z0-9][a-z0-9_-]*)\.mp4$/i;

async function splitVideo(file, directory, name) {
  const staging = join(directory, name);
  await mkdir(staging);
  const handle = await open(file, 'r');
  const digest = createHash('sha256');
  let size;
  try {
    ({ size } = await handle.stat());
    if (!size) throw new Error(`Empty video export: ${name}`);

    const buffer = Buffer.allocUnsafe(Math.min(size, blockSize));
    for (let offset = 0; offset < size; offset += blockSize) {
      const length = Math.min(blockSize, size - offset);
      let filled = 0;
      while (filled < length) {
        const { bytesRead } = await handle.read(buffer, filled, length - filled, offset + filled);
        if (bytesRead === 0) throw new Error(`Incomplete video export: ${name}`);
        filled += bytesRead;
      }
      const block = buffer.subarray(0, length);
      digest.update(block);
      await writeFile(join(staging, `${offset / blockSize}.bin`), block);
    }
  } finally {
    await handle.close();
  }
  const sha256 = digest.digest('hex');
  await rename(staging, join(directory, `${name}.${sha256}`));
  return { size, sha256 };
}

export async function prepareCloudflareVideos(dir) {
  const output = dir instanceof URL ? fileURLToPath(dir) : dir;
  if (!isAbsolute(output)) throw new Error('Cloudflare video preparation requires an absolute build directory.');

  const build = await realpath(output);
  const publicDir = await realpath(new URL('../public/', import.meta.url));
  const relativeToPublic = relative(publicDir, build);
  if (relativeToPublic === '' || (!isAbsolute(relativeToPublic) && relativeToPublic !== '..' && !relativeToPublic.startsWith(`..${sep}`))) {
    throw new Error('Cloudflare video preparation must run on a copy outside public.');
  }
  const media = join(build, 'media');
  if (relative(media, await realpath(media)) !== '') {
    throw new Error('Cloudflare video preparation requires a copied media directory, not a symlink.');
  }
  const files = (await readdir(media, { withFileTypes: true }))
    .filter(file => file.isFile() && /\.mp4$/i.test(file.name));
  if (!files.length) throw new Error('Cloudflare build does not contain any published MP4 exports.');
  if (files.some(({ name }) => !videoFile.test(name))) {
    throw new Error('Unexpected filename in published MP4 exports.');
  }

  const blocks = join(build, '_video');
  await mkdir(blocks);
  const videos = {};
  for (const { name: filename } of files) {
    const [, name] = videoFile.exec(filename);
    const copy = join(media, filename);
    videos[name] = await splitVideo(copy, blocks, name);
    // Each complete replacement frees the disk space occupied by its copied MP4.
    await unlink(copy);
  }
  await writeFile(join(blocks, 'manifest.json'), JSON.stringify({ version: 1, blockSize, videos }));
  return { files: files.length, blocks: Object.values(videos).reduce((count, { size }) => count + Math.ceil(size / blockSize), 0) };
}
