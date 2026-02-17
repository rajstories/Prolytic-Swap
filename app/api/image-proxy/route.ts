import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const urlParam = searchParams.get('url');

  if (!urlParam) {
    return NextResponse.json({ error: 'Missing url query parameter.' }, { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(urlParam);
  } catch {
    return NextResponse.json({ error: 'Invalid image URL.' }, { status: 400 });
  }

  if (target.protocol !== 'http:' && target.protocol !== 'https:') {
    return NextResponse.json({ error: 'Only http/https image URLs are allowed.' }, { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(target.toString(), { cache: 'no-store' });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch upstream image.' }, { status: 502 });
  }

  if (!upstream.ok) {
    return NextResponse.json(
      { error: `Upstream image fetch failed with status ${upstream.status}.` },
      { status: 502 }
    );
  }

  const contentType = upstream.headers.get('content-type') || 'image/jpeg';
  const bytes = await upstream.arrayBuffer();

  return new NextResponse(bytes, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
      'Access-Control-Allow-Origin': '*'
    }
  });
}
