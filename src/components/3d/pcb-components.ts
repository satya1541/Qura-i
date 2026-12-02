export interface PcbComponentSpec {
  id: string;
  label: string;
  detail: string;
  position: [number, number, number];
}

export const PCB_COMPONENTS: PcbComponentSpec[] = [
  {
    id: 'edge-box',
    label: 'ThynxAI Edge Compute Enclosure',
    detail: 'Ventilated white and cyan edge AI module with recessed thermal cooling.',
    position: [0, 0.42, 0],
  },
  {
    id: 'soc',
    label: 'Telemetry & AI SoC Package',
    detail: 'High-speed local inference and multi-channel sensor preprocessing silicon.',
    position: [-1.45, 0.14, 0.65],
  },
  {
    id: 'pmic',
    label: 'Power Management & Regulation',
    detail: 'Isolated multi-rail DC regulation for ruggedized field continuity.',
    position: [1.5, 0.14, 0.55],
  },
  {
    id: 'rf-module',
    label: 'RF & Connectivity Transceiver',
    detail: 'Shielded wireless and Ethernet backhaul interface stage.',
    position: [1.35, 0.14, -0.78],
  },
  {
    id: 'sensor-bus',
    label: 'Industrial Sensor Interface Bus',
    detail: 'Protected analog and serial headers for medical and IoT peripherals.',
    position: [-1.5, 0.14, -0.72],
  },
];
