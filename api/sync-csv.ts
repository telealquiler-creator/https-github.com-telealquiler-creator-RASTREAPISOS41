import dns from 'node:dns/promises';
import net from 'node:net';
import zlib from 'node:zlib';
import type { IncomingMessage, ServerResponse } from 'node:http';

const MAX_REDIRECTS = 5;
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB safety ceiling
const FETCH_TIMEOUT_MS = 12_000;

interface ServerlessReq extends IncomingMessage {
  method?: string;
  body?: unknown;
}

interface ServerlessRes extends ServerResponse {
  status?: (code: number) => ServerlessRes;
  json?: (payload: unknown) => void;
}

function sendJson(res: ServerlessRes, statusCode: number, payload: unknown): void {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const next = res.status(statusCode);
    if (typeof next.json === 'function') {
      next.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((n) => Number(n));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateOrReservedIpv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === '::' || normalized === '::1') return true;
  if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
  if (
    normalized.startsWith('fe8') ||
    normalized.startsWith('fe9') ||
    normalized.startsWith('fea') ||
    normalized.startsWith('feb')
  ) {
    return true;
  }
  if (normalized.startsWith('::ffff:')) {
    const v4 = normalized.slice(7);
    if (net.isIPv4(v4)) return isPrivateOrReservedIpv4(v4);
  }
  return false;
}

function isBlockedIp(ip: string): boolean {
  const ipVersion = net.isIP(ip);
  if (ipVersion === 4) return isPrivateOrReservedIpv4(ip);
  if (ipVersion === 6) return isPrivateOrReservedIpv6(ip);
  return true;
}

async function assertSafePublicHttpsUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('La URL no tiene un formato válido.');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Por seguridad, solo se permiten enlaces HTTPS.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('No se permiten credenciales incrustadas en la URL.');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    throw new Error('El destino indicado no está permitido.');
  }

  if (net.isIP(host)) {
    if (isBlockedIp(host)) {
      throw new Error('No se permiten direcciones IP privadas o locales.');
    }
    return parsed;
  }

  const records = await dns.lookup(host, { all: true, verbatim: true });
  if (!records.length) {
    throw new Error('No se pudo resolver el dominio indicado.');
  }
  for (const record of records) {
    if (isBlockedIp(record.address)) {
      throw new Error('El dominio apunta a una dirección no permitida.');
    }
  }
  return parsed;
}

function normalizeGoogleCsvUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const pubMatch = trimmed.match(
    /^https:\/\/docs\.google\.com\/spreadsheets\/d\/e\/([A-Za-z0-9_-]+)\/pub(?:html)?(.*)$/
  );
  if (pubMatch) {
    const gidMatch = (pubMatch[2] || '').match(/[?&#]gid=(\d+)/);
    const gidPart = gidMatch ? `&gid=${gidMatch[1]}` : '';
    return `https://docs.google.com/spreadsheets/d/e/${pubMatch[1]}/pub?output=csv${gidPart}`;
  }

  const sheetMatch = trimmed.match(
    /^https:\/\/docs\.google\.com\/spreadsheets\/d\/([A-Za-z0-9_-]+)(?:\/[^?#]*)?(.*)$/
  );
  if (sheetMatch) {
    const gidMatch = (sheetMatch[2] || '').match(/[?&#]gid=(\d+)/);
    const gidPart = gidMatch ? `&gid=${gidMatch[1]}` : '';
    return `https://docs.google.com/spreadsheets/d/${sheetMatch[1]}/export?format=csv${gidPart}`;
  }

  const driveMatch = trimmed.match(
    /^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)(?:\/.*)?$/
  );
  if (driveMatch) {
    return `https://drive.google.com/uc?export=download&id=${driveMatch[1]}`;
  }

  return trimmed;
}

function getGoogleSheetXlsxUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  const sheetMatch = trimmed.match(
    /^https:\/\/docs\.google\.com\/spreadsheets\/d\/([A-Za-z0-9_-]+)(?:\/[^?#]*)?(.*)$/
  );
  if (!sheetMatch || trimmed.includes('/d/e/')) return null;
  return `https://docs.google.com/spreadsheets/d/${sheetMatch[1]}/export?format=xlsx`;
}

function unescapeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function readZipTextEntries(
  zipBuf: Buffer,
  wantedNames: Set<string>
): Map<string, string> {
  const out = new Map<string, string>();
  let eocdOffset = -1;
  const minOffset = Math.max(0, zipBuf.length - 65558);
  for (let i = zipBuf.length - 22; i >= minOffset; i -= 1) {
    if (zipBuf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) return out;

  const cdOffset = zipBuf.readUInt32LE(eocdOffset + 16);
  const cdEntries = zipBuf.readUInt16LE(eocdOffset + 10);
  let pos = cdOffset;

  for (let i = 0; i < cdEntries && pos + 46 <= zipBuf.length; i += 1) {
    if (zipBuf.readUInt32LE(pos) !== 0x02014b50) break;
    const method = zipBuf.readUInt16LE(pos + 10);
    const compSize = zipBuf.readUInt32LE(pos + 20);
    const nameLen = zipBuf.readUInt16LE(pos + 28);
    const extraLen = zipBuf.readUInt16LE(pos + 30);
    const commentLen = zipBuf.readUInt16LE(pos + 32);
    const localHeaderOffset = zipBuf.readUInt32LE(pos + 42);
    const entryName = zipBuf.subarray(pos + 46, pos + 46 + nameLen).toString('utf8');
    pos += 46 + nameLen + extraLen + commentLen;

    if (!wantedNames.has(entryName) || localHeaderOffset + 30 > zipBuf.length) continue;
    if (zipBuf.readUInt32LE(localHeaderOffset) !== 0x04034b50) continue;

    const localNameLen = zipBuf.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = zipBuf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const compressed = zipBuf.subarray(dataStart, dataStart + compSize);

    let uncompressed: Buffer;
    if (method === 0) {
      uncompressed = compressed;
    } else if (method === 8) {
      uncompressed = zlib.inflateRawSync(compressed);
    } else {
      continue;
    }
    out.set(entryName, uncompressed.toString('utf8'));
  }

  return out;
}

async function fetchGoogleSheetRowHyperlinks(
  xlsxUrl: string
): Promise<Record<string, string>> {
  let currentUrl = await assertSafePublicHttpsUrl(xlsxUrl);
  let buf: Buffer | null = null;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    let upstream: Response;
    try {
      upstream = await fetch(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: { 'User-Agent': 'RastreaPisos-CSV-Sync/1.0' },
      });
    } finally {
      clearTimeout(timer);
    }

    if (upstream.status >= 300 && upstream.status < 400) {
      const location = upstream.headers.get('location');
      if (!location || hop === MAX_REDIRECTS) return {};
      currentUrl = await assertSafePublicHttpsUrl(new URL(location, currentUrl).toString());
      continue;
    }

    if (!upstream.ok) return {};
    const arrayBuf = await upstream.arrayBuffer();
    if (arrayBuf.byteLength > MAX_BYTES) return {};
    buf = Buffer.from(arrayBuf);
    break;
  }

  if (!buf) return {};

  const entries = readZipTextEntries(
    buf,
    new Set(['xl/worksheets/sheet1.xml', 'xl/worksheets/_rels/sheet1.xml.rels'])
  );
  const relsXml = entries.get('xl/worksheets/_rels/sheet1.xml.rels');
  const sheetXml = entries.get('xl/worksheets/sheet1.xml');
  if (!relsXml || !sheetXml) return {};

  const relMap = new Map<string, string>();
  const relRegex = /<Relationship\b([^>]+)>/g;
  let relMatch: RegExpExecArray | null;
  while ((relMatch = relRegex.exec(relsXml)) !== null) {
    const attrs = relMatch[1];
    const idMatch = attrs.match(/\bId="([^"]+)"/);
    const targetMatch = attrs.match(/\bTarget="([^"]+)"/);
    if (idMatch && targetMatch) {
      const target = unescapeXmlEntities(targetMatch[1]).trim();
      if (/^https?:\/\//i.test(target)) relMap.set(idMatch[1], target);
    }
  }

  const rowHyperlinks: Record<string, string> = {};
  const fallbackHyperlinks: Record<string, string> = {};
  const linkRegex = /<hyperlink\b([^>]+)>/g;
  let linkMatch: RegExpExecArray | null;
  while ((linkMatch = linkRegex.exec(sheetXml)) !== null) {
    const attrs = linkMatch[1];
    const refMatch = attrs.match(/\bref="([A-Z]+)(\d+)"/);
    const ridMatch = attrs.match(/\br:id="([^"]+)"/);
    if (!refMatch || !ridMatch) continue;
    const url = relMap.get(ridMatch[1]);
    if (!url) continue;
    const col = refMatch[1];
    const rowNum = refMatch[2];
    if (col === 'C') {
      rowHyperlinks[rowNum] = url;
    } else if (!/wa\.me|whatsapp\.com/i.test(url) && !fallbackHyperlinks[rowNum]) {
      fallbackHyperlinks[rowNum] = url;
    }
  }

  for (const [rowNum, url] of Object.entries(fallbackHyperlinks)) {
    if (!rowHyperlinks[rowNum]) rowHyperlinks[rowNum] = url;
  }

  return rowHyperlinks;
}

async function fetchCsvWithSafeRedirects(startUrl: string): Promise<{
  csv: string;
  resolvedUrl: string;
  bytes: number;
}> {
  let currentUrl = await assertSafePublicHttpsUrl(startUrl);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    let upstream: Response;
    try {
      upstream = await fetch(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          Accept: 'text/csv, text/plain, */*;q=0.5',
          'User-Agent': 'RastreaPisos-CSV-Sync/1.0',
          'Cache-Control': 'no-cache',
        },
      });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw new Error('Tiempo de espera agotado al leer la URL de origen.');
      }
      throw new Error('No se pudo conectar con la URL del listado.');
    } finally {
      clearTimeout(timer);
    }

    if (upstream.status >= 300 && upstream.status < 400) {
      const location = upstream.headers.get('location');
      if (!location || hop === MAX_REDIRECTS) {
        throw new Error('Demasiadas redirecciones al leer el archivo CSV.');
      }
      currentUrl = await assertSafePublicHttpsUrl(new URL(location, currentUrl).toString());
      continue;
    }

    if (!upstream.ok) {
      throw new Error(`El servidor remoto respondió con error ${upstream.status}.`);
    }

    const arrayBuf = await upstream.arrayBuffer();
    if (arrayBuf.byteLength > MAX_BYTES) {
      throw new Error('El archivo CSV supera el tamaño máximo permitido.');
    }
    const csv = Buffer.from(arrayBuf).toString('utf8');
    return {
      csv,
      resolvedUrl: currentUrl.toString(),
      bytes: arrayBuf.byteLength,
    };
  }

  throw new Error('No se pudo completar la descarga del archivo CSV.');
}

