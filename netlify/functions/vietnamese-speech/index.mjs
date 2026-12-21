const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const WIN_EPOCH = 11644473600;
const S_TO_NS = 1e9;
const U32 = 0xffffffff;

const SHA256_INITIAL = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
const SHA256_STATE = [0xfd9fbea2, 0x91243ce7, 0xbe499094, 0xcd2e1e0a, 0x6c006f49, 0x04bd35ab, 0xfeb0a7e4, 0x03effbd2];
const SHA256_SCHEDULE = [0xeb24bf9e, 0x1558691f, 0xa0c09ee2, 0x0cfa32ba, 0xa622ee8c, 0xd1dd9491, 0xc0dd25a0, 0xf9e70ab6, 0xf0c31573, 0x7058ce4e, 0x7188e606, 0x00e5ab33, 0xd258b060, 0x72766564];
const SHA256_ROUND_CONSTANTS = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];
const SHA256_ADJUSTMENT = 0xc9dc06a7;
const SHA256_BLOCK_CONSTANTS = [...SHA256_ROUND_CONSTANTS.slice(0, 14), SHA256_ADJUSTMENT, ...SHA256_ROUND_CONSTANTS.slice(15)];
const SHA256_SIGMA0_ADJUSTMENT = 0x059c0b80;
const SHA256_SIGMA1_ADJUSTMENT = 0x000b92c0;

const CS64_COEFFICIENTS = [
  [0xe82e91b1, 0xb32700d0],
  [0x44de24c6, 0x88dff51d],
  [0x3beb65bc, 0x29514038],
  [0xc89c5933, 0xb328cbdf],
  [0x8d1ec211, 0xd405b4d5],
  [0x314ef5d5, 0x26e55f3c],
  [0xe92491b1, 0x607801c6],
  [0xf0a5b9d5, 0x82b2c1fb],
  [0x06064cf3, 0xfa51a3da],
  [0xda79fa60, 0x207cc464],
  [0xbed20560, 0x3c3c74f3],
  [0x89f9c9f8, 0xd2d14b61],
  [0x35fa38c6, 0xbb04a2c1],
  [0xcb49e3c6, 0xc5626167],
];
const CS64_FACTOR = 0x82893933;
const CS64_ADJUSTMENT0 = 0xf2f90b1a;
const CS64_ADJUSTMENT1 = 0x0b1a0000;

function add(a, b) { return (a + b) >>> 0; }
function rol16(value) {
  value >>>= 0;
  return ((value << 16) | (value >>> 16)) >>> 0;
}
function mul(a, b) { return Math.imul(a, b) >>> 0; }
function rotr(x, n) { return ((x >>> n) | (x << (32 - n))) >>> 0; }

function wordsLe4Even(data) {
  const padded = Buffer.concat([data, Buffer.alloc((4 - (data.length % 4)) % 4)]);
  if (!padded.length) return [];
  const words = [];
  for (let i = 0; i < padded.length; i += 4) words.push(padded.readUInt32LE(i));
  if (words.length % 2) words.push(0);
  return words;
}

function sigma0(value) {
  return ((value >>> 7) ^ (value << 25) ^ (value >>> 18) ^ (value << 14) ^ (value >>> 3)) >>> 0;
}
function sigma1(value) {
  return ((value >>> 17) ^ (value << 15) ^ (value >>> 19) ^ (value << 13) ^ (value >>> 10)) >>> 0;
}

function sha256Rounds(state, words, firstRound = 0) {
  let [a, b, c, d, e, f, g, h] = state;
  const constants = firstRound === 14 ? SHA256_BLOCK_CONSTANTS : SHA256_ROUND_CONSTANTS;
  for (let index = firstRound; index < 64; index++) {
    const t1 = add(add(add(add(h, rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)), g ^ (e & (f ^ g))), constants[index]), words[index]);
    const t2 = add(rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22), (a & b) | (c & (a | b)));
    h = g; g = f; f = e; e = add(d, t1); d = c; c = b; b = a; a = add(t1, t2);
  }
  return [a, b, c, d, e, f, g, h];
}

function expandSha256Schedule(words, firstWord = 16) {
  for (let index = firstWord; index < 64; index++) {
    const x = words[index - 2];
    const y = words[index - 15];
    const s1 = (x >>> 17) ^ (x << 15) ^ (x >>> 19) ^ (x << 13) ^ (x >>> 10);
    const s0 = (y >>> 7) ^ (y << 25) ^ (y >>> 18) ^ (y << 14) ^ (y >>> 3);
    words.push(add(add(add(s1, words[index - 7]), s0), words[index - 16]));
  }
}

