import { type NextRequest, NextResponse } from 'next/server';

const ALLOWED_HOSTS = new Set(['hstorage.xyz', 'userfiles.net']);

function normalizeUrl(src: string): string {
  // Upgrade HTTP to HTTPS
  return src.replace(/^http:\/\//i, 'https://');
}

function isAllowed(hostname: string): boolean {
  // Allow exact match or any subdomain
  if (ALLOWED_HOSTS.has(hostname)) return true;
  for (const h of ALLOWED_HOSTS) {
    if (hostname.endsWith('.' + h)) return true;
  }
  return false;
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Range, Content-Type',
  'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges',
};

export async function GET(req: NextRequest) {
  const src = req.nextUrl.searchParams.get('src');
  if (!src) return new NextResponse('Missing src', { status: 400 });

  let parsed: URL;
  try { parsed = new URL(normalizeUrl(src)); } catch {
    return new NextResponse('Invalid URL', { status: 400 });
  }

  if (!isAllowed(parsed.hostname)) {
    return new NextResponse('Host not allowed', { status: 403 });
  }

  const range = req.headers.get('range');

  let upstream: Response;
  try {
    upstream = await fetch(parsed.href, {
      headers: {
        'Referer': 'https://watchhentai.net/',
        'Origin': 'https://watchhentai.net',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        ...(range ? { Range: range } : {}),
      },
    });
  } catch (e) {
    return new NextResponse(`Fetch failed: ${e}`, { status: 502 });
  }

  if (!upstream.ok && upstream.status !== 206) {
    return new NextResponse(`Upstream error: ${upstream.status}`, { status: upstream.status });
  }

  const headers = new Headers(CORS_HEADERS);
  for (const h of ['content-type', 'content-length', 'content-range', 'accept-ranges']) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }

  return new NextResponse(upstream.body, { status: upstream.status, headers });
}

export async function HEAD(req: NextRequest) {
  const src = req.nextUrl.searchParams.get('src');
  if (!src) return new NextResponse(null, { status: 400 });

  let parsed: URL;
  try { parsed = new URL(normalizeUrl(src)); } catch {
    return new NextResponse(null, { status: 400 });
  }
  if (!isAllowed(parsed.hostname)) return new NextResponse(null, { status: 403 });

  let upstream: Response;
  try {
    upstream = await fetch(parsed.href, {
      method: 'HEAD',
      headers: {
        'Referer': 'https://watchhentai.net/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }

  const headers = new Headers(CORS_HEADERS);
  for (const h of ['content-type', 'content-length', 'accept-ranges']) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }

  return new NextResponse(null, { status: upstream.status, headers });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
