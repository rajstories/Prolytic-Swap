export type ThumbnailItem = {
  url: string;
  width: number;
  height: number;
};

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

export function extractVideoId(url: string): string | null {
  let parsed: URL;

  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }

  const hostname = parsed.hostname.replace(/^www\./, '').toLowerCase();
  const pathname = parsed.pathname;

  let candidate: string | null = null;

  if (hostname === 'youtu.be') {
    candidate = pathname.split('/').filter(Boolean)[0] ?? null;
  }

  if (hostname === 'youtube.com' || hostname === 'm.youtube.com') {
    if (pathname === '/watch') {
      candidate = parsed.searchParams.get('v');
    }

    const match = pathname.match(/^\/(shorts|live)\/([^/?#]+)/);
    if (match?.[2]) {
      candidate = match[2];
    }
  }

  if (!candidate) {
    return null;
  }

  const normalized = candidate.trim();
  return YOUTUBE_ID_REGEX.test(normalized) ? normalized : null;
}

export function chooseBestThumbnail(thumbnails: ThumbnailItem[]): string {
  if (!thumbnails.length) {
    return '';
  }

  const best = thumbnails.reduce((bestSoFar, current) => {
    const bestArea = bestSoFar.width * bestSoFar.height;
    const currentArea = current.width * current.height;

    if (currentArea > bestArea) {
      return current;
    }

    return bestSoFar;
  });

  return best.url;
}