function sha256Init(data) {
  const words = Array(14).fill(0);
  words.push(data.readUIntBE(0, 3));
  words.push(data.readUInt32BE(3));
  for (let index = 16; index < 30; index++) {
    let value = SHA256_SCHEDULE[index - 16];
    if (index - 2 >= 14) {
      value += index === 16 ? (sigma1(words[index - 2]) ^ SHA256_SIGMA1_ADJUSTMENT) : sigma1(words[index - 2]);
    }
    if (index - 7 >= 14) value += words[index - 7];
    if (index - 15 >= 14) {
      value += index === 29 ? (sigma0(words[index - 15]) ^ SHA256_SIGMA0_ADJUSTMENT) : sigma0(words[index - 15]);
    }
    words.push(value >>> 0);
  }
  words.push(add(add(add(add(sigma1(words[28]), words[23]), sigma0(words[15])), words[14]), SHA256_ADJUSTMENT - SHA256_ROUND_CONSTANTS[14]));
  expandSha256Schedule(words, 31);
  const working = sha256Rounds(SHA256_STATE, words, 14);
  return working.map((x, i) => add(SHA256_INITIAL[i], x));
}

function sha256Digest(data) {
  if (data.length < 7) throw new Error('Token salt must contain at least seven bytes');
  const length = 57 + data.length;
  let padded = Buffer.concat([data.subarray(7), Buffer.from([0x80])]);
  const pad = (55 - length) % 64;
  padded = Buffer.concat([padded, Buffer.alloc((pad + 64) % 64)]);
  const lenBuf = Buffer.alloc(8);
  lenBuf.writeBigUInt64BE(BigInt(length) * 8n);
  padded = Buffer.concat([padded, lenBuf]);
  let state = sha256Init(data.subarray(0, 7));
  for (let offset = 0; offset < padded.length; offset += 64) {
    const words = [];
    for (let i = 0; i < 16; i++) words.push(padded.readUInt32BE(offset + i * 4));
    expandSha256Schedule(words);
    const working = sha256Rounds(state, words);
    state = working.map((x, i) => add(state[i], x));
  }
  const out = Buffer.alloc(32);
  state.forEach((word, i) => out.writeUInt32BE(word, i * 4));
  return out;
}

function cs64Digest(data, digest) {
  let keyA = digest.readUInt32LE(0) | 1;
  let keyB = digest.readUInt32LE(4) | 1;
  const factors = [mul(keyA, CS64_FACTOR), mul(keyB, CS64_FACTOR)];
  const terms = CS64_COEFFICIENTS.map(([coefficient], index) => mul(coefficient, factors[index % 2]));
  const offsets = CS64_COEFFICIENTS.map(([, offset]) => offset);
  const words = wordsLe4Even(Buffer.concat([Buffer.from([0]), data]));
  words.forEach((word, index) => {
    let term = mul(word, index % 2 === 0 ? keyA : keyB);
    let offset = mul(rol16(word), index % 2 === 0 ? 0xef0569fb : 0xc31713db);
    if (index === 0) {
      term = add(term, mul(CS64_ADJUSTMENT0, factors[0]));
      offset = add(offset, CS64_ADJUSTMENT1);
    }
    terms.push(term);
    offsets.push(offset);
  });
  let swapAcc = 0, swapLast = 0, state = 0, acc = 0;
  for (let index = 0; index < terms.length; index += 2) {
    const x = terms[index];
    const y = terms[index + 1];
    let t = rol16(add(offsets[index], x));
    let q = mul(t, 0x76f50f34);
    swapAcc = add(swapAcc, add(mul(rol16(q), 0xc3efea97), q));
    t = rol16(add(offsets[index + 1], y));
    q = mul(t, 0x1881ce3c);
    swapLast = add(mul(rol16(q), 0x35bd1ec9), q);
    swapAcc = add(swapAcc, swapLast);
    state = add(mul(state, keyA), x);
    state = mul(rol16(state), 0xcf98b111);
    state = mul(rol16(state), 0x87085b9f);
    state = mul(rol16(state), 0x12ceb96d);
    state = mul(rol16(state), 0x257e1d83);
    acc = add(acc, state);
    t = add(mul(state, keyB), y);
    t = mul(rol16(t), 0xa27416f5);
    t = mul(rol16(t), 0xd38396ff);
    state = mul(rol16(mul(rol16(t), 0x7c932b89)), 0xbfa49f69);
    acc = add(acc, state);
  }
  return [(swapLast ^ state) >>> 0, (swapAcc ^ acc) >>> 0];
}

