import { NextResponse } from 'next/server';
import { chooseBestThumbnail, extractVideoId, type ThumbnailItem } from '@/lib/youtube';

type YouTubeVideoResponse = {
  items?: Array<{
    snippet?: {
      title?: string;
      description?: string;
      channelTitle?: string;
      thumbnails?: Record<
        string,
        {
          url?: string;
          width?: number;
          height?: number;
        }
      >;
    };
  }>;
  error?: {
    errors?: Array<{
      reason?: string;
      message?: string;
    }>;
    message?: string;
  };
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { url?: string } | null;
  const url = body?.url?.trim();

  if (!url) {
    return NextResponse.json({ error: 'URL is required.' }, { status: 400 });
  }

  const videoId = extractVideoId(url);
  if (!videoId) {
    return NextResponse.json({ error: 'Invalid YouTube URL.' }, { status: 400 });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Server is missing YOUTUBE_API_KEY.' }, { status: 502 });
  }

  const endpoint = new URL('https://www.googleapis.com/youtube/v3/videos');
  endpoint.searchParams.set('part', 'snippet');
  endpoint.searchParams.set('id', videoId);
  endpoint.searchParams.set('key', apiKey);

  let ytResponse: Response;
  let ytData: YouTubeVideoResponse;

  try {
    ytResponse = await fetch(endpoint, { cache: 'no-store' });
    ytData = (await ytResponse.json()) as YouTubeVideoResponse;
  } catch {
    return NextResponse.json(
      { error: 'Failed to reach YouTube API. Please try again.' },
      { status: 502 }
    );
  }

  if (!ytResponse.ok || ytData.error) {
    const message =
      ytData.error?.errors?.[0]?.message ||
      ytData.error?.message ||
      'YouTube API returned an error while fetching metadata.';
    return NextResponse.json(
      { error: `YouTube API error: ${message}` },
      { status: 502 }
    );
  }

  const snippet = ytData.items?.[0]?.snippet;
  if (!snippet) {
    return NextResponse.json(
      { error: 'YouTube API error: No video metadata found for this URL.' },
      { status: 502 }
    );
  }

  const thumbnails: ThumbnailItem[] = Object.values(snippet.thumbnails ?? {})
    .filter((thumb) => Boolean(thumb.url))
    .map((thumb) => ({
      url: thumb.url as string,
      width: thumb.width ?? 0,
      height: thumb.height ?? 0
    }));

  const bestThumbnailUrl = chooseBestThumbnail(thumbnails);

  return NextResponse.json({
    videoId,
    title: snippet.title ?? '',
    description: snippet.description ?? '',
    channelTitle: snippet.channelTitle ?? '',
    thumbnails,
    bestThumbnailUrl
  });
}
