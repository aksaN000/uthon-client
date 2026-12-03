export const SCALE = [
  { min: 0, color: "#ebe4da", label: "None" },
  { min: 1, color: "#f6c9a8", label: "1" },
  { min: 2, color: "#e8925f", label: "2-3" },
  { min: 4, color: "#c2502a", label: "4-6" },
  { min: 7, color: "#7a2e14", label: "7+" },
];

export function colorFor(count: number) {
  return [...SCALE].reverse().find((step) => count >= step.min)!.color;
}