function generateSecMsGec(unixTimestamp = Date.now() / 1000) {
  let ticks = Number(unixTimestamp) + WIN_EPOCH;
  ticks -= ticks % 300;
  ticks *= S_TO_NS / 100;
  const strToHash = Buffer.from(`${ticks.toFixed(0)}${TRUSTED_CLIENT_TOKEN}`, 'ascii');
  const digest = sha256Digest(strToHash);
  const [w0, w1] = cs64Digest(strToHash, digest);
  const cs64 = Buffer.alloc(8);
  cs64.writeUInt32LE(w0, 0);
  cs64.writeUInt32LE(w1, 4);
  return `${cs64.toString('hex').toUpperCase()}-${digest.toString('hex').toUpperCase()}`;
}

import WebSocket from 'ws';

const VOICES = new Set([
  'vi-VN-HoaiMyNeural',
  'vi-VN-NamMinhNeural',
  'en-US-JennyNeural',
  'es-ES-ElviraNeural',
  'fr-FR-DeniseNeural',
  'de-DE-KatjaNeural',
  'it-IT-ElsaNeural',
  'pt-PT-RaquelNeural',
  'zh-CN-XiaoxiaoNeural',
  'ja-JP-NanamiNeural',
  'ko-KR-SunHiNeural',
  'ar-SA-ZariyahNeural',
  'hi-IN-SwaraNeural',
  'id-ID-GadisNeural',
  'th-TH-PremwadeeNeural',
]);
const CHROMIUM_FULL_VERSION = '143.0.3650.75';
const MAX_CHARS = 800;
let clockSkewSeconds = 0;

function connectId() {
  return crypto.randomUUID().replaceAll('-', '');
}

function muid() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function dateToString() {
  const d = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = (n) => String(n).padStart(2, '0');
  return `${days[d.getUTCDay()]} ${months[d.getUTCMonth()]} ${pad(d.getUTCDate())} ${d.getUTCFullYear()} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} GMT+0000 (Coordinated Universal Time)`;
}

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function edgeVoiceName(voice) {
  const match = voice.match(/^([a-z]{2,})-([A-Z]{2,})-(.+Neural)$/);
  if (!match) throw new Error('Unsupported voice');
  let lang = match[1];
  let region = match[2];
  let name = match[3];
  if (name.includes('-')) {
    region = `${region}-${name.slice(0, name.indexOf('-'))}`;
    name = name.slice(name.indexOf('-') + 1);
  }
  return `Microsoft Server Speech Text to Speech Voice (${lang}-${region}, ${name})`;
}

function prepareSpeechText(text) {
  let out = text.trim();
  for (const mark of [',', '.', '?', '!', '…', ';', ':']) out = out.replaceAll(` ${mark}`, mark);
  for (const mark of [',', '.', '?', '!', '…', ';', ':']) {
    let next = '';
    for (let i = 0; i < out.length; i++) {
      const ch = out[i];
      next += ch;
      const following = out[i + 1] || '';
      if (ch === mark && following && !' \n"”’\')].,?!…;:'.includes(following)) next += ' ';
    }
    out = next;
  }
  return out;
}

function rateForSpeed(speed) {
  const n = Number(speed);
  const rate = Number.isFinite(n) ? Math.min(2, Math.max(0.5, n)) : 1;
  const pct = Math.round((rate - 1) * 100);
  return `${pct >= 0 ? '+' : ''}${pct}%`;
}

function cleanText(text) {
  return [...String(text || '')].map((ch) => {
    const code = ch.codePointAt(0);
    if ((code >= 0 && code <= 8) || (code >= 11 && code <= 12) || (code >= 14 && code <= 31)) return ' ';
    return ch;
  }).join('').replace(/\s+/g, ' ').trim();
}

function splitSpeech(text) {
  if (text.length <= MAX_CHARS) return [text];
  const parts = [];
  let rest = text;
  while (rest.length > MAX_CHARS) {
    let cut = Math.max(rest.lastIndexOf('. ', MAX_CHARS), rest.lastIndexOf('? ', MAX_CHARS), rest.lastIndexOf('! ', MAX_CHARS), rest.lastIndexOf(' ', MAX_CHARS));
    if (cut < 40) cut = MAX_CHARS;
    parts.push(rest.slice(0, cut + 1).trim());
    rest = rest.slice(cut + 1).trim();
  }
  if (rest) parts.push(rest);
  return parts.filter(Boolean);
}

