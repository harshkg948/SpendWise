import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
  Wand2,
} from "lucide-react";
import { STARTER_BADGE_SVGS } from "../data/botanicalBadges";
import {
  CATEGORY_LIST,
  type Category,
  type CategoryBadge,
} from "../types/expense";
import { sanitizeSvg } from "../utils/format";

interface BadgeStudioProps {
  customBadges: Partial<Record<Category, CategoryBadge>>;
  onSaveBadge: (badge: CategoryBadge) => void;
}

interface ParsedLayer {
  index: number;
  id: string;
  name: string;
  visible: boolean;
  primaryFill: string;
  primaryStroke: string;
}

interface ParsedTextNode {
  index: number;
  content: string;
}

const STUDIO_BACKDROP_URL =
  "/src/assets/images/spendwise_studio_backdrop_1798627775001.jpg";

const BOTANICAL_SWATCHES = [
  "#1B5E43",
  "#3A7D68",
  "#5C917D",
  "#8AB0A0",
  "#E6F2EC",
  "#C48F5A",
];

function normalizeColorForPicker(value: string | null, fallback: string): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

function parseSvgStructure(svgString: string): {
  layers: ParsedLayer[];
  texts: ParsedTextNode[];
} {
  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitizeSvg(svgString), "image/svg+xml");
  const svgEl = doc.querySelector("svg");
  if (!svgEl) return { layers: [], texts: [] };

  const groupNodes = Array.from(svgEl.children).filter(
    (el) => el.tagName.toLowerCase() === "g"
  );

  const layers: ParsedLayer[] = groupNodes.map((g, index) => {
    const firstFillEl = g.querySelector("[fill]:not([fill='none'])");
    const firstStrokeEl = g.querySelector("[stroke]:not([stroke='none'])");
    const styleAttr = g.getAttribute("style") ?? "";
    const hiddenByAttr =
      g.getAttribute("data-hidden") === "true" ||
      styleAttr.includes("display: none") ||
      styleAttr.includes("display:none") ||
      g.getAttribute("display") === "none";

    return {
      index,
      id: g.getAttribute("id") || `layer-${index + 1}`,
      name:
        g.getAttribute("data-layer-name") ||
        g.getAttribute("id")?.replace(/^layer-/, "") ||
        `Layer ${index + 1}`,
      visible: !hiddenByAttr,
      primaryFill: normalizeColorForPicker(
        firstFillEl?.getAttribute("fill") ?? null,
        "#1B5E43"
      ),
      primaryStroke: normalizeColorForPicker(
        firstStrokeEl?.getAttribute("stroke") ?? null,
        "#3A7D68"
      ),
    };
  });

  const textEls = Array.from(svgEl.querySelectorAll("text"));
  const texts: ParsedTextNode[] = textEls.map((el, index) => ({
    index,
    content: el.textContent ?? "",
  }));

  return { layers, texts };
}

function mutateSvg(
  svgString: string,
  mutator: (svgEl: SVGSVGElement) => void
): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitizeSvg(svgString), "image/svg+xml");
  const svgEl = doc.querySelector("svg");
  if (!svgEl) return svgString;
  mutator(svgEl);
  const serialized = new XMLSerializer().serializeToString(svgEl);
  return sanitizeSvg(serialized);
}

