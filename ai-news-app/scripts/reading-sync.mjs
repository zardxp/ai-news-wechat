// Run behind an HTTPS reverse proxy. Keep keys and data outside the repository.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { mergeDevices } from '../src/lib/devices.mjs';

const { SYNC_KEYS, SYNC_ORIGINS, SYNC_DIR, PORT = '8787' } = process.env;
const keys = new Set(SYNC_KEYS?.split(','));
const origins = new Set(SYNC_ORIGINS?.split(','));
if (!SYNC_DIR || !origins.size || !keys.size || [...keys].some(k => !/^[a-f0-9]{64}$/.test(k))) {
  throw Error('Configure SYNC_DIR, SYNC_ORIGINS and independent 32-byte random hex SYNC_KEYS');
}
mkdirSync(SYNC_DIR, { recursive: true, mode: 0o700 });
createServer(async (req, res) => {
  function reply(status, data = '') {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(data);
  }
  if (req.url !== '/reading-sync') return reply(404);
  const origin = req.headers.origin;
  if (!origins.has(origin)) return reply(403);
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return reply(204);
  if (req.method !== 'POST') return reply(405);
  const key = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization || '')?.[1];
  if (!keys.has(key)) return reply(401);
  const file = join(SYNC_DIR, createHash('sha256').update(key).digest('hex') + '.json');
  try {
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 4000000) return reply(413);
      chunks.push(chunk);
    }
    const incoming = mergeDevices(JSON.parse(Buffer.concat(chunks).toString('utf8')));
    // No await inside the read/merge/rename sequence. Run as one process.
    const output = JSON.stringify(existsSync(file)
      ? mergeDevices(JSON.parse(readFileSync(file, 'utf8')), incoming) : incoming);
    if (Buffer.byteLength(output) > 4000000) return reply(413);
    writeFileSync(file + '.tmp', output, { mode: 0o600 });
    renameSync(file + '.tmp', file);
    reply(200, output);
  } catch (err) { reply(err.code ? 500 : 400); }
}).listen(Number(PORT), '127.0.0.1');