async function adjustClockSkew() {
  const res = await fetch(`https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/voices/list?trustedclienttoken=${TRUSTED_CLIENT_TOKEN}`, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0',
    },
  });
  const serverDate = Date.parse(res.headers.get('date') || '');
  if (!Number.isFinite(serverDate)) return;
  clockSkewSeconds += serverDate / 1000 - Date.now() / 1000;
}

function synthesizeOnce(text, voice, rate) {
  return new Promise((resolve, reject) => {
    const url = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}&ConnectionId=${connectId()}&Sec-MS-GEC=${generateSecMsGec(Date.now() / 1000 + clockSkewSeconds)}&Sec-MS-GEC-Version=2-${CHROMIUM_FULL_VERSION}`;
    const ws = new WebSocket(url, {
      perMessageDeflate: true,
      headers: {
        Pragma: 'no-cache',
        'Cache-Control': 'no-cache',
        Origin: 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0',
        'Accept-Encoding': 'gzip, deflate, br, zstd',
        'Accept-Language': 'en-US,en;q=0.9',
        Cookie: `muid=${muid()};`,
      },
    });
    const chunks = [];
    let settled = false;
    const finish = (err, audio) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { ws.close(); } catch {}
      if (err) reject(err);
      else resolve(audio);
    };
    const timer = setTimeout(() => finish(new Error('Vietnamese voice timed out')), 15000);
    ws.on('open', () => {
      const ts = dateToString();
      ws.send(`X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"true","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n`);
      const xmlLang = voice.split('-').slice(0, 2).join('-') || 'en-US';
      const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${xmlLang}'><voice name='${edgeVoiceName(voice)}'><prosody pitch='+0Hz' rate='${rate}' volume='+0%'>${escapeXml(text)}</prosody></voice></speak>`;
      ws.send(`X-RequestId:${connectId()}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts}Z\r\nPath:ssml\r\n\r\n${ssml}`);
    });
    ws.on('message', (data, isBinary) => {
      if (!isBinary) {
        if (data.toString().includes('Path:turn.end')) {
          const audio = Buffer.concat(chunks);
          if (!audio.length) finish(new Error('Vietnamese voice returned no audio'));
          else finish(null, audio);
        }
        return;
      }
      const buf = Buffer.from(data);
      if (buf.length < 2) return;
      const headerLen = buf.readUInt16BE(0);
      if (headerLen + 2 > buf.length) return;
      const header = buf.subarray(2, headerLen).toString();
      if (!header.includes('Path:audio')) return;
      const audio = buf.subarray(headerLen + 2);
      if (audio.length) chunks.push(audio);
    });
    ws.on('unexpected-response', (_req, res) => {
      const err = new Error(`Vietnamese voice handshake failed (${res.statusCode})`);
      err.statusCode = res.statusCode;
      finish(err);
    });
    ws.on('error', (err) => finish(err));
    ws.on('close', () => {
      if (!settled) finish(new Error('Vietnamese voice connection closed'));
    });
  });
}

async function synthesize(text, voice, rate) {
  try {
    return await synthesizeOnce(text, voice, rate);
  } catch (err) {
    if (err && err.statusCode === 403) {
      await adjustClockSkew();
      return synthesizeOnce(text, voice, rate);
    }
    await new Promise((r) => setTimeout(r, 250));
    return synthesizeOnce(text, voice, rate);
  }
}

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (req.method !== 'POST') return Response.json({ error: 'Use POST' }, { status: 405 });
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Send JSON with text' }, { status: 400 });
  }
  const text = cleanText(body && body.text);
  const voice = VOICES.has(body && body.voice) ? body.voice : 'vi-VN-HoaiMyNeural';
  if (!text) return Response.json({ error: 'Nothing to speak' }, { status: 400 });
  if (text.length > 2400) return Response.json({ error: 'Text is too long' }, { status: 400 });
  const rate = rateForSpeed(body && body.rate);
  try {
    const parts = [];
    for (const piece of splitSpeech(prepareSpeechText(text))) {
      parts.push(await synthesize(piece, voice, rate));
    }
    const audio = Buffer.concat(parts);
    return new Response(audio, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return Response.json({ error: err && err.message ? err.message : 'Vietnamese voice failed' }, { status: 502 });
  }
};
