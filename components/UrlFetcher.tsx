'use client';

import Image from 'next/image';
import { useState } from 'react';

export type VideoMetadata = {
  videoId: string;
  title: string;
  description: string;
  channelTitle: string;
  thumbnails: Array<{ url: string; width: number; height: number }>;
  bestThumbnailUrl: string;
};

type UrlFetcherProps = {
  onFetched: (metadata: VideoMetadata) => void;
  onLoadingChange?: (loading: boolean) => void;
};

function Spinner() {
  return <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />;
}

export default function UrlFetcher({ onFetched, onLoadingChange }: UrlFetcherProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<VideoMetadata | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    onLoadingChange?.(true);

    try {
      const response = await fetch('/api/youtube/metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });

      const payload = (await response.json()) as VideoMetadata & { error?: string };

      if (!response.ok) {
        setMetadata(null);
        setError(payload.error ?? 'Failed to fetch metadata.');
        return;
      }

      setMetadata(payload);
      onFetched(payload);
    } catch {
      setMetadata(null);
      setError('Network error while fetching metadata.');
    } finally {
      setLoading(false);
      onLoadingChange?.(false);
    }
  };

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h1 className="text-base font-semibold text-[#0F172A]">Fetch YouTube Video</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Paste a YouTube URL (`watch`, `youtu.be`, `shorts`, or `live`) to load metadata and start editing.
        </p>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="w-full">
          <input
            type="url"
            required
            placeholder="https://www.youtube.com/watch?v=VIDEOID"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="h-11 w-full rounded-[10px] border border-[#E2E8F0] px-3 text-sm text-[#0F172A] outline-none transition focus:border-[#2563EB]"
          />
          <p className="mt-2 text-xs text-[#94A3B8]">Example: https://youtu.be/dQw4w9WgXcQ</p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 min-w-32 items-center justify-center gap-2 rounded-[10px] bg-[#2563EB] px-4 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-[#94A3B8]"
        >
          {loading ? (
            <>
              <Spinner />
              Fetching
            </>
          ) : (
            'Fetch'
          )}
        </button>
      </form>

      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

      {metadata ? (
        <article className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="grid gap-4 md:grid-cols-[220px_1fr]">
            <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
              <Image
                src={metadata.bestThumbnailUrl}
                alt={metadata.title}
                width={220}
                height={124}
                className="h-auto w-full"
                unoptimized
              />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">{metadata.title}</h2>
              <p className="mt-1 text-sm text-[#475569]">{metadata.channelTitle}</p>
              <details className="mt-2 text-sm">
                <summary className="cursor-pointer text-[#475569]">Description</summary>
                <p className="mt-2 whitespace-pre-wrap text-[#475569]">{metadata.description || 'No description available.'}</p>
              </details>
            </div>
          </div>
        </article>
      ) : null}
    </section>
  );
}
