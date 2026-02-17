'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import MetadataCard from '@/components/MetadataCard';
import TopNav from '@/components/TopNav';
import UrlFetcher, { type VideoMetadata } from '@/components/UrlFetcher';
import type { TextLayer } from '@/components/ThumbnailEditor';
import VariantStrip, { type VariantPreset } from '@/components/VariantStrip';

const ThumbnailEditor = dynamic(() => import('@/components/ThumbnailEditor'), {
  ssr: false,
  loading: () => (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-[#0F172A]">Thumbnail Editor</h2>
      <p className="mt-1 text-sm text-[#475569]">Loading editor...</p>
      <div className="mt-4 h-64 animate-pulse rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]" />
    </section>
  )
});

function createDefaultLayer(): TextLayer {
  return {
    id: Math.random().toString(36).slice(2, 9),
    text: 'YOUR HEADLINE',
    x: 72,
    y: 80,
    fontSize: 84,
    bold: true,
    fill: '#ffffff',
    stroke: true,
    shadow: true
  };
}

export default function HomePage() {
  const [videoMeta, setVideoMeta] = useState<VideoMetadata | null>(null);
  const [layers, setLayers] = useState<TextLayer[]>([]);
  const [variants, setVariants] = useState<VariantPreset[]>([]);
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFetched = (meta: VideoMetadata) => {
    setVideoMeta(meta);
    setLayers([createDefaultLayer()]);
    setVariants([]);
    setActiveVariantId(null);
  };

  const handleLayersChange = (nextLayers: TextLayer[]) => {
    setLayers(nextLayers.slice(0, 3));
    setActiveVariantId(null);
  };

  const handleSelectVariant = (variant: VariantPreset) => {
    setLayers(variant.layers.map((layer) => ({ ...layer })));
    setActiveVariantId(variant.id);
  };

  return (
    <div className="min-h-screen bg-white">
      <TopNav />

      <main className="mx-auto w-full max-w-[1200px] space-y-8 px-4 py-8 md:px-8 md:py-10">
        <UrlFetcher onFetched={handleFetched} onLoadingChange={setLoading} />

        {videoMeta ? (
          <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
            <MetadataCard metadata={videoMeta} loading={loading} />

            <div className="space-y-5">
              <ThumbnailEditor
                bestThumbnailUrl={videoMeta.bestThumbnailUrl}
                layers={layers}
                onLayersChange={handleLayersChange}
              />

              <VariantStrip
                currentLayers={layers}
                variants={variants}
                activeVariantId={activeVariantId}
                backgroundUrl={videoMeta.bestThumbnailUrl}
                onGenerateVariants={setVariants}
                onSelectVariant={handleSelectVariant}
              />
            </div>
          </div>
        ) : (
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-[#0F172A]">Editor</h2>
            <p className="mt-1 text-sm text-[#475569]">Fetch a YouTube URL above to load metadata and start editing.</p>
            <div className="mt-4 rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-10 text-center">
              <p className="text-sm font-medium text-[#0F172A]">No video loaded</p>
              <p className="mt-1 text-sm text-[#94A3B8]">After fetch, metadata, editor, and variants appear here.</p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