export function BadgeStudio({ customBadges, onSaveBadge }: BadgeStudioProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category>("Food");
  const [svgCode, setSvgCode] = useState<string>(
    customBadges.Food?.svg ?? STARTER_BADGE_SVGS.Food
  );
  const [badgeSource, setBadgeSource] = useState<"starter" | "ai">(
    customBadges.Food?.source ?? "starter"
  );
  const [prompt, setPrompt] = useState(
    `Minimalist botanical emblem for Food & Chai expenses in sage and deep forest emerald`
  );
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [appliedNotice, setAppliedNotice] = useState(false);

  useEffect(() => {
    const existing = customBadges[selectedCategory];
    setSvgCode(existing?.svg ?? STARTER_BADGE_SVGS[selectedCategory]);
    setBadgeSource(existing?.source ?? "starter");
    setPrompt(
      `Minimalist botanical emblem for ${selectedCategory} expenses in sage #E6F2EC and deep forest emerald #1B5E43`
    );
    setGenError(null);
    setAppliedNotice(false);
  }, [selectedCategory]);

  const sanitizedPreview = useMemo(() => sanitizeSvg(svgCode), [svgCode]);
  const { layers, texts } = useMemo(() => parseSvgStructure(svgCode), [svgCode]);

  function toggleLayerVisibility(layerIndex: number) {
    setSvgCode((prev) =>
      mutateSvg(prev, (svgEl) => {
        const groups = Array.from(svgEl.children).filter(
          (el) => el.tagName.toLowerCase() === "g"
        );
        const g = groups[layerIndex];
        if (!g) return;
        const isHidden =
          g.getAttribute("data-hidden") === "true" ||
          g.getAttribute("display") === "none";
        if (isHidden) {
          g.removeAttribute("data-hidden");
          g.removeAttribute("display");
        } else {
          g.setAttribute("data-hidden", "true");
          g.setAttribute("display", "none");
        }
      })
    );
  }

  function moveLayer(layerIndex: number, direction: -1 | 1) {
    setSvgCode((prev) =>
      mutateSvg(prev, (svgEl) => {
        const groups = Array.from(svgEl.children).filter(
          (el) => el.tagName.toLowerCase() === "g"
        );
        const targetIndex = layerIndex + direction;
        if (targetIndex < 0 || targetIndex >= groups.length) return;
        const moving = groups[layerIndex];
        const target = groups[targetIndex];
        if (direction === -1) {
          svgEl.insertBefore(moving, target);
        } else {
          svgEl.insertBefore(target, moving);
        }
      })
    );
  }

  function recolorLayer(layerIndex: number, attr: "fill" | "stroke", color: string) {
    setSvgCode((prev) =>
      mutateSvg(prev, (svgEl) => {
        const groups = Array.from(svgEl.children).filter(
          (el) => el.tagName.toLowerCase() === "g"
        );
        const g = groups[layerIndex];
        if (!g) return;
        const targets = g.querySelectorAll(`[${attr}]:not([${attr}='none'])`);
        targets.forEach((el) => {
          el.setAttribute(attr, color);
        });
      })
    );
  }

  function updateTextNode(textIndex: number, nextValue: string) {
    setSvgCode((prev) =>
      mutateSvg(prev, (svgEl) => {
        const textEls = Array.from(svgEl.querySelectorAll("text"));
        if (textEls[textIndex]) {
          textEls[textIndex].textContent = nextValue;
        }
      })
    );
  }

  function handleResetStarter() {
    setSvgCode(STARTER_BADGE_SVGS[selectedCategory]);
    setBadgeSource("starter");
    setGenError(null);
  }

  function handleExportSvg() {
    const clean = sanitizeSvg(svgCode);
    const blob = new Blob([clean], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `spendwise-${selectedCategory.toLowerCase()}-badge.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handleApplyToCategory() {
    const labelText = texts[0]?.content?.trim() || selectedCategory;
    onSaveBadge({
      category: selectedCategory,
      svg: sanitizeSvg(svgCode),
      updatedAt: new Date().toISOString(),
      label: labelText,
      source: badgeSource,
    });
    setAppliedNotice(true);
    window.setTimeout(() => setAppliedNotice(false), 2200);
  }

  async function handleGenerateAiBadge() {
    setGenerating(true);
    setGenError(null);
    try {
      const res = await fetch("/api/badge-svg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: selectedCategory,
          prompt,
        }),
      });
      const data = (await res.json()) as { svg?: string; error?: string };
      if (!res.ok || !data.svg) {
        throw new Error(
          data.error ||
            "Layered SVG generation requires a billing-enabled API key in Settings > Secrets."
        );
      }
      setSvgCode(sanitizeSvg(data.svg));
      setBadgeSource("ai");
    } catch (err) {
      setGenError(
        err instanceof Error
          ? err.message
          : "Unable to generate AI layered SVG right now."
      );
    } finally {
      setGenerating(false);
    }
  }

  return (
    <section aria-label="Botanical category badge studio" className="space-y-6">
      {/* Editorial Studio Header */}
      <div className="surface-card overflow-hidden">
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          <div className="flex flex-col justify-between gap-4 p-6 sm:p-7 md:col-span-8">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#13251E]">
                Botanical Badge Studio
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#4C6359]">
                Tailor the layered vector emblem for every SpendWise category.
                Toggle or reorder layers, edit label text live, restyle colors,
                apply changes straight to your ledger, or export crisp `.svg` art.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1 self-start rounded-lg bg-[#E6F2EC] p-1">
              {CATEGORY_LIST.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                      active
                        ? "bg-white text-[#1B5E43] font-semibold shadow-xs"
                        : "text-[#4C6359] hover:text-[#13251E]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative min-h-[140px] overflow-hidden bg-[#E6F2EC] md:col-span-4 md:min-h-full">
            <img
              src={STUDIO_BACKDROP_URL}
              alt="Pressed sage green fern leaves on pale cotton paper"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 hidden w-16 bg-gradient-to-r from-white via-white/40 to-transparent md:block"
            />
          </div>
        </div>
      </div>

      {/* Main Split Editor */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Live Canvas Preview */}
        <div className="surface-card flex flex-col p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-[#13251E]">
              {selectedCategory} Emblem Preview
            </span>
            <span className="font-mono text-xs text-[#6B8278] tabular-nums">
              {layers.length} layers
            </span>
          </div>

          <div className="studio-grid-mat flex flex-1 min-h-[300px] items-center justify-center rounded-xl border border-[#DCE8E1] p-6">
            {generating ? (
              <div className="flex flex-col items-center gap-3 text-center text-[#4C6359]">
                <Loader2 className="h-7 w-7 animate-spin text-[#1B5E43]" />
                <p className="text-xs font-medium">
                  Generating layered vector artwork...
                </p>
              </div>
            ) : (
              <div
                aria-label={`${selectedCategory} editable SVG badge preview`}
                className="h-60 w-60 max-w-full drop-shadow-[0_14px_24px_rgba(27,94,67,0.14)] [&>svg]:h-full [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: sanitizedPreview }}
              />
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleApplyToCategory}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1B5E43] px-4 py-2.5 text-sm font-medium text-white shadow-[0_8px_18px_-8px_rgba(27,94,67,0.6)] whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-[#144732]"
            >
              {appliedNotice ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Applied to {selectedCategory}</span>
                </>
              ) : (
                <span>Apply to {selectedCategory}</span>
              )}
            </button>
            <button
              type="button"
              onClick={handleExportSvg}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE8E1] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1B5E43] whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-[#E6F2EC]"
            >
              <Download className="h-4 w-4" />
              <span>Export .svg</span>
            </button>
            <button
              type="button"
              onClick={handleResetStarter}
              aria-label="Reset starter SVG"
              title="Reset starter SVG"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE8E1] text-[#4C6359] cursor-pointer transition-colors hover:bg-[#F5F9F6] hover:text-[#13251E]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          {/* Optional AI Layered SVG Prompt */}
          <div className="mt-5 border-t border-[#EAF2EE] pt-4">
            <label
              htmlFor="badge-prompt"
              className="block text-xs font-medium text-[#4C6359]"
            >
              Generate New Layered SVG (Optional · Paid API Key)
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <input
                id="badge-prompt"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe a botanical motif..."
                className="flex-1 rounded-lg border border-[#DCE8E1] bg-[#F5F9F6] px-3 py-2 text-xs text-[#13251E] placeholder:text-[#6B8278] focus:border-[#1B5E43] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void handleGenerateAiBadge()}
                disabled={generating}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1B5E43] bg-white px-3.5 py-2 text-xs font-medium text-[#1B5E43] whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-[#E6F2EC] disabled:opacity-50"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>Generate</span>
              </button>
            </div>
            {genError && (
              <p className="mt-2 text-xs text-[#8E3527]">{genError}</p>
            )}
          </div>
        </div>

        {/* Layer & Text Inspector */}
        <div className="surface-card flex flex-col gap-6 p-6 lg:col-span-7">
          {/* Layer Controls */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#13251E]">
                  Vector Layers
                </h2>
                <p className="mt-0.5 text-xs text-[#6B8278]">
                  Reorder layers from back to front, hide elements, or adjust colors.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {BOTANICAL_SWATCHES.map((hex) => (
                  <span
                    key={hex}
                    title={`Palette swatch ${hex}`}
                    className="h-3.5 w-3.5 rounded-full border border-[#DCE8E1]"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            {layers.length === 0 ? (
              <p className="mt-4 text-xs text-[#6B8278]">
                No top-level &lt;g&gt; layers detected in this SVG.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#EFF5F1] border-t border-b border-[#EFF5F1]">
                {layers.map((layer, idx) => (
                  <li
                    key={`${layer.id}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleLayerVisibility(idx)}
                        aria-label={
                          layer.visible ? `Hide ${layer.name}` : `Show ${layer.name}`
                        }
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg cursor-pointer transition-colors ${
                          layer.visible
                            ? "bg-[#E6F2EC] text-[#1B5E43]"
                            : "bg-[#F5F9F6] text-[#9DB9AB]"
                        }`}
                      >
                        {layer.visible ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </button>
                      <span
                        className={`truncate text-sm font-medium ${
                          layer.visible
                            ? "text-[#13251E]"
                            : "text-[#9DB9AB] line-through"
                        }`}
                      >
                        {layer.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-[#6B8278]">
                        <span>Fill</span>
                        <input
                          type="color"
                          value={layer.primaryFill}
                          onChange={(e) =>
                            recolorLayer(idx, "fill", e.target.value)
                          }
                          aria-label={`${layer.name} fill color`}
                          className="h-6 w-6 cursor-pointer rounded border border-[#DCE8E1] bg-transparent p-0"
                        />
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-[#6B8278]">
                        <span>Stroke</span>
                        <input
                          type="color"
                          value={layer.primaryStroke}
                          onChange={(e) =>
                            recolorLayer(idx, "stroke", e.target.value)
                          }
                          aria-label={`${layer.name} stroke color`}
                          className="h-6 w-6 cursor-pointer rounded border border-[#DCE8E1] bg-transparent p-0"
                        />
                      </label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveLayer(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${layer.name} backward`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE8E1] text-[#4C6359] cursor-pointer hover:bg-[#E6F2EC] hover:text-[#1B5E43] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveLayer(idx, 1)}
                          disabled={idx === layers.length - 1}
                          aria-label={`Move ${layer.name} forward`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE8E1] text-[#4C6359] cursor-pointer hover:bg-[#E6F2EC] hover:text-[#1B5E43] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Live Text Copy Editor */}
          <div>
            <h2 className="text-sm font-semibold text-[#13251E]">
              Live Label Text
            </h2>
            <p className="mt-0.5 text-xs text-[#6B8278]">
              Edit any embedded &lt;text&gt; label directly on the badge.
            </p>
            {texts.length === 0 ? (
              <p className="mt-3 text-xs text-[#6B8278]">
                This SVG has no editable text elements.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {texts.map((t) => (
                  <div key={t.index} className="flex items-center gap-3">
                    <span className="w-16 shrink-0 text-xs text-[#6B8278]">
                      Text {t.index + 1}
                    </span>
                    <input
                      type="text"
                      value={t.content}
                      maxLength={24}
                      onChange={(e) => updateTextNode(t.index, e.target.value)}
                      className="flex-1 rounded-lg border border-[#DCE8E1] bg-[#F5F9F6] px-3 py-2 text-sm font-medium text-[#13251E] focus:border-[#1B5E43] focus:bg-white focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Applied Category Gallery */}
          <div className="border-t border-[#EAF2EE] pt-4">
            <h3 className="text-xs font-medium text-[#4C6359]">
              Category Emblem Gallery
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {CATEGORY_LIST.map((cat) => {
                const badge = customBadges[cat];
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl p-2.5 cursor-pointer transition-all ${
                      isSelected
                        ? "bg-[#E6F2EC] ring-1 ring-[#1B5E43]/30"
                        : "hover:bg-[#F5F9F6]"
                    }`}
                  >
                    <div
                      className="h-12 w-12 [&>svg]:h-full [&>svg]:w-full"
                      dangerouslySetInnerHTML={{
                        __html: sanitizeSvg(badge?.svg ?? STARTER_BADGE_SVGS[cat]),
                      }}
                    />
                    <span className="text-[11px] font-medium text-[#4C6359]">
                      {cat}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
