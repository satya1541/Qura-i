'use client';

import { useState } from 'react';
import type { QuraConnectContent } from '@/lib/content';

interface ConnectArchitectureSvgProps {
  nodes: QuraConnectContent['apiArchitecture']['nodes'];
}

/**
 * Animated 2D SVG integration topology for QurA-Connect (no 3D scene per Spec § 3D experience spec).
 */
export function ConnectArchitectureSvg({ nodes }: ConnectArchitectureSvgProps) {
  const [activeId, setActiveId] = useState(nodes[0]?.id ?? 'providers');
  const activeNode = nodes.find((n) => n.id === activeId) ?? nodes[0];

  const coords = [
    { x: 90, y: 110 },
    { x: 270, y: 110 },
    { x: 450, y: 110 },
    { x: 630, y: 110 },
  ];

  return (
    <div className="rounded-2xl border border-charcoal/10 bg-surface-light p-6 shadow-sm">
      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 720 220"
          className="h-auto w-full min-w-[540px]"
          role="group"
          aria-label="QurA-Connect 2D API integration architecture diagram"
        >
          {/* Connecting flow paths */}
          <line
            x1="150"
            y1="110"
            x2="570"
            y2="110"
            stroke="var(--token-surface-border-light)"
            strokeWidth="2"
          />
          <line
            x1="150"
            y1="110"
            x2="570"
            y2="110"
            stroke="var(--token-connect-accent)"
            strokeWidth="2"
            strokeDasharray="6 6"
          />

          {nodes.slice(0, 4).map((node, idx) => {
            const pos = coords[idx];
            const selected = node.id === activeId;
            return (
              <g
                key={node.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                onClick={() => setActiveId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveId(node.id);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-pressed={selected}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x="-74"
                  y="-44"
                  width="148"
                  height="88"
                  rx="12"
                  fill={selected ? 'var(--token-connect-accent)' : 'var(--token-offwhite)'}
                  stroke={
                    selected
                      ? 'var(--token-connect-accent)'
                      : 'var(--token-surface-border-light)'
                  }
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="-10"
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="var(--font-jetbrains-mono)"
                  fill={selected ? 'var(--token-white)' : 'var(--token-muted-light)'}
                >
                  {`0${idx + 1}`}
                </text>
                <text
                  x="0"
                  y="12"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="500"
                  fontFamily="var(--font-sora)"
                  fill={selected ? 'var(--token-white)' : 'var(--token-charcoal)'}
                >
                  {node.label.length > 20 ? `${node.label.slice(0, 18)}…` : node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {activeNode && (
        <div className="mt-4 flex flex-col justify-between gap-4 border-t border-charcoal/[0.08] pt-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs text-connect-accent">{activeNode.role}</p>
            <h3 className="mt-1 font-heading text-lg font-medium text-charcoal">
              {activeNode.label}
            </h3>
            <p className="mt-1 text-sm text-muted-light">{activeNode.detail}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-1.5">
            {nodes.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setActiveId(n.id)}
                className={`rounded border px-2.5 py-1 font-mono text-xs transition-colors duration-150 ${
                  n.id === activeId
                    ? 'border-connect-accent bg-connect-accent text-white'
                    : 'border-charcoal/10 bg-offwhite text-muted-light hover:text-charcoal'
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