async function readBodyUrl(req: ServerlessReq): Promise<string> {
  if (req.body && typeof req.body === 'object') {
    const raw = (req.body as { url?: unknown }).url;
    return typeof raw === 'string' ? raw.trim() : '';
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      const parsed = JSON.parse(req.body) as { url?: unknown };
      return typeof parsed.url === 'string' ? parsed.url.trim() : '';
    } catch {
      return '';
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk: Buffer) => {
      raw += chunk.toString('utf8');
      if (raw.length > 8192) req.destroy();
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(raw) as { url?: unknown };
        resolve(typeof parsed.url === 'string' ? parsed.url.trim() : '');
      } catch {
        resolve('');
      }
    });
    req.on('error', () => resolve(''));
  });
}

export default async function handler(req: ServerlessReq, res: ServerlessRes): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { ok: false, error: 'Método no permitido.' });
    return;
  }

  const rawUrl = await readBodyUrl(req);
  if (!rawUrl || rawUrl.length > 2048) {
    sendJson(res, 400, {
      ok: false,
      error: 'Introduce una URL HTTPS válida para el listado CSV.',
    });
    return;
  }

  try {
    const normalizedUrl = normalizeGoogleCsvUrl(rawUrl);
    const xlsxUrl = getGoogleSheetXlsxUrl(rawUrl);
    const [result, rowHyperlinks] = await Promise.all([
      fetchCsvWithSafeRedirects(normalizedUrl),
      xlsxUrl ? fetchGoogleSheetRowHyperlinks(xlsxUrl).catch(() => ({})) : Promise.resolve({}),
    ]);
    res.setHeader('Cache-Control', 'no-store');
    sendJson(res, 200, {
      ok: true,
      csv: result.csv,
      rowHyperlinks,
      resolvedUrl: result.resolvedUrl,
      bytes: result.bytes,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'No se pudo descargar el listado desde la URL indicada.';
    sendJson(res, 400, { ok: false, error: message });
  }
}
