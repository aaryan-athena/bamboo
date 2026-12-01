import { useId, useMemo, type Ref } from "react";

import { finishClass, type FinishId } from "@/lib/finishes";
import { FRAME_WIDTH, generatePattern, type PatternId } from "@/lib/jhali";
import { cn } from "@/lib/utils";

interface JhaliPanelProps {
  pattern: PatternId;
  spacing: number;
  thickness: number;
  width?: number;
  height?: number;
  frame?: number;
  finish?: FinishId;
  /** Draw width/height dimension lines around the panel, like a scale drawing. */
  showDimensions?: boolean;
  className?: string;
  title?: string;
  ref?: Ref<SVGSVGElement>;
}

const fmt = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)} cm`;

/** Renders a bamboo jhali panel as layered SVG strokes: shadow, golden bamboo, highlight. */
export function JhaliPanel({
  pattern,
  spacing,
  thickness,
  width = 120,
  height = 150,
  frame = FRAME_WIDTH,
  finish = "natural",
  showDimensions = false,
  className,
  title,
  ref,
}: JhaliPanelProps) {
  const clipId = useId();
  const path = useMemo(() => {
    const segs = generatePattern(pattern, width, height, spacing);
    // Flip y so the origin is bottom-left, as in the original design maths
    return segs
      .map(
        ([[ax, ay], [bx, by]]) =>
          `M${ax.toFixed(2)} ${(height - ay).toFixed(2)}L${bx.toFixed(2)} ${(height - by).toFixed(2)}`,
      )
      .join("");
  }, [pattern, width, height, spacing]);

  const f = frame;
  const m = showDimensions ? Math.max(width, height) * 0.12 : 0;
  const pad = m * 0.1;
  const font = m * 0.3;
  const tick = m * 0.12;
  const viewBox = showDimensions
    ? `${-pad} ${-pad} ${width + m + pad} ${height + m + pad}`
    : `0 0 ${width} ${height}`;

  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      className={cn("block h-auto w-full", finishClass(finish), className)}
      role="img"
      aria-label={title ?? `${pattern} bamboo jhali panel`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={0} width={width} height={height} />
        </clipPath>
      </defs>
      <rect x={0} y={0} width={width} height={height} className="fill-panel" />
      <g clipPath={`url(#${clipId})`} fill="none" strokeLinecap="round">
        <path d={path} className="stroke-bamboo-shadow" strokeWidth={thickness} />
        <path d={path} className="stroke-bamboo" strokeWidth={thickness * 0.75} />
        <path d={path} className="stroke-bamboo-light" strokeWidth={thickness * 0.25} />
      </g>
      <g className="fill-frame stroke-frame-edge" strokeWidth={0.3}>
        <rect x={0} y={0} width={width} height={f} />
        <rect x={0} y={height - f} width={width} height={f} />
        <rect x={0} y={0} width={f} height={height} />
        <rect x={width - f} y={0} width={f} height={height} />
      </g>

      {showDimensions && (
        <g className="fill-muted-foreground stroke-muted-foreground" strokeWidth={m * 0.02}>
          {/* Width */}
          <line x1={0} y1={height + m * 0.12} x2={0} y2={height + m * 0.55} />
          <line x1={width} y1={height + m * 0.12} x2={width} y2={height + m * 0.55} />
          <line x1={0} y1={height + m * 0.4} x2={width} y2={height + m * 0.4} />
          <path
            d={`M0 ${height + m * 0.4}l${tick} ${-tick / 2}v${tick}zM${width} ${height + m * 0.4}l${-tick} ${-tick / 2}v${tick}z`}
            stroke="none"
          />
          <text
            x={width / 2}
            y={height + m * 0.85}
            fontSize={font}
            textAnchor="middle"
            stroke="none"
            fontFamily="Manrope, system-ui, sans-serif"
            fontWeight={600}
          >
            {fmt(width)}
          </text>
          {/* Height */}
          <line x1={width + m * 0.12} y1={0} x2={width + m * 0.55} y2={0} />
          <line x1={width + m * 0.12} y1={height} x2={width + m * 0.55} y2={height} />
          <line x1={width + m * 0.4} y1={0} x2={width + m * 0.4} y2={height} />
          <path
            d={`M${width + m * 0.4} 0l${-tick / 2} ${tick}h${tick}zM${width + m * 0.4} ${height}l${-tick / 2} ${-tick}h${tick}z`}
            stroke="none"
          />
          <text
            x={width + m * 0.72}
            y={height / 2}
            fontSize={font}
            textAnchor="middle"
            dominantBaseline="middle"
            stroke="none"
            fontFamily="Manrope, system-ui, sans-serif"
            fontWeight={600}
            transform={`rotate(-90 ${width + m * 0.72} ${height / 2})`}
          >
            {fmt(height)}
          </text>
        </g>
      )}
    </svg>
  );
}
