export const SCALE = [
  { min: 0, light: "#ebe4da", dark: "#2b3530", label: "None" },
  { min: 1, light: "#f6c9a8", dark: "#5e3a29", label: "1" },
  { min: 2, light: "#e8925f", dark: "#9c4a2a", label: "2-3" },
  { min: 4, light: "#c2502a", dark: "#e2734c", label: "4-6" },
  { min: 7, light: "#7a2e14", dark: "#f6b48e", label: "7+" },
];

export function colorFor(count: number, dark: boolean) {
  const step = [...SCALE].reverse().find((s) => count >= s.min)!;
  return dark ? step.dark : step.light;
}
