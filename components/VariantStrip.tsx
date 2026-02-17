'use client';

import type { TextLayer } from '@/components/ThumbnailEditor';

export type VariantPreset = {
  id: string;
  label: string;
  layers: TextLayer[];
};

type VariantStripProps = {
  currentLayers: TextLayer[];
  variants: VariantPreset[];
  activeVariantId: string | null;
  backgroundUrl: string;
  onGenerateVariants: (variants: VariantPreset[]) => void;
  onSelectVariant: (variant: VariantPreset) => void;
};

type PositionPreset = 'top-left' | 'center' | 'bottom';
type StylePreset = 'outline' | 'shadow';

const STAGE_WIDTH = 1280;
const STAGE_HEIGHT = 720;

function buildVariantLayers(
  layers: TextLayer[],
  position: PositionPreset,
  style: StylePreset
): TextLayer[] {
  return layers.map((layer, index) => {
    let x = layer.x;
    let y = layer.y;

    if (position === 'top-left') {
      x = 60;
      y = 56 + index * 120;
    }

    if (position === 'center') {
      x = STAGE_WIDTH / 2 - 260;
      y = STAGE_HEIGHT / 2 - 120 + index * 110;
    }

    if (position === 'bottom') {
      x = 72;
      y = STAGE_HEIGHT - 220 + index * 84;
    }

    return {
      ...layer,
      x,
      y,
      stroke: style === 'outline',
      shadow: style === 'shadow'
    };
  });
}

function makeVariants(layers: TextLayer[]): VariantPreset[] {
  const positions: PositionPreset[] = ['top-left', 'center', 'bottom'];
  const styles: StylePreset[] = ['outline', 'shadow'];

  const generated: VariantPreset[] = [];

  for (const position of positions) {
    for (const style of styles) {
      generated.push({
        id: `${position}-${style}`,
        label: `${position.replace('-', ' ')} • ${style}`,
        layers: buildVariantLayers(layers, position, style)
      });
    }
  }

  return generated;
}

function textShadowFor(layer: TextLayer): string {
  if (!layer.shadow) return 'none';
  return '1px 1px 4px rgba(0,0,0,0.75)';
}

function strokeFor(layer: TextLayer): string {
  if (!layer.stroke) return '0 transparent';
  return '1px #000';
}

export default function VariantStrip({
  currentLayers,
  variants,
  activeVariantId,
  backgroundUrl,
  onGenerateVariants,
  onSelectVariant
}: VariantStripProps) {
  const handleGenerate = () => {
    const generated = makeVariants(currentLayers.slice(0, 3));
    onGenerateVariants(generated);
  };

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#0F172A]">Variant Presets</h3>
          <p className="mt-1 text-xs text-[#94A3B8]">6 layouts: top-left, center, bottom × outline/shadow.</p>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={currentLayers.length === 0}
          className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#0F172A] disabled:cursor-not-allowed disabled:text-[#94A3B8]"
        >
          Generate 6 Variants
        </button>
      </div>

      {variants.length ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {variants.map((variant, index) => {
            const active = activeVariantId === variant.id;

            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => onSelectVariant(variant)}
                className={`overflow-hidden rounded-xl border bg-white text-left shadow-sm ${
                  active ? 'border-[#2563EB]' : 'border-[#E2E8F0]'
                }`}
              >
                <div
                  className="relative h-28 w-full bg-cover bg-center"
                  style={{ backgroundImage: `url(${backgroundUrl})` }}
                >
                  {variant.layers.map((layer) => (
                    <span
                      key={layer.id}
                      className="absolute px-1 leading-none"
                      style={{
                        left: `${(layer.x / STAGE_WIDTH) * 100}%`,
                        top: `${(layer.y / STAGE_HEIGHT) * 100}%`,
                        fontSize: `${Math.max(9, layer.fontSize / 4)}px`,
                        fontWeight: layer.bold ? 700 : 500,
                        color: layer.fill,
                        textShadow: textShadowFor(layer),
                        WebkitTextStroke: strokeFor(layer)
                      }}
                    >
                      {layer.text || 'Text'}
                    </span>
                  ))}
                </div>

                <div className="px-2 py-1.5">
                  <p className="text-xs font-medium text-[#0F172A]">Variant {index + 1}</p>
                  <p className="text-[11px] text-[#94A3B8]">{variant.label}</p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[10px] border border-dashed border-[#E2E8F0] bg-white p-4 text-sm text-[#94A3B8]">
          Generate variants from your current layers.
        </div>
      )}
    </section>
  );
}
