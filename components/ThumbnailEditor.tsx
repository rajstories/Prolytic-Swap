'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Image as KonvaImage, Layer, Stage, Text } from 'react-konva';
import type Konva from 'konva';

export type TextLayer = {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  bold: boolean;
  fill: string;
  stroke: boolean;
  shadow: boolean;
};

type ThumbnailEditorProps = {
  bestThumbnailUrl?: string;
  imageUrl?: string;
  layers: TextLayer[];
  onLayersChange: (layers: TextLayer[]) => void;
};

const BASE_WIDTH = 1280;
const BASE_HEIGHT = 720;
const MAX_LAYERS = 3;

function createLayer(partial?: Partial<TextLayer>): TextLayer {
  return {
    id: Math.random().toString(36).slice(2, 9),
    text: 'YOUR TEXT',
    x: 72,
    y: 80,
    fontSize: 84,
    bold: true,
    fill: '#ffffff',
    stroke: true,
    shadow: true,
    ...partial
  };
}

export default function ThumbnailEditor({ bestThumbnailUrl, imageUrl, layers, onLayersChange }: ThumbnailEditorProps) {
  const sourceUrl = bestThumbnailUrl ?? imageUrl ?? '';
  const stageRef = useRef<Konva.Stage>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);
  const [resolvedImageUrl, setResolvedImageUrl] = useState<string>('');
  const [forceProxy, setForceProxy] = useState(false);

  useEffect(() => {
    setForceProxy(false);
  }, [sourceUrl]);
  const [containerWidth, setContainerWidth] = useState(0);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  useEffect(() => {
    if (!sourceUrl) {
      setBgImage(null);
      setResolvedImageUrl('');
      setForceProxy(false);
      return;
    }

    const proxiedUrl = `/api/image-proxy?url=${encodeURIComponent(sourceUrl)}`;

    const loadImage = (url: string, allowProxyFallback: boolean) => {
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.src = url;
      img.onload = () => {
        setBgImage(img);
        setResolvedImageUrl(url);
      };
      img.onerror = () => {
        if (allowProxyFallback) {
          loadImage(proxiedUrl, false);
          return;
        }
        setBgImage(null);
        setResolvedImageUrl('');
      };
    };

    if (forceProxy) {
      loadImage(proxiedUrl, false);
      return;
    }

    loadImage(sourceUrl, true);
  }, [sourceUrl, forceProxy]);

  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      setContainerWidth(width);
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (layers.length === 0) {
      setSelectedLayerId(null);
      return;
    }

    const exists = layers.some((layer) => layer.id === selectedLayerId);
    if (!selectedLayerId || !exists) {
      setSelectedLayerId(layers[0].id);
    }
  }, [layers, selectedLayerId]);

  const scale = useMemo(() => {
    if (!containerWidth) return 1;
    return Math.min(containerWidth / BASE_WIDTH, 1);
  }, [containerWidth]);

  const stageWidth = Math.round(BASE_WIDTH * scale);
  const stageHeight = Math.round(BASE_HEIGHT * scale);

  const selectedLayer = layers.find((layer) => layer.id === selectedLayerId) ?? null;

  const updateLayer = (id: string, patch: Partial<TextLayer>) => {
    onLayersChange(layers.map((layer) => (layer.id === id ? { ...layer, ...patch } : layer)));
  };

  const addLayer = () => {
    if (layers.length >= MAX_LAYERS) return;

    const layer = createLayer({
      text: `TEXT ${layers.length + 1}`,
      x: 80,
      y: 80 + layers.length * 180
    });

    onLayersChange([...layers, layer]);
    setSelectedLayerId(layer.id);
  };

  const downloadPng = () => {
    const stage = stageRef.current;
    if (!stage) return;

    try {
      const dataUrl = stage.toDataURL({ pixelRatio: 2 });
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = 'prolytic-swap-thumbnail.png';
      link.click();
    } catch {
      if (!resolvedImageUrl.startsWith('/api/image-proxy')) {
        setForceProxy(true);
      }
    }
  };

  return (
    <section className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-base font-semibold text-[#0F172A]">Thumbnail Editor</h2>
        <p className="mt-1 text-sm text-[#475569]">Drag up to 3 text layers and export a high-quality PNG.</p>
        {resolvedImageUrl.startsWith('/api/image-proxy') ? (
          <p className="mt-1 text-xs text-[#94A3B8]">Using proxied background image for reliable export.</p>
        ) : null}
      </div>

      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
        <div ref={containerRef} className="w-full overflow-auto">
          <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white" style={{ width: stageWidth, height: stageHeight }}>
            <Stage ref={stageRef} width={stageWidth} height={stageHeight}>
              <Layer>
                {bgImage ? (
                  <KonvaImage image={bgImage} x={0} y={0} width={stageWidth} height={stageHeight} />
                ) : null}

                {layers.map((layer) => (
                  <Text
                    key={layer.id}
                    text={layer.text}
                    x={layer.x * scale}
                    y={layer.y * scale}
                    fontSize={layer.fontSize * scale}
                    fontStyle={layer.bold ? 'bold' : 'normal'}
                    fill={layer.fill}
                    stroke={layer.stroke ? '#000000' : undefined}
                    strokeWidth={layer.stroke ? Math.max(2, 4 * scale) : 0}
                    shadowEnabled={layer.shadow}
                    shadowColor="#000000"
                    shadowBlur={layer.shadow ? Math.max(2, 8 * scale) : 0}
                    shadowOffset={{ x: Math.max(1, 2 * scale), y: Math.max(1, 2 * scale) }}
                    draggable
                    onClick={() => setSelectedLayerId(layer.id)}
                    onTap={() => setSelectedLayerId(layer.id)}
                    onDragEnd={(e) => {
                      updateLayer(layer.id, {
                        x: e.target.x() / scale,
                        y: e.target.y() / scale
                      });
                    }}
                  />
                ))}
              </Layer>
            </Stage>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={addLayer}
          disabled={layers.length >= MAX_LAYERS}
          className="inline-flex h-10 items-center justify-center rounded-[10px] bg-[#2563EB] px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-[#94A3B8]"
        >
          Add Layer ({layers.length}/{MAX_LAYERS})
        </button>

        <button
          type="button"
          onClick={downloadPng}
          className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#0F172A]"
        >
          Download PNG
        </button>
      </div>

      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
        <h3 className="text-sm font-semibold text-[#0F172A]">Text Layer Controls</h3>
        <p className="mt-1 text-xs text-[#94A3B8]">Select a layer from the list to edit style and content.</p>

        <div className="mt-3 flex flex-wrap gap-2">
          {layers.map((layer, index) => {
            const active = layer.id === selectedLayerId;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setSelectedLayerId(layer.id)}
                className={`rounded-[10px] border px-3 py-1.5 text-xs font-medium ${
                  active
                    ? 'border-[#2563EB] bg-[#2563EB] text-white'
                    : 'border-[#E2E8F0] bg-white text-[#0F172A]'
                }`}
              >
                Layer {index + 1}
              </button>
            );
          })}
        </div>

        {selectedLayer ? (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="text-sm md:col-span-2">
              <span className="mb-1 block text-xs font-medium text-[#475569]">Text</span>
              <input
                value={selectedLayer.text}
                onChange={(e) => updateLayer(selectedLayer.id, { text: e.target.value })}
                className="h-10 w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
              />
            </label>

            <label className="text-sm">
              <span className="mb-1 block text-xs font-medium text-[#475569]">Fill Color</span>
              <input
                type="color"
                value={selectedLayer.fill}
                onChange={(e) => updateLayer(selectedLayer.id, { fill: e.target.value })}
                className="h-10 w-full rounded-[10px] border border-[#E2E8F0] bg-white p-1"
              />
            </label>

            <label className="text-sm">
              <span className="mb-1 block text-xs font-medium text-[#475569]">Font Size ({Math.round(selectedLayer.fontSize)}px)</span>
              <input
                type="range"
                min={28}
                max={180}
                value={selectedLayer.fontSize}
                onChange={(e) => updateLayer(selectedLayer.id, { fontSize: Number(e.target.value) })}
                className="mt-2 w-full"
              />
            </label>

            <label className="inline-flex items-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A]">
              <input
                type="checkbox"
                checked={selectedLayer.bold}
                onChange={(e) => updateLayer(selectedLayer.id, { bold: e.target.checked })}
              />
              Bold
            </label>

            <label className="inline-flex items-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A]">
              <input
                type="checkbox"
                checked={selectedLayer.stroke}
                onChange={(e) => updateLayer(selectedLayer.id, { stroke: e.target.checked })}
              />
              Outline
            </label>

            <label className="inline-flex items-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] md:col-span-2">
              <input
                type="checkbox"
                checked={selectedLayer.shadow}
                onChange={(e) => updateLayer(selectedLayer.id, { shadow: e.target.checked })}
              />
              Shadow
            </label>
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#94A3B8]">Select a layer to edit.</p>
        )}
      </div>
    </section>
  );
}
