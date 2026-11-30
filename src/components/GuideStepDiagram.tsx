import React from 'react';
import { getStepIllustration, DiagramPrimitive } from '../lib/guideIllustrations';

interface GuideStepDiagramProps {
  chapterNum: number;
  stepNum: number;
  compact?: boolean;
}

const renderPrimitive = (p: DiagramPrimitive, idx: number) => {
  switch (p.type) {
    case 'rect':
      return (
        <rect
          key={idx}
          x={p.x}
          y={p.y}
          width={p.w}
          height={p.h}
          rx={p.rx ?? 0}
          fill={p.fill ?? 'none'}
          stroke={p.stroke ?? 'none'}
          strokeWidth={p.strokeWidth ?? 1}
          strokeDasharray={p.dash ? '4 3' : undefined}
        />
      );
    case 'line':
      return (
        <line
          key={idx}
          x1={p.x1}
          y1={p.y1}
          x2={p.x2}
          y2={p.y2}
          stroke={p.stroke ?? '#cbd5e1'}
          strokeWidth={p.strokeWidth ?? 1}
          strokeDasharray={p.dash ? '4 3' : undefined}
        />
      );
    case 'arrow': {
      const color = p.color ?? '#10b981';
      const angle = Math.atan2(p.y2 - p.y1, p.x2 - p.x1);
      const headLen = 6;
      const ax1 = p.x2 - headLen * Math.cos(angle - Math.PI / 6);
      const ay1 = p.y2 - headLen * Math.sin(angle - Math.PI / 6);
      const ax2 = p.x2 - headLen * Math.cos(angle + Math.PI / 6);
      const ay2 = p.y2 - headLen * Math.sin(angle + Math.PI / 6);
      return (
        <g key={idx}>
          <line
            x1={p.x1}
            y1={p.y1}
            x2={p.x2}
            y2={p.y2}
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <polygon points={`${p.x2},${p.y2} ${ax1},${ay1} ${ax2},${ay2}`} fill={color} />
        </g>
      );
    }
    case 'badge': {
      const fs = p.fontSize ?? 8;
      return (
        <g key={idx}>
          <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={4} fill={p.bg} />
          <text
            x={p.x + p.w / 2}
            y={p.y + p.h / 2 + fs * 0.34}
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize={fs}
            fontWeight="700"
            fill={p.fg}
            textAnchor="middle"
          >
            {p.text}
          </text>
        </g>
      );
    }
    case 'callout': {
      const bg = p.bg ?? '#059669';
      const fg = p.fg ?? '#ffffff';
      return (
        <g key={idx}>
          <circle cx={p.cx} cy={p.cy} r={8} fill={bg} />
          <text
            x={p.cx}
            y={p.cy + 3.2}
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize={8.8}
            fontWeight="800"
            fill={fg}
            textAnchor="middle"
          >
            {p.num}
          </text>
        </g>
      );
    }
    case 'text': {
      const anchor = p.align === 'center' ? 'middle' : p.align === 'right' ? 'end' : 'start';
      return (
        <text
          key={idx}
          x={p.x}
          y={p.y}
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize={p.size ?? 8.5}
          fontWeight={p.bold ? '700' : '500'}
          fill={p.color ?? '#0f172a'}
          textAnchor={anchor}
        >
          {p.text}
        </text>
      );
    }
    case 'check':
      return (
        <g key={idx}>
          {p.checked ? (
            <>
              <rect x={p.cx - 5.5} y={p.cy - 5.5} width={11} height={11} rx={2.5} fill="#10b981" />
              <path
                d={`M${p.cx - 3} ${p.cy} L${p.cx - 0.8} ${p.cy + 2.4} L${p.cx + 3.2} ${p.cy - 2.4}`}
                stroke="#ffffff"
                strokeWidth={1.6}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <rect
              x={p.cx - 5.5}
              y={p.cy - 5.5}
              width={11}
              height={11}
              rx={2.5}
              fill="#ffffff"
              stroke="#94a3b8"
              strokeWidth={1.2}
            />
          )}
          {p.label && (
            <text
              x={p.cx + 10}
              y={p.cy + 3}
              fontFamily="system-ui, -apple-system, sans-serif"
              fontSize={8}
              fontWeight="600"
              fill={p.labelColor ?? '#1e293b'}
            >
              {p.label}
            </text>
          )}
        </g>
      );
    case 'dot':
      return <circle key={idx} cx={p.cx} cy={p.cy} r={p.r ?? 3.5} fill={p.color} />;
  }
};

export const GuideStepDiagram: React.FC<GuideStepDiagramProps> = ({
  chapterNum,
  stepNum,
  compact = false
}) => {
  const spec = getStepIllustration(chapterNum, stepNum);
  if (!spec) return null;

  return (
    <figure className={compact ? 'mt-2' : 'mt-3'}>
      <div className="rounded-lg border border-slate-200 bg-slate-50 overflow-hidden p-1">
        <svg
          viewBox="0 0 560 112"
          className="w-full h-auto block"
          role="img"
          aria-label={spec.figureCode}
        >
          <rect x={0} y={0} width={560} height={112} rx={8} fill="#f8fafc" />
          {spec.primitives.map((p, idx) => renderPrimitive(p, idx))}
        </svg>
      </div>
      <figcaption
        className={
          compact
            ? 'mt-1 text-[9.5px] leading-snug text-slate-600 text-center'
            : 'mt-1.5 text-[10.5px] leading-snug text-slate-600 text-center'
        }
      >
        <strong className="text-slate-800">{spec.figureCode}:</strong> {spec.caption}
      </figcaption>
    </figure>
  );
};
