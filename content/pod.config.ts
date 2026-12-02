/**
 * Parametric configuration for the procedural QurA-Pod 3D model.
 * Drop-in dimensions from the owner update the 3D scene automatically.
 * Nominal concept dimensions match a standard 20-ft modular container envelope
 * until final engineering dimensions are confirmed by the owner.
 */
export interface PodModuleSpec {
  id: string;
  label: string;
  category: 'structure' | 'power' | 'connectivity' | 'clinical' | 'diagnostics';
  summary: string;
  explodedOffset: [number, number, number];
  hotspotTarget: [number, number, number];
}

export interface PodConfig {
  conceptVisualisation: boolean;
  dimensionsConfirmed: boolean;
  glbSlotPath: string;
  dimensionsMeters: {
    length: number;
    width: number;
    height: number;
  };
  modules: PodModuleSpec[];
}

export const POD_CONFIG: PodConfig = {
  conceptVisualisation: true,
  dimensionsConfirmed: false,
  glbSlotPath: '/models/pod.glb',
  dimensionsMeters: {
    length: 6.06,
    width: 2.44,
    height: 2.59,
  },
  modules: [
    {
      id: 'chassis',
      label: 'Structural Container Chassis',
      category: 'structure',
      summary: 'Reinforced steel base frame and ISO corner castings for road and crane deployment.',
      explodedOffset: [0, -0.45, 0],
      hotspotTarget: [0, -1.05, 0],
    },
    {
      id: 'outer-shell',
      label: 'Insulated Modular Enclosure',
      category: 'structure',
      summary: 'White insulated panels with electric-blue structural framing and dual glazed clinical entry doors.',
      explodedOffset: [0, 0, 0.55],
      hotspotTarget: [0, 0.05, 1.24],
    },
    {
      id: 'solar-array',
      label: 'Rooftop Solar Power Array',
      category: 'power',
      summary: 'Roof-mounted photovoltaic array engineered for off-grid and hybrid sub-centre operation.',
      explodedOffset: [0, 1.05, 0],
      hotspotTarget: [-0.4, 1.52, 0],
    },
    {
      id: 'sat-connectivity',
      label: 'Satellite & Backhaul Link',
      category: 'connectivity',
      summary: 'Roof-mounted dish and transceiver assembly for last-mile teleconsultation backhaul.',
      explodedOffset: [0.55, 1.25, -0.3],
      hotspotTarget: [2.55, 1.85, -0.75],
    },
    {
      id: 'power-ups-bay',
      label: 'Glass-Front Power & UPS Cabinet',
      category: 'power',
      summary: 'Dedicated side-access power distribution, battery rack, and telemetry control bay.',
      explodedOffset: [-1.15, 0.15, 0],
      hotspotTarget: [-2.98, 0.05, 0.35],
    },
    {
      id: 'hvac-unit',
      label: 'Climate Control Condenser',
      category: 'structure',
      summary: 'Integrated split HVAC unit maintaining controlled clinical ambient conditions.',
      explodedOffset: [1.05, -0.1, 0],
      hotspotTarget: [3.12, -0.45, 0.5],
    },
    {
      id: 'edge-compute-station',
      label: 'ThynxAI Edge Node & Clinical Monitor',
      category: 'clinical',
      summary: 'Compact edge AI compute unit paired with multiparameter patient monitoring and teleconsultation hardware.',
      explodedOffset: [0, 0.45, 0.15],
      hotspotTarget: [-0.6, -0.2, 0.1],
    },
    {
      id: 'diagnostics-bay',
      label: 'Point-of-Care Diagnostics Lab Bay',
      category: 'diagnostics',
      summary: 'Glass-partitioned diagnostic bench equipped for modular point-of-care analysis.',
      explodedOffset: [0.85, 0.35, -0.15],
      hotspotTarget: [1.85, -0.25, -0.2],
    },
  ],
};
