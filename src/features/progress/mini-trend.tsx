import { View } from "react-native";
import Svg, { Circle, Polyline } from "react-native-svg";

import { useColor } from "@/lib/use-color";

/** Tiny sparkline of the last weights (no axes). */
export function MiniTrend({ values, width = 120, height = 44 }: { values: number[]; width?: number; height?: number }) {
  const line = useColor("forest");
  const accent = useColor("pink");
  const v = values.slice(-12);
  if (v.length < 2) return <View style={{ height }} />;
  const min = Math.min(...v);
  const max = Math.max(...v);
  const x = (i: number) => 4 + (i / (v.length - 1)) * (width - 8);
  const y = (n: number) => 4 + (1 - (n - min) / (max - min || 1)) * (height - 8);
  return (
    <Svg width={width} height={height}>
      <Polyline points={v.map((n, i) => `${x(i)},${y(n)}`).join(" ")} fill="none" stroke={line} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={x(v.length - 1)} cy={y(v[v.length - 1])} r={5} fill={accent} />
    </Svg>
  );
}
