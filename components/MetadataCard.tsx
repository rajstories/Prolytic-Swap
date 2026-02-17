import Image from 'next/image';
import type { VideoMetadata } from '@/components/UrlFetcher';

type MetadataCardProps = {
  metadata: VideoMetadata | null;
  loading: boolean;
};

function MetadataSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-44 w-full animate-pulse rounded-xl bg-[#E2E8F0]" />
      <div className="h-5 w-4/5 animate-pulse rounded bg-[#E2E8F0]" />
      <div className="h-4 w-1/2 animate-pulse rounded bg-[#E2E8F0]" />
      <div className="h-20 w-full animate-pulse rounded-xl bg-[#F1F5F9]" />
    </div>
  );
}

export default function MetadataCard({ metadata, loading }: MetadataCardProps) {
  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[#0F172A]">Video Metadata</h2>
        <p className="mt-1 text-sm text-[#475569]">Preview the fetched title, channel, and source thumbnail.</p>
      </div>

      {loading ? <MetadataSkeleton /> : null}

      {!loading && metadata ? (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
            <Image
              src={metadata.bestThumbnailUrl}
              alt={metadata.title}
              width={640}
              height={360}
              className="h-auto w-full"
              unoptimized
            />
          </div>

          <div>
            <h3 className="text-sm font-semibold leading-5 text-[#0F172A]">{metadata.title}</h3>
            <p className="mt-1 text-sm text-[#475569]">{metadata.channelTitle}</p>
          </div>

          <details className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm">
            <summary className="cursor-pointer select-none font-medium text-[#0F172A]">Description</summary>
            <p className="mt-2 whitespace-pre-wrap text-[#475569]">{metadata.description || 'No description available.'}</p>
          </details>
        </div>
      ) : null}

      {!loading && !metadata ? (
        <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-8 text-center">
          <p className="text-sm font-medium text-[#0F172A]">No metadata yet</p>
          <p className="mt-1 text-sm text-[#94A3B8]">Fetch a valid YouTube URL to populate this panel.</p>
        </div>
      ) : null}
    </section>
  );
}
