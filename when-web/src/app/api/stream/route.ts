import { type NextRequest, NextResponse } from 'next/server';

const ALLOWED_HOST = 'hstorage.xyz';

export async function GET(req: NextRequest) {
  const src = req.nextUrl.searchParams.get('src');

  if (!src) {
    return new NextResponse('Missing src', { status: 400 });
  }

  // Only proxy from allowed host (prevent SSRF)
  let parsed: URL;
  try {
    parsed = new URL(src);
  } catch {
    return new NextResponse('Invalid URL', { status: 400 });
  }

  if (parsed.hostname !== ALLOWED_HOST) {
    return new NextResponse('Host not allowed', { status: 403 });
  }

  // Forward Range header for seeking support
  const range = req.headers.get('range');

  const upstream = await fetch(src, {
    headers: {
      'Referer': 'https://watchhentai.net/',
      'Origin': 'https://watchhentai.net',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      ...(range ? { Range: range } : {}),
    },
  });

  if (!upstream.ok && upstream.status !== 206) {
    return new NextResponse(`Upstream error: ${upstream.status}`, { status: upstream.status });
  }

  const headers = new Headers();
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Range, Content-Type');
  headers.set('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');

  // Forward relevant headers from upstream
  for (const h of ['content-type', 'content-length', 'content-range', 'accept-ranges']) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers,
  });
}

export async function HEAD(req: NextRequest) {
  const src = req.nextUrl.searchParams.get('src');
  if (!src) return new NextResponse(null, { status: 400 });

  let parsed: URL;
  try { parsed = new URL(src); } catch { return new NextResponse(null, { status: 400 }); }
  if (parsed.hostname !== ALLOWED_HOST) return new NextResponse(null, { status: 403 });

  const upstream = await fetch(src, {
    method: 'HEAD',
    headers: {
      'Referer': 'https://watchhentai.net/',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
  });

  const headers = new Headers();
  headers.set('Access-Control-Allow-Origin', '*');
  for (const h of ['content-type', 'content-length', 'accept-ranges']) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }

  return new NextResponse(null, { status: upstream.status, headers });
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Range, Content-Type',
    },
  });
}
