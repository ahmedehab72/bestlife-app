import { View } from "react-native";
import Svg, { Circle, Line, Polyline } from "react-native-svg";

import { useColor } from "@/lib/use-color";

type Props = { values: number[]; target?: number; width: number; height?: number };

/** Simple line chart of weight entries with a dashed target line. */
export function WeightChart({ values, target, width, height = 160 }: Props) {
  const line = useColor("forest");
  const accent = useColor("pink");
  const grid = useColor("line");

  const all = target ? [...values, target] : values;
  const min = Math.min(...all) - 1;
  const max = Math.max(...all) + 1;
  const pad = 12;
  const x = (i: number) => (values.length === 1 ? width / 2 : pad + (i / (values.length - 1)) * (width - pad * 2));
  const y = (v: number) => pad + (1 - (v - min) / (max - min || 1)) * (height - pad * 2);

  return (
    <View>
      <Svg width={width} height={height}>
        {target ? <Line x1={0} x2={width} y1={y(target)} y2={y(target)} stroke={grid} strokeWidth={2} strokeDasharray="6 6" /> : null}
        {values.length > 1 ? (
          <Polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={line} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        ) : null}
        {values.map((v, i) => (
          <Circle key={i} cx={x(i)} cy={y(v)} r={i === values.length - 1 ? 6 : 3.5} fill={i === values.length - 1 ? accent : line} />
        ))}
      </Svg>
    </View>
  );
}
