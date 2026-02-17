'use client';

import type { TextLayer } from '@/components/ThumbnailEditor';

type ControlsPanelProps = {
  layers: TextLayer[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string) => void;
  onUpdateLayer: (id: string, patch: Partial<TextLayer>) => void;
};

export default function ControlsPanel({
  layers,
  selectedLayerId,
  onSelectLayer,
  onUpdateLayer
}: ControlsPanelProps) {
  const selectedLayer = layers.find((layer) => layer.id === selectedLayerId) ?? null;

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
      <h3 className="text-sm font-semibold text-[#0F172A]">Layer Controls</h3>
      <p className="mt-1 text-xs text-[#94A3B8]">Select a layer, edit text, then drag it directly on the canvas.</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {layers.map((layer, index) => {
          const active = layer.id === selectedLayerId;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => onSelectLayer(layer.id)}
              className={`rounded-[10px] border px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? 'border-[#2563EB] bg-[#2563EB] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#2563EB]'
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
              className="h-10 w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
              value={selectedLayer.text}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { text: e.target.value })}
            />
          </label>

          <label className="text-sm">
            <span className="mb-1 block text-xs font-medium text-[#475569]">Fill Color</span>
            <input
              type="color"
              className="h-10 w-full rounded-[10px] border border-[#E2E8F0] bg-white p-1"
              value={selectedLayer.fill}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { fill: e.target.value })}
            />
          </label>

          <label className="text-sm">
            <span className="mb-1 block text-xs font-medium text-[#475569]">Font Size ({selectedLayer.fontSize}px)</span>
            <input
              type="range"
              min={24}
              max={120}
              value={selectedLayer.fontSize}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { fontSize: Number(e.target.value) })}
              className="mt-2 w-full"
            />
          </label>

          <label className="inline-flex items-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A]">
            <input
              type="checkbox"
              checked={selectedLayer.bold}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { bold: e.target.checked })}
            />
            Bold
          </label>

          <label className="inline-flex items-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A]">
            <input
              type="checkbox"
              checked={selectedLayer.stroke}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { stroke: e.target.checked })}
            />
            Outline
          </label>

          <label className="inline-flex items-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] md:col-span-2">
            <input
              type="checkbox"
              checked={selectedLayer.shadow}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { shadow: e.target.checked })}
            />
            Shadow
          </label>
        </div>
      ) : (
        <div className="mt-4 rounded-[10px] border border-dashed border-[#E2E8F0] bg-white p-4 text-sm text-[#94A3B8]">
          Select a layer to configure text, style, and effects.
        </div>
      )}
    </div>
  );
}
