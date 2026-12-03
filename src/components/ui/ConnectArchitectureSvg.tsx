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
                <title>{`${node.label}: ${node.role}`}</title>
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
        <div className="mt-4 border-t border-charcoal/[0.08] pt-5">
          <div className="mb-4 rounded-xl border border-connect-accent/20 bg-connect-accent-soft/40 p-4">
            <p className="font-heading text-xs font-medium tracking-wide text-connect-accent">{activeNode.role}</p>
            <h3 className="mt-1 font-heading text-lg font-medium text-charcoal">
              {activeNode.label}
            </h3>
            <p className="mt-1 text-sm text-muted-light">{activeNode.detail}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="group" aria-label="QurA-Connect API architecture stages">
            {nodes.map((n, idx) => {
              const selected = n.id === activeId;
              return (
                <button
                  key={n.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveId(n.id)}
                  className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors duration-150 ${
                    selected
                      ? 'border-connect-accent bg-surface-light shadow-xs'
                      : 'border-charcoal/10 bg-offwhite hover:border-connect-accent/50'
                  }`}
                >
                  <span className="font-heading text-xs font-medium tracking-wide text-connect-accent">
                    0{idx + 1} · {n.label}
                  </span>
                  <span className="mt-1 font-heading text-sm font-medium text-charcoal">
                    {n.role}
                  </span>
                  <span className="mt-1.5 text-xs leading-relaxed text-muted-light">
                    {n.detail}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
